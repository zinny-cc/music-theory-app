import React, { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import {
  HARMONIC_FUNCTION_META,
  PROGRESSIONS,
  TWELVE_KEYS,
  formatNoteDisplay,
  formatSymbolDisplay,
  resolveProgression,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface ProgressionLabProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
}

export const ProgressionLab: React.FC<ProgressionLabProps> = ({ rootKey, onRootKeyChange }) => {
  const [selectedId, setSelectedId] = useState(PROGRESSIONS[1].id); // Default: Jazz ii7-V7-Imaj7
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

  const resolved = useMemo(
    () => resolveProgression(rootKey, selectedId, 3),
    [rootKey, selectedId],
  );

  const highlights = useMemo(() => {
    const map: Record<number, KeyRole> = {};
    const step = resolved.chords[activeStepIdx];
    if (step) {
      step.midis.forEach((m, i) => {
        map[m] = i === 0 ? 'root' : 'lower';
      });
    }
    return map;
  }, [resolved, activeStepIdx]);

  const handlePlayAll = () => {
    audioEngine.playProgression(
      resolved.chords.map((c) => c.midis),
      1050,
      (idx) => setActiveStepIdx(idx),
    );
  };

  return (
    <div className="space-y-5">
      <div className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <p className="text-xs uppercase tracking-widest text-[#cbef6c]/80 font-semibold mb-1">
          Transpose Progressions
        </p>
        <h3 className="font-display text-lg font-extrabold text-[#cbef6c] mb-3">
          選擇調性・試聽經典和弦進行與和聲功能
        </h3>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TWELVE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                onRootKeyChange(k);
                setActiveStepIdx(0);
              }}
              className={`py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                rootKey === k
                  ? 'bg-[#cbef6c] text-black'
                  : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
              }`}
            >
              {formatNoteDisplay(k)}
            </button>
          ))}
        </div>
      </div>

      {/* Progression Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {PROGRESSIONS.map((prog) => {
          const active = prog.id === selectedId;
          return (
            <button
              key={prog.id}
              type="button"
              onClick={() => {
                setSelectedId(prog.id);
                setActiveStepIdx(0);
              }}
              className={`text-left rounded-3xl p-4 border transition cursor-pointer ${
                active
                  ? 'aura-card aura-lime-ring border-white/40'
                  : 'bg-[#161619] border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-black/55 text-[#cbef6c]">
                  {prog.mode === 'major' ? '大調進行' : '小調進行'}
                </span>
                <span className="text-[11px] font-mono text-white/60">{prog.functionFlow}</span>
              </div>
              <h4 className="font-display text-base font-extrabold text-white mt-2">{prog.zhName}</h4>
              <p className="text-xs font-mono font-bold text-[#a1a8ff] mt-0.5">{prog.romanDisplay}</p>
            </button>
          );
        })}
      </div>

      {/* Active Progression Visualizer */}
      <div className="aura-card grain-overlay aura-emerald rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-white/55 font-mono">{resolved.progression.functionFlow}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              {formatNoteDisplay(rootKey)} {resolved.progression.mode === 'major' ? '大調' : '小調'}・
              {resolved.progression.zhName}
            </h2>
            <p className="text-xs text-white/75 mt-1">{resolved.progression.description}</p>
          </div>
          <button
            type="button"
            onClick={handlePlayAll}
            className="btn-pill-white px-5 py-2.5 text-sm flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            連續播放進行
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {resolved.chords.map((chord, idx) => {
            const isCurrent = idx === activeStepIdx;
            const fnMeta = HARMONIC_FUNCTION_META[chord.harmonicFunction];
            return (
              <button
                key={`${chord.roman}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveStepIdx(idx);
                  audioEngine.playChord(chord.midis, 1.3);
                }}
                className={`rounded-2xl p-4 border text-left transition cursor-pointer ${
                  isCurrent
                    ? 'bg-white text-black border-white scale-[1.02]'
                    : 'bg-black/55 text-white border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-mono font-bold ${isCurrent ? 'text-black/70' : 'text-white/55'}`}>
                    {chord.roman}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isCurrent ? 'bg-black text-white border-black' : fnMeta.badgeClass
                    }`}
                  >
                    {chord.harmonicFunction}
                  </span>
                </div>
                <p className="font-display text-2xl font-extrabold mt-2">
                  {formatSymbolDisplay(chord.symbol)}
                </p>
                <p className={`text-xs mt-1 font-semibold ${isCurrent ? 'text-black/70' : 'text-[#cbef6c]'}`}>
                  {chord.degreeZh}
                </p>
              </button>
            );
          })}
        </div>

        <PianoKeyboard
          startMidi={48}
          endMidi={84}
          highlights={highlights}
          preferFlats={rootKey.includes('b') || rootKey === 'F'}
          compact
        />
      </div>
    </div>
  );
};
