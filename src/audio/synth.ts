import { midiToFrequency } from '../theory/notes';

type SoundChangeListener = (muted: boolean) => void;

class HarmoniaAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private scheduledTimers: number[] = [];
  private vampIntervalId: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private listeners = new Set<SoundChangeListener>();

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    if (value) {
      this.stopAllScheduled();
      this.stopVampLoop();
    }
    this.listeners.forEach((fn) => fn(this.muted));
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public subscribeMute(fn: SoundChangeListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public stopAllScheduled(): void {
    for (const id of this.scheduledTimers) {
      window.clearTimeout(id);
    }
    this.scheduledTimers = [];
  }

  /** Warm electric-piano / Rhodes-like harmonic synthesis */
  public playNote(midi: number, duration = 0.85, velocity = 0.24, delaySeconds = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySeconds;
    const freq = midiToFrequency(midi);

    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 6, 4800), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.8, 650), now + duration);

    // Warm ADSR envelope
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(velocity, now + 0.014);
    masterGain.gain.exponentialRampToValueAtTime(velocity * 0.45, now + 0.18);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Fundamental (triangle) + subtle 2nd & 3rd overtone (sine) for electric piano warmth
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);

    const g1 = ctx.createGain();
    g1.gain.value = 0.72;
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    const g3 = ctx.createGain();
    g3.gain.value = 0.06;

    osc1.connect(g1).connect(filter);
    osc2.connect(g2).connect(filter);
    osc3.connect(g3).connect(filter);
    filter.connect(masterGain).connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    const stopAt = now + duration + 0.05;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  public playChord(midis: number[], duration = 1.4, strumSeconds = 0.022): void {
    if (midis.length === 0) return;
    const velocity = Math.min(0.22, 0.72 / Math.max(midis.length, 3));
    midis.forEach((midi, idx) => {
      this.playNote(midi, duration, velocity, idx * strumSeconds);
    });
  }

  public playArpeggio(
    midis: number[],
    stepMs = 190,
    noteDuration = 0.65,
    onStep?: (midi: number, idx: number) => void,
    onDone?: () => void,
  ): void {
    this.stopAllScheduled();
    midis.forEach((midi, idx) => {
      const id = window.setTimeout(() => {
        this.playNote(midi, noteDuration, 0.22);
        onStep?.(midi, idx);
      }, idx * stepMs);
      this.scheduledTimers.push(id);
    });
    if (onDone) {
      const doneId = window.setTimeout(() => {
        onDone();
      }, midis.length * stepMs + 220);
      this.scheduledTimers.push(doneId);
    }
  }

  /** Play lower chord, then upper chord, then both combined for triad-stacking memorization */
  public playLayeredChord(
    lowerMidis: number[],
    upperMidis: number[],
    fullMidis: number[],
    onStage?: (stage: 'lower' | 'upper' | 'full' | null) => void,
  ): void {
    this.stopAllScheduled();
    onStage?.('lower');
    this.playChord(lowerMidis, 0.95, 0.025);

    const t1 = window.setTimeout(() => {
      onStage?.('upper');
      this.playChord(upperMidis, 0.95, 0.025);
    }, 900);

    const t2 = window.setTimeout(() => {
      onStage?.('full');
      this.playChord(fullMidis, 1.8, 0.028);
    }, 1850);

    const t3 = window.setTimeout(() => {
      onStage?.(null);
    }, 3400);

    this.scheduledTimers.push(t1, t2, t3);
  }

  public playProgression(
    chords: number[][],
    stepMs = 1050,
    onChordStep?: (index: number) => void,
    onDone?: () => void,
  ): void {
    this.stopAllScheduled();
    chords.forEach((midis, idx) => {
      const id = window.setTimeout(() => {
        onChordStep?.(idx);
        this.playChord(midis, stepMs / 1000 + 0.15, 0.025);
      }, idx * stepMs);
      this.scheduledTimers.push(id);
    });
    const endId = window.setTimeout(() => {
      onDone?.();
    }, chords.length * stepMs + 150);
    this.scheduledTimers.push(endId);
  }

  /**
   * Continuous 2-chord Modal Vamp backing loop so the user can improvise live on top!
   * Plays soft warm comping on beats 1 and 3 of each 4-beat bar.
   */
  public startVampLoop(
    chordAMidis: number[],
    chordBMidis: number[],
    bpm: number,
    onTick?: (chordIndex: 0 | 1, beat: 0 | 1 | 2 | 3) => void,
  ): void {
    this.stopVampLoop();
    const beatMs = Math.round((60 / bpm) * 1000);
    let step = 0; // 0..7 (0-3 = chord A, 4-7 = chord B)

    const triggerStep = () => {
      const chordIndex: 0 | 1 = step < 4 ? 0 : 1;
      const beat = (step % 4) as 0 | 1 | 2 | 3;
      const midis = chordIndex === 0 ? chordAMidis : chordBMidis;

      if (beat === 0) {
        // Warm sustained chord on beat 1
        const vel = Math.min(0.14, 0.45 / Math.max(midis.length, 3));
        midis.forEach((m, i) => this.playNote(m, (beatMs * 3.2) / 1000, vel, i * 0.018));
      } else if (beat === 2) {
        // Subtle groove pulse on beat 3
        const vel = Math.min(0.085, 0.28 / Math.max(midis.length, 3));
        midis.forEach((m, i) => this.playNote(m, (beatMs * 1.4) / 1000, vel, i * 0.012));
      }

      onTick?.(chordIndex, beat);
      step = (step + 1) % 8;
    };

    triggerStep();
    this.vampIntervalId = window.setInterval(triggerStep, beatMs);
  }

  public stopVampLoop(): void {
    if (this.vampIntervalId !== null) {
      window.clearInterval(this.vampIntervalId);
      this.vampIntervalId = null;
    }
  }

  /** Play a timed melodic lick without cancelling an active vamp loop */
  public playTimedLick(
    events: Array<{ midi: number; delayMs: number; duration: number }>,
    onNote?: (midi: number | null) => void,
  ): void {
    this.stopAllScheduled();
    let maxEnd = 0;
    for (const ev of events) {
      const id = window.setTimeout(() => {
        this.playNote(ev.midi, ev.duration, 0.26);
        onNote?.(ev.midi);
      }, ev.delayMs);
      this.scheduledTimers.push(id);
      maxEnd = Math.max(maxEnd, ev.delayMs + ev.duration * 1000);
    }
    const clearId = window.setTimeout(() => onNote?.(null), maxEnd + 100);
    this.scheduledTimers.push(clearId);
  }

  // ==================== WEB AUDIO DRUM KIT + BASS SYNTH ====================

  public playKick(velocity = 0.72): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(velocity, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playSnare(rimshot = false, velocity = 0.34): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (rimshot) {
      // Crisp wooden Bossa/Lo-Fi sidestick click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.035);

      gain.gain.setValueAtTime(velocity * 0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
      return;
    }

    // Filtered noise burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1900;
    filter.Q.value = 0.8;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(velocity, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.18);

    // Snare body snap
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.08);
    oGain.gain.setValueAtTime(velocity * 0.65, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playHiHat(open = false, velocity = 0.14): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = open ? 6200 : 7800;

    const gain = ctx.createGain();
    const dur = open ? 0.18 : 0.055;
    gain.gain.setValueAtTime(velocity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(hp).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.02);
  }

  public playBass(midi: number, duration = 0.42, velocity = 0.28): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = midiToFrequency(midi);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(velocity, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }
}

export const audioEngine = new HarmoniaAudioEngine();
