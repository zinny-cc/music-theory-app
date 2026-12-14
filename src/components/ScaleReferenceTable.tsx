import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Play, Sparkles } from 'lucide-react';
import {
  MAJOR_SCALE_DEGREES,
  NATURAL_MINOR_SCALE_DEGREES,
  SCALES,
  SCALE_CATEGORY_LABELS,
  TWELVE_KEYS,
  buildScale,
  formatNoteDisplay,
  type ScaleCategory,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface ScaleReferenceTableProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
  onJumpToChord?: (recipeId: string) => void;
}

const MODE_BRIGHTNESS_SPECTRUM = [
  { id: 'lydian', label: 'Lydian', zh: '最亮・夢幻', char: '♯4', delta: '基準 (+1♯)', mood: 'major' as const },
  { id: 'ionian', label: 'Ionian', zh: '標準大調', char: '♮4', delta: '♯4 → ♮4', mood: 'major' as const },
  { id: 'mixolydian', label: 'Mixolydian', zh: '暖酷藍調', char: '♭7', delta: '7 → ♭7', mood: 'major' as const },
  { id: 'dorian', label: 'Dorian', zh: '最亮小調', char: '♮6', delta: '3 → ♭3', mood: 'minor' as const },
  { id: 'aeolian', label: 'Aeolian', zh: '自然小調', char: '♭6', delta: '6 → ♭6', mood: 'minor' as const },
  { id: 'phrygian', label: 'Phrygian', zh: '暗黑異國', char: '♭2', delta: '2 → ♭2', mood: 'minor' as const },
  { id: 'locrian', label: 'Locrian', zh: '極暗懸疑', char: '♭5', delta: '5 → ♭5', mood: 'minor' as const },
];

