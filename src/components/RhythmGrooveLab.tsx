import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Drum,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  GENRE_GROOVES,
  GROOVE_CHORD_LOOPS,
  STEP_LABELS,
  type GenreGroovePreset,
  type GroovePattern,
  type TrackName,
} from '../theory';
import { audioEngine } from '../audio/synth';

function clonePattern(p: GroovePattern): GroovePattern {
  return {
    chord: [...p.chord],
    bass: [...p.bass],
    snare: [...p.snare],
    kick: [...p.kick],
    hat: [...p.hat],
  };
}

const TRACK_META: Array<{
  key: TrackName;
  label: string;
  sub: string;
  activeBg: string;
  activeBorder: string;
}> = [
  {
    key: 'chord',
    label: '🎹 右手和弦',
    sub: 'Piano Comp',
    activeBg: 'bg-[#f2887b]',
    activeBorder: 'border-[#f2887b]',
  },
  {
    key: 'bass',
    label: '🎸 左手貝斯',
    sub: 'Bass Line',
    activeBg: 'bg-[#cbef6c]',
    activeBorder: 'border-[#cbef6c]',
  },
  {
    key: 'snare',
    label: '🥁 小鼓／邊擊',
    sub: 'Snare / Rim',
    activeBg: 'bg-[#a1a8ff]',
    activeBorder: 'border-[#a1a8ff]',
  },
  {
    key: 'kick',
    label: '💥 大鼓',
    sub: 'Kick Drum',
    activeBg: 'bg-[#48f0c8]',
    activeBorder: 'border-[#48f0c8]',
  },
  {
    key: 'hat',
    label: '✨ 踩鈸',
    sub: 'Hi-Hat / Ride',
    activeBg: 'bg-white',
    activeBorder: 'border-white',
  },
];

