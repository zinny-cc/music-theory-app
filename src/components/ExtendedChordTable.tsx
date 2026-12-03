import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, Play, Sparkles, Volume2 } from 'lucide-react';
import {
  EXTENDED_CHORD_RECIPES,
  EXTENSION_GROUP_LABELS,
  TWELVE_KEYS,
  formatNoteDisplay,
  formatSymbolDisplay,
  resolveExtendedChord,
  type ExtensionGroup,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface ExtendedChordTableProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
  initialRecipeId?: string;
}

export const ExtendedChordTable: React.FC<ExtendedChordTableProps> = ({
  rootKey,
  onRootKeyChange,
  initialRecipeId,
}) => {
  const [groupFilter, setGroupFilter] = useState<'all' | ExtensionGroup>('all');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(initialRecipeId ?? 'maj7');
  const [playStage, setPlayStage] = useState<'lower' | 'upper' | 'full' | null>(null);
  const visualizerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialRecipeId && EXTENDED_CHORD_RECIPES.some((r) => r.id === initialRecipeId)) {
      setSelectedRecipeId(initialRecipeId);
      setGroupFilter('all');
    }
  }, [initialRecipeId]);

  const handleGroupChange = (grp: 'all' | ExtensionGroup) => {
    setGroupFilter(grp);
    setPlayStage(null);
    if (grp !== 'all') {
      const firstInGroup = EXTENDED_CHORD_RECIPES.find((r) => r.extensionGroup === grp);
      if (firstInGroup) {
        setSelectedRecipeId(firstInGroup.id);
        const chord = resolveExtendedChord(rootKey, firstInGroup.id, 3);
        audioEngine.playChord(chord.midis, 1.4, 0.025);
      }
    }
  };

  const filteredRecipes = useMemo(() => {
    if (groupFilter === 'all') return EXTENDED_CHORD_RECIPES;
    return EXTENDED_CHORD_RECIPES.filter((r) => r.extensionGroup === groupFilter);
  }, [groupFilter]);

  const resolvedRows = useMemo(
    () => filteredRecipes.map((r) => resolveExtendedChord(rootKey, r.id, 3)),
    [filteredRecipes, rootKey],
  );

  const activeChord = useMemo(
    () => resolveExtendedChord(rootKey, selectedRecipeId, 3),
    [rootKey, selectedRecipeId],
  );

  const { highlights, keyBadges } = useMemo(() => {
    const h: Record<number, KeyRole> = {};
    const b: Record<number, string> = {};

    const showLower = playStage === null || playStage === 'lower' || playStage === 'full';
    const showUpper = playStage === null || playStage === 'upper' || playStage === 'full';

    const lowerSet = new Set(activeChord.lower.midis);
    const upperSet = new Set(activeChord.upper.midis);

    if (showLower) {
      activeChord.lower.midis.forEach((m) => {
        h[m] = 'lower';
      });
    }
    if (showUpper) {
      activeChord.upper.midis.forEach((m) => {
        h[m] = showLower && lowerSet.has(m) ? 'overlap' : 'upper';
      });
    }

    // Label each note with its scale/chord degree (1, 3, 5, 7, 9, #11, 13)
    activeChord.midis.forEach((m, idx) => {
      if (
        (showLower && lowerSet.has(m)) ||
        (showUpper && upperSet.has(m)) ||
        playStage === 'full' ||
        playStage === null
      ) {
        b[m] = activeChord.recipe.degrees[idx];
      }
    });

    return { highlights: h, keyBadges: b };
  }, [activeChord, playStage]);

  const preferFlats = rootKey.includes('b') || rootKey === 'F';

  const handleSelectRow = (recipeId: string, scrollToPiano = false) => {
    setSelectedRecipeId(recipeId);
    setPlayStage(null);
    const chord = resolveExtendedChord(rootKey, recipeId, 3);
    audioEngine.playChord(chord.midis, 1.5, 0.025);
    if (scrollToPiano) {
      visualizerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleLayeredDemo = () => {
    audioEngine.playLayeredChord(
      activeChord.lower.midis,
      activeChord.upper.midis,
      activeChord.midis,
      (stage) => setPlayStage(stage),
    );
  };

  return (
    <div className="space-y-5">
      {/* 12-Root Instant Transposition Bar */}
      <div className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#f2887b]/80 font-semibold">
              12-Key Instant Transposition
            </p>
            <h3 className="font-display text-lg font-extrabold text-[#f2887b]">
              選擇根音・全表即時轉調
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', '7', '9', '11', '13'] as const).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => handleGroupChange(grp)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  groupFilter === grp
                    ? 'bg-white text-black'
                    : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10'
                }`}
              >
                {grp === 'all' ? '全部 7/9/11/13' : EXTENSION_GROUP_LABELS[grp]}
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
                  const next = resolveExtendedChord(k, selectedRecipeId, 3);
                  audioEngine.playChord(next.midis, 1.2, 0.02);
                }}
                className={`py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-[#f2887b] text-black shadow-[0_0_20px_rgba(242,136,123,0.45)]'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {formatNoteDisplay(k)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Dual-Color Visualizer Card */}
      <div
        ref={visualizerRef}
        className="aura-card grain-overlay aura-coral rounded-3xl p-5 sm:p-6 space-y-5 scroll-mt-20"
      >
        {/* Quick chord switcher pills right above the piano */}
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-white/10">
          {resolvedRows.map((row) => {
            const active = row.recipe.id === selectedRecipeId;
            return (
              <button
                key={row.recipe.id}
                type="button"
                onClick={() => handleSelectRow(row.recipe.id, false)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-white text-black shadow-[0_0_16px_rgba(255,255,255,0.28)]'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {formatSymbolDisplay(row.fullSymbol)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 border border-white/15 text-[#f2887b]">
                {EXTENSION_GROUP_LABELS[activeChord.recipe.extensionGroup]}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/45 text-white/80">
                通式 {activeChord.recipe.formulaLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {formatSymbolDisplay(activeChord.fullSymbol)}
              </h2>
              <span className="text-base font-bold text-[#f2887b]">
                {activeChord.recipe.zhName}
              </span>
              <span className="text-xs text-white/55">{activeChord.recipe.enName}</span>
            </div>

            {/* Big Equation Visual Badge */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPlayStage('lower');
                  audioEngine.playChord(activeChord.lower.midis, 1.1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-sm font-extrabold border transition cursor-pointer ${
                  playStage === 'lower'
                    ? 'bg-[#9fa8ff] text-black border-white scale-105'
                    : 'bg-[#9fa8ff]/20 text-[#b8bfff] border-[#9fa8ff]/50 hover:bg-[#9fa8ff]/35'
                }`}
              >
                下層：{formatSymbolDisplay(activeChord.lower.symbol)}{' '}
                <span className="text-xs opacity-80 font-semibold">
                  ({activeChord.lower.notes.map(formatNoteDisplay).join('-')})
                </span>
              </button>

              <span className="text-white/60 font-extrabold text-lg">+</span>

              <button
                type="button"
                onClick={() => {
                  setPlayStage('upper');
                  audioEngine.playChord(activeChord.upper.midis, 1.1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-sm font-extrabold border transition cursor-pointer ${
                  playStage === 'upper'
                    ? 'bg-[#f2887b] text-black border-white scale-105'
                    : 'bg-[#f2887b]/20 text-[#ffb0a6] border-[#f2887b]/50 hover:bg-[#f2887b]/35'
                }`}
              >
                上層：{formatSymbolDisplay(activeChord.upper.symbol)}{' '}
                <span className="text-xs opacity-80 font-semibold">
                  ({activeChord.upper.notes.map(formatNoteDisplay).join('-')})
                </span>
              </button>

              <span className="text-white/60 font-extrabold text-lg">=</span>

              <span className="px-3.5 py-1.5 rounded-full text-sm font-extrabold bg-white/10 text-white border border-white/20">
                {activeChord.notes.map(formatNoteDisplay).join(' · ')}
              </span>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLayeredDemo}
              className="btn-pill-white px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              分層拆解試聽
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayStage('full');
                audioEngine.playChord(activeChord.midis, 1.6, 0.025);
              }}
              className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-black/55 border border-white/20 text-white hover:bg-white/15 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              完整合聲
            </button>
          </div>
        </div>

        {/* 3-Octave Dual-Color Piano */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-white/70">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#9fa8ff] inline-block" />
                下層基礎和弦 ({formatSymbolDisplay(activeChord.lower.symbol)})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#f2887b] inline-block" />
                上層疊加三和弦 ({formatSymbolDisplay(activeChord.upper.symbol)})
              </span>
              {activeChord.overlapMidis.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-gradient-to-r from-[#9fa8ff] via-[#48f0c8] to-[#f2887b] inline-block" />
                  上下共同音
                </span>
              )}
            </div>
            {playStage && (
              <button
                type="button"
                onClick={() => setPlayStage(null)}
                className="text-[#cbef6c] underline cursor-pointer"
              >
                顯示全部雙色
              </button>
            )}
          </div>

          <PianoKeyboard
            startMidi={48}
            endMidi={84}
            highlights={highlights}
            keyBadges={keyBadges}
            preferFlats={preferFlats}
          />
        </div>

        {/* Voicing & Memory Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {activeChord.recipe.altFormulaNote && (
            <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 text-white/80 leading-relaxed">
              <p className="font-bold text-[#48f0c8] mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 延伸速記法
              </p>
              {activeChord.recipe.altFormulaNote}
            </div>
          )}
          <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 text-white/80 leading-relaxed">
            <p className="font-bold text-[#cbef6c] mb-1">🎹 鋼琴實戰 Voicing 提示</p>
            {activeChord.recipe.voicingTip}
          </div>
        </div>
      </div>

      {/* Quick Reference Table */}
      <div className="aura-card grain-overlay rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
              {formatNoteDisplay(rootKey)} 根音・7 / 9 / 11 / 13 度和弦三和弦拆解總表
            </h3>
            <p className="text-xs text-white/55 mt-0.5">
              點擊任一列即可於上方鋼琴雙色拆解並試聽（共 {resolvedRows.length} 組）
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-black/45 text-[11px] uppercase tracking-wider text-white/55 border-b border-white/10">
                <th className="py-3 px-4">和弦符號</th>
                <th className="py-3 px-3">度數</th>
                <th className="py-3 px-3">三和弦拆解（速記公式）</th>
                <th className="py-3 px-3">音程級數</th>
                <th className="py-3 px-3">實際組成音</th>
                <th className="py-3 px-4 text-right">試聽</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {resolvedRows.map((row) => {
                const isSelected = row.recipe.id === selectedRecipeId;
                return (
                  <tr
                    key={row.recipe.id}
                    onClick={() => handleSelectRow(row.recipe.id, true)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-[#f2887b]/15'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-base text-white">
                        {formatSymbolDisplay(row.fullSymbol)}
                      </div>
                      <div className="text-xs text-white/50">{row.recipe.zhName}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/10 text-white/80">
                        {row.recipe.extensionGroup}度
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-[#9fa8ff]/20 text-[#b8bfff] border border-[#9fa8ff]/35">
                          {formatSymbolDisplay(row.lower.symbol)}
                        </span>
                        <span className="text-white/45 font-bold">+</span>
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/35">
                          {formatSymbolDisplay(row.upper.symbol)}
                        </span>
                        <span className="text-[11px] text-white/45 ml-1">
                          ({row.recipe.formulaLabel})
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-mono text-xs text-white/75">
                      {row.recipe.degrees.join(' - ')}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-semibold text-xs text-[#cbef6c]">
                      {row.notes.map(formatNoteDisplay).join(' · ')}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecipeId(row.recipe.id);
                          audioEngine.playLayeredChord(
                            row.lower.midis,
                            row.upper.midis,
                            row.midis,
                            (st) => setPlayStage(st),
                          );
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition cursor-pointer"
                        title="分層試聽下層、上層與合體和弦"
                      >
                        <Play className="w-3 h-3" />
                        分層播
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