export const ScaleReferenceTable: React.FC<ScaleReferenceTableProps> = ({
  rootKey,
  onRootKeyChange,
  onJumpToChord,
}) => {
  const [category, setCategory] = useState<'all' | ScaleCategory>('all');
  const [selectedScaleId, setSelectedScaleId] = useState<string>('major');
  const [playingMidi, setPlayingMidi] = useState<number | null>(null);
  const visualizerRef = useRef<HTMLDivElement>(null);

  const handleCategoryChange = (cat: 'all' | ScaleCategory) => {
    setCategory(cat);
    if (cat !== 'all') {
      const first = SCALES.find((s) => s.category === cat);
      if (first) {
        setSelectedScaleId(first.id);
        playAscending(first.id);
      }
    }
  };

  const filteredScales = useMemo(() => {
    if (category === 'all') return SCALES;
    return SCALES.filter((s) => s.category === category);
  }, [category]);

  const builtRows = useMemo(
    () => filteredScales.map((s) => buildScale(rootKey, s.id, 4)),
    [filteredScales, rootKey],
  );

  const activeScale = useMemo(
    () => buildScale(rootKey, selectedScaleId, 4),
    [rootKey, selectedScaleId],
  );

  const { highlights, keyBadges } = useMemo(() => {
    const h: Record<number, KeyRole> = {};
    const b: Record<number, string> = {};
    const charSet = new Set(activeScale.characteristicMidis);

    activeScale.midis.forEach((m, idx) => {
      const isRoot = idx === 0 || idx === activeScale.midis.length - 1;
      h[m] = isRoot ? 'root' : charSet.has(m) ? 'characteristic' : 'scale';
      b[m] = idx === activeScale.midis.length - 1 ? '8' : activeScale.scale.degrees[idx];
    });

    if (playingMidi !== null) {
      h[playingMidi] = 'correct';
    }

    return { highlights: h, keyBadges: b };
  }, [activeScale, playingMidi]);

  const preferFlats =
    rootKey.includes('b') ||
    rootKey === 'F' ||
    activeScale.scale.degrees.some((d) => d.startsWith('b'));

  const degreeNameStrip = useMemo(() => {
    if (activeScale.scale.semitones.length !== 7) return null;
    const isMinorLike = activeScale.scale.degrees.includes('b3');
    const base = isMinorLike ? NATURAL_MINOR_SCALE_DEGREES : MAJOR_SCALE_DEGREES;
    return base.map((deg, idx) => {
      // Distinguish Leading Tone (semitone 11) vs Subtonic (semitone 10) accurately!
      if (idx === 6) {
        const semi = activeScale.scale.semitones[6];
        return {
          ...deg,
          zhName: semi === 11 ? '導音' : '下主音',
          enName: semi === 11 ? 'Leading Tone' : 'Subtonic',
          note: activeScale.notes[idx],
        };
      }
      return { ...deg, note: activeScale.notes[idx] };
    });
  }, [activeScale]);

  const playAscending = (scaleId = selectedScaleId) => {
    const built = buildScale(rootKey, scaleId, 4);
    audioEngine.playArpeggio(
      built.midis,
      195,
      0.55,
      (m) => setPlayingMidi(m),
      () => setPlayingMidi(null),
    );
  };

  const playUpAndDown = () => {
    const sequence = [...activeScale.midis, ...activeScale.descendingMidis.slice(1)];
    audioEngine.playArpeggio(
      sequence,
      175,
      0.48,
      (m) => setPlayingMidi(m),
      () => setPlayingMidi(null),
    );
  };

  return (
    <div className="space-y-5">
      {/* Root selector + category filter */}
      <div className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#a1a8ff]/80 font-semibold">
              Scale Blueprint &amp; Modes
            </p>
            <h3 className="font-display text-lg font-extrabold text-[#a1a8ff]">
              選擇主音・音階組成即時轉調
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'core', 'modes', 'pentatonic', 'advanced'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  category === cat
                    ? 'bg-white text-black'
                    : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10'
                }`}
              >
                {cat === 'all' ? '全部音階' : SCALE_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TWELVE_KEYS.map((k) => {
            const active = rootKey === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  onRootKeyChange(k);
                  const built = buildScale(k, selectedScaleId, 4);
                  audioEngine.playArpeggio(built.midis, 160, 0.45);
                }}
                className={`py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-[#a1a8ff] text-black shadow-[0_0_20px_rgba(161,168,255,0.45)]'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {formatNoteDisplay(k)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7 Church Modes Brightness Spectrum (Brightest Lydian -> Darkest Locrian) */}
      <div className="aura-card grain-overlay rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#cbef6c]/85 font-bold">
              Church Modes Brightness Spectrum
            </p>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
              七大教會調式「☀️ 最亮 → 🕳️ 最暗」情緒光譜
            </h3>
            <p className="text-xs text-white/60 mt-0.5">
              以 <strong className="text-white">{formatNoteDisplay(rootKey)}</strong> 為主音：每往右一格剛好沿五度圈多降 1 顆音（點任一格立刻試聽明暗變化！）
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-0.5 rounded-full bg-[#cbef6c]/20 text-[#cbef6c]">大調系 (3)</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#a1a8ff]/20 text-[#a1a8ff]">小調系 (♭3)</span>
          </div>
        </div>

        {/* Thermal brightness gradient bar */}
        <div className="h-1.5 rounded-full bg-gradient-to-r from-[#cbef6c] via-[#48f0c8] via-50% to-[#7c3aed]" />

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {MODE_BRIGHTNESS_SPECTRUM.map((item, idx) => {
            const isSelected = selectedScaleId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedScaleId(item.id);
                  playAscending(item.id);
                }}
                className={`rounded-2xl p-2.5 border text-left transition cursor-pointer ${
                  isSelected
                    ? 'bg-white text-black border-white scale-[1.02]'
                    : item.mood === 'major'
                      ? 'bg-black/50 text-white border-[#cbef6c]/25 hover:border-[#cbef6c]/60'
                      : 'bg-black/50 text-white border-[#a1a8ff]/25 hover:border-[#a1a8ff]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] font-black ${isSelected ? 'text-black/60' : 'text-white/45'}`}>
                    #{idx + 1}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-black text-[#cbef6c]'
                        : 'bg-[#f2887b]/20 text-[#ffb0a6]'
                    }`}
                  >
                    {item.char}
                  </span>
                </div>
                <p className="font-display text-xs font-extrabold mt-1 truncate">{item.label}</p>
                <p className={`text-[11px] font-bold mt-0.5 ${isSelected ? 'text-black/80' : item.mood === 'major' ? 'text-[#cbef6c]' : 'text-[#a1a8ff]'}`}>
                  {item.zh}
                </p>
                <p className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-black/60' : 'text-white/45'}`}>
                  {item.delta}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Scale Visualizer */}
      <div
        ref={visualizerRef}
        className="aura-card grain-overlay aura-lavender rounded-3xl p-5 sm:p-6 space-y-5 scroll-mt-20"
      >
        {/* Quick scale switcher pills right above piano */}
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-white/10">
          {builtRows.map((row) => {
            const active = row.scale.id === selectedScaleId;
            return (
              <button
                key={row.scale.id}
                type="button"
                onClick={() => {
                  setSelectedScaleId(row.scale.id);
                  playAscending(row.scale.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-white text-black shadow-[0_0_16px_rgba(255,255,255,0.28)]'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {row.scale.zhName}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 border border-white/15 text-[#a1a8ff]">
                {SCALE_CATEGORY_LABELS[activeScale.scale.category]}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-black/45 text-white/80">
                {activeScale.scale.stepPattern}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                {formatNoteDisplay(rootKey)} {activeScale.scale.zhName}
              </h2>
              <span className="text-sm font-bold text-[#a1a8ff]">{activeScale.scale.enName}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeScale.notes.map((n, idx) => {
                const deg = activeScale.scale.degrees[idx];
                const isChar = activeScale.scale.characteristicDegrees.includes(deg);
                return (
                  <span
                    key={`${n}-${idx}`}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                      idx === 0
                        ? 'bg-[#cbef6c] text-black border-[#cbef6c]'
                        : isChar
                          ? 'bg-[#f2887b]/25 text-[#ffb0a6] border-[#f2887b]/55'
                          : 'bg-black/50 text-white border-white/15'
                    }`}
                  >
                    {formatNoteDisplay(n)}{' '}
                    <span className="opacity-70 font-mono text-[10px]">({deg})</span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => playAscending()}
              className="btn-pill-white px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              上行試聽
            </button>
            <button
              type="button"
              onClick={playUpAndDown}
              className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-black/55 border border-white/20 text-white hover:bg-white/15 transition flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4" />
              {activeScale.scale.descendingSemitones ? '古典上／下行試聽' : '上＋下行試聽'}
            </button>
          </div>
        </div>

        {/* Piano Keyboard */}
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2 text-xs text-white/70">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#cbef6c] inline-block" />
              主音 (1 / 8)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#f2887b] inline-block" />
              關鍵特徵音 ({activeScale.scale.characteristicDegrees.join(', ')})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#a8b0ff] inline-block" />
              一般音階組成音
            </span>
          </div>
          <PianoKeyboard
            startMidi={48}
            endMidi={84}
            highlights={highlights}
            keyBadges={keyBadges}
            preferFlats={preferFlats}
          />
        </div>

        {/* 7-Degree Name Strip (主音～導音/下主音) */}
        {degreeNameStrip && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {degreeNameStrip.map((item) => (
              <div
                key={item.degree}
                className="rounded-2xl bg-black/50 border border-white/10 p-2.5 text-center"
              >
                <p className="text-[10px] text-white/45 font-bold">第 {item.degree} 級</p>
                <p className="text-base font-extrabold text-white mt-0.5">
                  {formatNoteDisplay(item.note)}
                </p>
                <p className="text-xs font-bold text-[#cbef6c] mt-0.5">{item.zhName}</p>
                <p className="text-[10px] text-white/45 truncate">{item.enName}</p>
              </div>
            ))}
          </div>
        )}

        {/* Memory Tip + Chord Matches */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 text-white/80 leading-relaxed">
            <p className="font-bold text-[#cbef6c] mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 特徵音記憶口訣
            </p>
            <p>{activeScale.scale.memoryTip}</p>
            {activeScale.scale.note && (
              <p className="mt-1.5 text-[#f2887b]">{activeScale.scale.note}</p>
            )}
          </div>

          <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 text-white/80">
            <p className="font-bold text-[#a1a8ff] mb-2">🔗 對應 7/9/11/13 延伸和弦（點擊查看拆解）</p>
            <div className="flex flex-wrap gap-2">
              {activeScale.scale.chordMatches.map((chordId) => {
                const displaySuffix = chordId
                  .replace('sharp11', '#11')
                  .replace('sharp9', '#9')
                  .replace('mMaj7', 'm(maj7)')
                  .replace('mMaj9', 'm(maj9)');
                return (
                  <button
                    key={chordId}
                    type="button"
                    onClick={() => onJumpToChord?.(chordId)}
                    className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/40 hover:bg-[#f2887b] hover:text-black transition cursor-pointer"
                  >
                    {formatNoteDisplay(rootKey)}
                    {displaySuffix} →
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Reference Table */}
      <div className="aura-card grain-overlay rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
            {formatNoteDisplay(rootKey)} 主音・音階組成速查總表
          </h3>
          <p className="text-xs text-white/55 mt-0.5">
            收錄三大核心小調（自然／和聲／旋律）、七大教會調式、五聲與藍調及進階爵士音階（共 {builtRows.length} 種）
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-black/45 text-[11px] uppercase tracking-wider text-white/55 border-b border-white/10">
                <th className="py-3 px-4">音階名稱</th>
                <th className="py-3 px-3">音程級數公式</th>
                <th className="py-3 px-3">特徵音</th>
                <th className="py-3 px-3">實際組成音</th>
                <th className="py-3 px-4 text-right">試聽</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {builtRows.map((row) => {
                const isSelected = row.scale.id === selectedScaleId;
                return (
                  <tr
                    key={row.scale.id}
                    onClick={() => {
                      setSelectedScaleId(row.scale.id);
                      playAscending(row.scale.id);
                      visualizerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-[#a1a8ff]/15' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-white">{row.scale.zhName}</div>
                      <div className="text-xs text-white/50">{row.scale.enName}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-mono text-xs text-white/80">
                      {row.scale.degrees.join(' - ')}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex gap-1">
                        {row.scale.characteristicDegrees.map((deg) => (
                          <span
                            key={deg}
                            className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/40"
                          >
                            {deg}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-semibold text-xs text-[#cbef6c]">
                      {row.notes.map(formatNoteDisplay).join(' · ')}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedScaleId(row.scale.id);
                          playAscending(row.scale.id);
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