export const RhythmGrooveLab: React.FC = () => {
  const [presetId, setPresetId] = useState<string>(GENRE_GROOVES[0].id);
  const [chordLoopId, setChordLoopId] = useState<string>(GROOVE_CHORD_LOOPS[0].id);
  const [pattern, setPattern] = useState<GroovePattern>(() =>
    clonePattern(GENRE_GROOVES[0].pattern),
  );
  const [bpm, setBpm] = useState<number>(GENRE_GROOVES[0].defaultBpm);
  const [swingAmount, setSwingAmount] = useState<number>(GENRE_GROOVES[0].swingAmount);
  const [drumsEnabled, setDrumsEnabled] = useState<boolean>(true);
  const [pianoEnabled, setPianoEnabled] = useState<boolean>(true);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [currentBar, setCurrentBar] = useState<number>(0);

  const preset: GenreGroovePreset =
    GENRE_GROOVES.find((g) => g.id === presetId) ?? GENRE_GROOVES[0];
  const chordLoop =
    GROOVE_CHORD_LOOPS.find((c) => c.id === chordLoopId) ?? GROOVE_CHORD_LOOPS[0];

  // Keep live mutable refs so clicking grid pads or changing BPM takes effect immediately without restarting!
  const stateRef = useRef({
    pattern,
    bpm,
    swingAmount,
    drumsEnabled,
    pianoEnabled,
    preset,
    chordLoop,
  });
  stateRef.current = {
    pattern,
    bpm,
    swingAmount,
    drumsEnabled,
    pianoEnabled,
    preset,
    chordLoop,
  };

  const timerRef = useRef<number | null>(null);
  const stepCounterRef = useRef<number>(0);
  const barCounterRef = useRef<number>(0);

  const stopSequencer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setCurrentStep(-1);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleNextStep = () => {
    const s = stateRef.current;
    const step = stepCounterRef.current;
    const bar = barCounterRef.current;
    const activeChord = s.chordLoop.chords[bar % s.chordLoop.chords.length];

    setCurrentStep(step);
    setCurrentBar(bar % s.chordLoop.chords.length);

    // Trigger Piano Chord
    if (s.pianoEnabled && s.pattern.chord[step]) {
      const style = s.preset.chordStyle;
      if (style === 'staccato') {
        audioEngine.playChord(activeChord.chordMidis, 0.22, 0.008);
      } else if (style === 'rolled') {
        audioEngine.playChord(activeChord.chordMidis, 1.35, 0.042);
      } else {
        audioEngine.playChord(activeChord.chordMidis, 0.72, 0.016);
      }
    }

    // Trigger Bass
    if (s.pianoEnabled && s.pattern.bass[step]) {
      const useFifth = s.preset.alternatingFifthBass && (step === 6 || step === 14);
      audioEngine.playBass(
        useFifth ? activeChord.fifthMidi : activeChord.bassMidi,
        s.preset.chordStyle === 'staccato' ? 0.26 : 0.48,
        0.28,
      );
    }

    // Trigger Drums
    if (s.drumsEnabled) {
      if (s.pattern.kick[step]) audioEngine.playKick(0.7);
      if (s.pattern.snare[step]) audioEngine.playSnare(Boolean(s.preset.useRimshot), 0.34);
      if (s.pattern.hat[step]) {
        const isOpen = s.preset.id === 'jazz-swing' && (step === 4 || step === 12);
        audioEngine.playHiHat(isOpen, step % 4 === 0 ? 0.14 : 0.1);
      }
    }

    // Advance step & calculate duration to next 16th note (with true swing ratio on 8th-note pairs!)
    const base16Ms = (60 / s.bpm / 4) * 1000;
    const sw = s.swingAmount;
    // Apply musical swing delay to beat's "&" (steps 2, 6, 10, 14) by lengthening steps 0-1 and shortening 2-3
    const posInBeat = step % 4;
    let stepDurationMs = base16Ms;
    if (sw > 0) {
      if (posInBeat === 0 || posInBeat === 1) {
        stepDurationMs = base16Ms * (1 + sw);
      } else {
        stepDurationMs = base16Ms * (1 - sw);
      }
    }

    const nextStep = (step + 1) % 16;
    stepCounterRef.current = nextStep;
    if (nextStep === 0) {
      barCounterRef.current = (bar + 1) % s.chordLoop.chords.length;
    }

    timerRef.current = window.setTimeout(scheduleNextStep, Math.max(40, stepDurationMs));
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopSequencer();
    } else {
      stepCounterRef.current = 0;
      barCounterRef.current = 0;
      setIsPlaying(true);
      scheduleNextStep();
    }
  };

  const handleSelectGenre = (genre: GenreGroovePreset) => {
    setPresetId(genre.id);
    setPattern(clonePattern(genre.pattern));
    setBpm(genre.defaultBpm);
    setSwingAmount(genre.swingAmount);
  };

  const toggleCell = (track: TrackName, stepIdx: number) => {
    setPattern((prev) => {
      const nextRow = [...prev[track]];
      nextRow[stepIdx] = !nextRow[stepIdx];
      return { ...prev, [track]: nextRow };
    });
  };

  return (
    <div className="space-y-6">
      {/* Section 1: 1-e-&-a Counting Primer */}
      <section className="aura-card grain-overlay aura-coral rounded-[30px] p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-xs font-extrabold text-[#f2887b]">
            <BookOpen className="w-3.5 h-3.5" />
            STEP 10・Rhythm &amp; Groove Lab
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            互動節奏型態實驗室（7 大曲風鼓組＋電鋼琴）
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-3xl">
            同一組和弦，只要換個節奏就會立刻變成完全不同的曲風！把 1 拍切成 4 份唸作{' '}
            <strong className="text-[#cbef6c]">「1 - e - &amp; - a」</strong>，按播放後可以直接點擊下方 16 格自己玩切分！
          </p>
        </div>

        {/* 1-e-&-a mini explainer strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-2xl bg-black/55 border border-white/15 p-3">
            <span className="font-display text-base font-extrabold text-white">1 · 2 · 3 · 4</span>
            <p className="text-white/70 mt-0.5">
              <strong>正拍</strong>（腳踩下）— 最穩的重心落地點
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-white/10 p-3">
            <span className="font-display text-base font-extrabold text-[#a1a8ff]">e (ee)</span>
            <p className="text-white/70 mt-0.5">
              <strong>正拍後 1/4</strong> — Funk 輕快彈跳切分位
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-[#cbef6c]/35 p-3">
            <span className="font-display text-base font-extrabold text-[#cbef6c]">&amp; (and)</span>
            <p className="text-white/70 mt-0.5">
              <strong>八分反拍</strong>（腳抬起）— 雷鬼 Skank 靈魂位
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-[#f2887b]/35 p-3">
            <span className="font-display text-base font-extrabold text-[#f2887b]">a (uh)</span>
            <p className="text-white/70 mt-0.5">
              <strong>下一拍前 1/4</strong> — 拉丁 Dembow／Lo-Fi 搶拍位
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: 7 Genre Preset Picker */}
      <section className="aura-card grain-overlay rounded-3xl p-4 sm:p-5 space-y-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#f2887b]/85 font-bold">
            7 Classic Grooves
          </p>
          <h3 className="font-display text-lg font-extrabold text-white">
            切換曲風・同一組和弦瞬間變身！
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {GENRE_GROOVES.map((g) => {
            const active = g.id === presetId;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleSelectGenre(g)}
                className={`rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                  active
                    ? 'bg-white text-black border-white shadow-[0_0_24px_rgba(255,255,255,0.2)]'
                    : 'bg-black/50 text-white border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      active ? 'bg-black text-white' : 'bg-white/10'
                    }`}
                    style={!active ? { color: g.accentHex } : undefined}
                  >
                    {g.defaultBpm} BPM
                  </span>
                  <span className={`text-[10px] font-bold ${active ? 'text-black/60' : 'text-white/45'}`}>
                    {g.swingAmount > 0.2 ? 'Swing 搖擺' : g.swingAmount > 0 ? '微搖擺' : '直拍'}
                  </span>
                </div>
                <p className="font-display text-sm font-extrabold mt-2">{g.zhName}</p>
                <p className={`text-[11px] mt-0.5 leading-snug ${active ? 'text-black/70' : 'text-white/55'}`}>
                  {g.vibeTag}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Interactive 16-Step Drum + Piano Groove Sequencer */}
      <section className="aura-card grain-overlay aura-emerald rounded-3xl p-5 sm:p-6 space-y-5">
        {/* Top Transport & Chord Loop Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/12">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              className={`px-6 py-2.5 rounded-full text-sm font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
                isPlaying
                  ? 'bg-[#f2887b] text-black shadow-[0_0_24px_rgba(242,136,123,0.45)]'
                  : 'btn-pill-white'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  停止播放
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  開始播放律動
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectGenre(preset)}
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-black/55 border border-white/15 text-white/80 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              title="還原此曲風預設節奏"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              還原預設
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* BPM slider */}
            <label className="flex items-center gap-2 bg-black/55 border border-white/12 rounded-full px-3.5 py-1.5 text-xs font-bold text-white/85">
              <span>速度</span>
              <input
                type="range"
                min={65}
                max={145}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-20 accent-[#cbef6c] cursor-pointer"
              />
              <span className="font-mono text-[#cbef6c] w-14 text-right">{bpm} BPM</span>
            </label>

            {/* Straight vs Swing toggle */}
            <button
              type="button"
              onClick={() => setSwingAmount((s) => (s > 0.2 ? 0 : 0.34))}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                swingAmount > 0.2
                  ? 'bg-[#cbef6c] text-black border-[#cbef6c]'
                  : 'bg-black/55 text-white/75 border-white/15 hover:text-white'
              }`}
            >
              {swingAmount > 0.2 ? 'Swing 2:1 開啟' : '直拍（點我切 Swing）'}
            </button>

            {/* Mute toggles */}
            <button
              type="button"
              onClick={() => setDrumsEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1 transition cursor-pointer ${
                drumsEnabled
                  ? 'bg-white/12 text-white border-white/25'
                  : 'bg-black/45 text-white/35 border-white/10 line-through'
              }`}
            >
              <Drum className="w-3.5 h-3.5" />
              鼓組
            </button>
            <button
              type="button"
              onClick={() => setPianoEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1 transition cursor-pointer ${
                pianoEnabled
                  ? 'bg-white/12 text-white border-white/25'
                  : 'bg-black/45 text-white/35 border-white/10 line-through'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              鋼琴
            </button>
          </div>
        </div>

        {/* Chord Loop Selector + Active Bar Pills */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {GROOVE_CHORD_LOOPS.map((loop) => (
              <button
                key={loop.id}
                type="button"
                onClick={() => setChordLoopId(loop.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  loop.id === chordLoopId
                    ? 'bg-white text-black'
                    : 'bg-black/45 text-white/65 border border-white/10 hover:text-white'
                }`}
              >
                {loop.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {chordLoop.chords.map((ch, idx) => {
              const isNow = isPlaying && currentBar === idx;
              return (
                <div
                  key={`${ch.symbol}-${idx}`}
                  className={`rounded-xl px-3 py-2 text-center border transition ${
                    isNow
                      ? 'bg-white text-black border-white font-extrabold scale-[1.02]'
                      : 'bg-black/45 text-white/75 border-white/10 font-bold'
                  }`}
                >
                  <span className="text-[10px] opacity-60 block">Bar {idx + 1}</span>
                  <span className="font-display text-sm sm:text-base">{ch.symbol}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5-Track × 16-Step Interactive Sequencer Matrix */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[680px] space-y-2">
            {/* Step Ruler (1 e & a | 2 e & a | 3 e & a | 4 e & a) */}
            <div className="grid grid-cols-[120px_repeat(16,minmax(0,1fr))] gap-1 items-center text-center">
              <div className="text-[11px] font-bold text-white/45 text-left pl-1">
                點擊任一格可改編
              </div>
              {STEP_LABELS.map((lbl, idx) => {
                const isDownbeat = idx % 4 === 0;
                const isAnd = idx % 4 === 2;
                const isActive = currentStep === idx;
                return (
                  <div
                    key={idx}
                    className={`py-1 rounded-lg text-xs font-mono font-extrabold transition ${
                      isActive
                        ? 'bg-white text-black scale-105'
                        : isDownbeat
                          ? 'text-white bg-white/10'
                          : isAnd
                            ? 'text-[#cbef6c]'
                            : 'text-white/40'
                    }`}
                  >
                    {lbl}
                  </div>
                );
              })}
            </div>

            {/* 5 Tracks */}
            {TRACK_META.map((track) => (
              <div
                key={track.key}
                className="grid grid-cols-[120px_repeat(16,minmax(0,1fr))] gap-1 items-center"
              >
                <div className="pr-2 text-left">
                  <p className="text-xs font-extrabold text-white leading-tight">{track.label}</p>
                  <p className="text-[10px] text-white/45">{track.sub}</p>
                </div>

                {pattern[track.key].map((on, idx) => {
                  const isBeatStart = idx % 4 === 0;
                  const isNow = currentStep === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleCell(track.key, idx)}
                      aria-label={`${track.label} step ${idx + 1}`}
                      className={`h-9 rounded-lg border transition cursor-pointer ${
                        on
                          ? `${track.activeBg} ${track.activeBorder} ${
                              isNow ? 'ring-2 ring-white scale-105 brightness-110' : 'opacity-90 hover:opacity-100'
                            }`
                          : isNow
                            ? 'bg-white/20 border-white/40'
                            : isBeatStart
                              ? 'bg-white/[0.07] border-white/15 hover:bg-white/15'
                              : 'bg-black/45 border-white/[0.07] hover:bg-white/10'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Genre Groove Secret Tip */}
        <div className="rounded-2xl bg-black/55 border border-white/10 p-4 text-xs text-white/85 leading-relaxed">
          <p className="font-extrabold text-[#cbef6c] mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> {preset.zhName}・律動靈魂解說
          </p>
          {preset.secretTip}
        </div>
      </section>
    </div>
  );
};
