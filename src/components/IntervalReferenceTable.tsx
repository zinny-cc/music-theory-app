import React, { useMemo, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import {
  SIMPLE_INTERVALS,
  TWELVE_KEYS,
  buildIntervalNotes,
  formatNoteDisplay,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface IntervalReferenceTableProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
}

export const IntervalReferenceTable: React.FC<IntervalReferenceTableProps> = ({
  rootKey,
  onRootKeyChange,
}) => {
  const [selectedId, setSelectedId] = useState<string>('M3');

  const rows = useMemo(
    () => SIMPLE_INTERVALS.map((iv) => buildIntervalNotes(rootKey, iv.id, 4)),
    [rootKey],
  );

  const active = useMemo(
    () => buildIntervalNotes(rootKey, selectedId, 4),
    [rootKey, selectedId],
  );

  const { highlights, keyBadges } = useMemo(() => {
    const h: Record<number, KeyRole> = {
      [active.rootMidi]: 'lower',
      [active.targetMidi]: 'upper',
    };
    const b: Record<number, string> = {
      [active.rootMidi]: '1',
      [active.targetMidi]: active.interval.shortName,
    };
    return { highlights: h, keyBadges: b };
  }, [active]);

  const preferFlats = rootKey.includes('b') || rootKey === 'F';

  const playMelodic = (item = active) => {
    audioEngine.playArpeggio([item.rootMidi, item.targetMidi], 340, 0.75);
  };

  const playHarmonic = (item = active) => {
    audioEngine.playChord([item.rootMidi, item.targetMidi], 1.25, 0.01);
  };

  return (
    <div className="space-y-5">
      {/* 12-Root selector */}
      <div className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <p className="text-xs uppercase tracking-widest text-[#48f0c8]/80 font-semibold mb-1">
          Intervals Reference
        </p>
        <h3 className="font-display text-lg font-extrabold text-[#48f0c8] mb-3">
          選擇起始音・音程半音與聽感速查
        </h3>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TWELVE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                onRootKeyChange(k);
                const next = buildIntervalNotes(k, selectedId, 4);
                playMelodic(next);
              }}
              className={`py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                rootKey === k
                  ? 'bg-[#48f0c8] text-black shadow-[0_0_20px_rgba(72,240,200,0.4)]'
                  : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
              }`}
            >
              {formatNoteDisplay(k)}
            </button>
          ))}
        </div>
      </div>

      {/* Active Interval Visualizer */}
      <div className="aura-card grain-overlay aura-emerald rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-white/10">
          {rows.map((r) => {
            const isSelected = r.interval.id === selectedId;
            return (
              <button
                key={r.interval.id}
                type="button"
                onClick={() => {
                  setSelectedId(r.interval.id);
                  playMelodic(r);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  isSelected
                    ? 'bg-white text-black'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
                }`}
              >
                {r.interval.shortName}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 text-[#cbef6c] border border-white/15">
              相距 {active.interval.semitones} 個半音
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">
              {formatNoteDisplay(active.rootName)} → {formatNoteDisplay(active.targetName)}・
              <span className="text-[#48f0c8]">{active.interval.zhName}</span>
            </h2>
            <p className="text-xs sm:text-sm text-white/70 mt-1">
              {active.interval.enName} — {active.interval.mnemonic}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => playMelodic()}
              className="btn-pill-white px-4 py-2 text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              旋律音程（先後播）
            </button>
            <button
              type="button"
              onClick={() => playHarmonic()}
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-black/55 border border-white/20 text-white hover:bg-white/15 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              和聲音程（同時播）
            </button>
          </div>
        </div>

        <PianoKeyboard
          startMidi={48}
          endMidi={84}
          highlights={highlights}
          keyBadges={keyBadges}
          preferFlats={preferFlats}
          compact
        />
      </div>

      {/* Reference Table */}
      <div className="aura-card grain-overlay rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
            以 {formatNoteDisplay(rootKey)} 為起始音・12 音程速查總表
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-black/45 text-[11px] uppercase tracking-wider text-white/55 border-b border-white/10">
                <th className="py-3 px-4">音程</th>
                <th className="py-3 px-3">代號</th>
                <th className="py-3 px-3">半音數</th>
                <th className="py-3 px-3">目標音</th>
                <th className="py-3 px-3">聽感與記憶口訣</th>
                <th className="py-3 px-4 text-right">試聽</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((r) => {
                const isSelected = r.interval.id === selectedId;
                return (
                  <tr
                    key={r.interval.id}
                    onClick={() => {
                      setSelectedId(r.interval.id);
                      playMelodic(r);
                    }}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-[#48f0c8]/15' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-white">{r.interval.zhName}</div>
                      <div className="text-xs text-white/50">{r.interval.enName}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono font-bold text-[#a1a8ff]">
                      {r.interval.shortName}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-bold text-white/80">
                      {r.interval.semitones} 半音
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-extrabold text-[#cbef6c]">
                      {formatNoteDisplay(r.rootName)} → {formatNoteDisplay(r.targetName)}
                    </td>
                    <td className="py-3 px-3 text-xs text-white/70 min-w-[200px]">
                      {r.interval.mnemonic}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(r.interval.id);
                          playMelodic(r);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        試聽
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
