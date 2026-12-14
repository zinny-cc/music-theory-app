import { midiToFrequency } from '../theory/notes';

type SoundChangeListener = (muted: boolean) => void;

class HarmoniaAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private scheduledTimers: number[] = [];
  private vampIntervalId: number | null = null;
  private listeners = new Set<SoundChangeListener>();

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
}

export const audioEngine = new HarmoniaAudioEngine();
