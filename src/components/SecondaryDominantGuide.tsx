import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Play, Sparkles, Zap } from 'lucide-react';
import {
  SECONDARY_DOMINANTS,
  SECONDARY_DOMINANT_PROGRESSIONS,
  TWELVE_KEYS,
  formatNoteDisplay,
  formatSymbolDisplay,
  resolveSecondaryDomProgression,
  resolveSecondaryDominant,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface SecondaryDominantGuideProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
}

export const SecondaryDominantGuide: React.FC<SecondaryDominantGuideProps> = ({
  rootKey,
  onRootKeyChange,
}) => {
  const [selectedId, setSelectedId] = useState<string>('V7-of-vi');
  const [resolveStage, setResolveStage] = useState<'dom' | 'target' | null>(null);
  const [selectedProgId, setSelectedProgId] = useState<string>(SECONDARY_DOMINANT_PROGRESSIONS[0].id);
  const [activeProgStep, setActiveProgStep] = useState<number | null>(null);

  const rows = useMemo(
    () => SECONDARY_DOMINANTS.map((s) => resolveSecondaryDominant(rootKey, s.id, 3)),
    [rootKey],
  );

  const active = useMemo(
    () => resolveSecondaryDominant(rootKey, selectedId, 3),
    [rootKey, selectedId],
  );

  const activeProg = useMemo(
    () => resolveSecondaryDomProgression(rootKey, selectedProgId, 3),
    [rootKey, selectedProgId],
  );

  const pianoHighlights = useMemo(() => {
    const map: Record<number, KeyRole> = {};

    if (activeProgStep !== null && activeProg.chords[activeProgStep]) {
      const step = activeProg.chords[activeProgStep];
      step.midis.forEach((m, i) => {
        map[m] =
          step.roleTag === 'secDom'
            ? i === 0
              ? 'root'
              : 'upper'
            : step.roleTag === 'borrowed'
              ? 'characteristic'
              : i === 0
                ? 'root'
                : 'lower';
      });
      return map;
    }

    if (resolveStage === 'target') {
      active.targetMidis.forEach((m, i) => {
        map[m] = i === 0 ? 'correct' : 'lower';
      });
      return map;
    }

    const chromSet = new Set(active.chromaticMidis);
    active.domMidis.forEach((m, i) => {
      if (chromSet.has(m)) {
        map[m] = 'upper'; // Coral highlights the temporary chromatic leading/pull tone!
      } else {
        map[m] = i === 0 ? 'root' : 'lower';
      }
    });
    return map;
  }, [active, resolveStage, activeProg, activeProgStep]);

  const preferFlats = rootKey.includes('b') || rootKey === 'F' || selectedId === 'V7-of-IV';

  const handlePlayResolution = (id = selectedId) => {
    setActiveProgStep(null);
    setSelectedId(id);
    const resolved = resolveSecondaryDominant(rootKey, id, 3);
    audioEngine.playProgression(
      [resolved.domMidis, resolved.targetMidis],
      1050,
      (idx) => setResolveStage(idx === 0 ? 'dom' : 'target'),
      () => setResolveStage(null),
    );
  };

  const handlePlayProgression = (progId = selectedProgId) => {
    setResolveStage(null);
    setSelectedProgId(progId);
    const resolved = resolveSecondaryDomProgression(rootKey, progId, 3);
    audioEngine.playProgression(
      resolved.chords.map((c) => c.midis),
      1000,
      (idx) => setActiveProgStep(idx),
      () => setActiveProgStep(null),
    );
  };

  return (
    <div className="space-y-6">
      {/* Chapter Intro */}
      <section className="aura-card grain-overlay aura-coral-top rounded-[30px] p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-xs font-extrabold text-[#f2887b]">
            <BookOpen className="w-3.5 h-3.5" />
            STEP 06・Secondary Dominants
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            什麼是副屬和弦（V7 / X）？
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-3xl">
            在大調裡，原本只有主和弦 <strong className="text-[#cbef6c]">I</strong> 擁有最強引力的屬七和弦（V7 → I）。
            <strong className="text-[#f2887b]">副屬和弦</strong>就是把調內其他穩定和弦（ii、iii、IV、V、vi）暫時當成一秒鐘的主角，
            <strong className="text-white">各自幫它們配一顆專屬的屬七和弦 V7</strong>，造出「臨時導音」強力推往下一個和弦！
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1">
            <p className="font-extrabold text-[#cbef6c]">⚡ 推算口訣（1 秒算出來）</p>
            <p className="text-white/75 leading-relaxed">
              想推向哪個目標和弦，就從目標和弦<strong>往上數純五度</strong>彈一個<strong>大屬七和弦</strong>！例：想強力衝進 Am → A 往上五度是 <strong>E7</strong>。
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1">
            <p className="font-extrabold text-[#a1a8ff]">🚫 為什麼只有 5 個？</p>
            <p className="text-white/75 leading-relaxed">
              調內 7 級裡：I 本身就是主屬 V7，而 <strong>vii°（減三和弦）</strong>自己不穩定、不能當解決目標，所以只有 ii、iii、IV、V、vi 這 5 級有副屬和弦！
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1">
            <p className="font-extrabold text-[#f2887b]">🔀 跟調式互換的差別</p>
            <p className="text-white/75 leading-relaxed">
              <strong>副屬和弦</strong>負責製造「向前助跑的強大引力」；<strong>調式互換</strong>負責套上「催淚／史詩情緒濾鏡」，兩者合體就是經典神曲！
            </p>
          </div>
        </div>
      </section>

      {/* 12-Key Selector */}
      <section className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <p className="text-xs uppercase tracking-widest text-[#f2887b]/80 font-semibold mb-1">
          12-Key Secondary Dominants
        </p>
        <h3 className="font-display text-lg font-extrabold text-[#f2887b] mb-3">
          選擇主音大調・5 大副屬和弦即時轉調
        </h3>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TWELVE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                onRootKeyChange(k);
                setActiveProgStep(null);
                setResolveStage(null);
                const next = resolveSecondaryDominant(k, selectedId, 3);
                audioEngine.playProgression([next.domMidis, next.targetMidis], 950);
              }}
              className={`py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                rootKey === k
                  ? 'bg-[#f2887b] text-black shadow-[0_0_20px_rgba(242,136,123,0.45)]'
                  : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
              }`}
            >
              {formatNoteDisplay(k)}
            </button>
          ))}
        </div>
      </section>

      {/* Active Secondary Dominant Visualizer + Piano */}
      <section className="aura-card grain-overlay aura-coral rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-white/10">
          {rows.map((r) => {
            const isSel = r.spec.id === selectedId && activeProgStep === null;
            return (
              <button
                key={r.spec.id}
                type="button"
                onClick={() => handlePlayResolution(r.spec.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  isSel
                    ? 'bg-white text-black'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
                }`}
              >
                {r.spec.roman}（{formatSymbolDisplay(r.domSymbol)} → {formatSymbolDisplay(r.targetSymbol)}）
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 border border-white/15 text-[#f2887b]">
                {active.spec.roman}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/45 text-white/80">
                原本順階位置：{active.spec.originalDiatonicRoman}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveProgStep(null);
                  setResolveStage('dom');
                  audioEngine.playChord(active.domMidis, 1.3);
                }}
                className={`px-4 py-1.5 rounded-2xl font-display text-2xl sm:text-3xl font-extrabold border transition cursor-pointer ${
                  resolveStage === 'dom'
                    ? 'bg-[#f2887b] text-black border-white'
                    : 'bg-black/55 text-white border-[#f2887b]/50 hover:bg-[#f2887b]/25'
                }`}
              >
                {formatSymbolDisplay(active.domSymbol)}
              </button>
              <ArrowRight className="w-5 h-5 text-[#cbef6c]" />
              <button
                type="button"
                onClick={() => {
                  setActiveProgStep(null);
                  setResolveStage('target');
                  audioEngine.playChord(active.targetMidis, 1.3);
                }}
                className={`px-4 py-1.5 rounded-2xl font-display text-2xl sm:text-3xl font-extrabold border transition cursor-pointer ${
                  resolveStage === 'target'
                    ? 'bg-[#48f0c8] text-black border-white'
                    : 'bg-black/55 text-[#48f0c8] border-[#48f0c8]/40 hover:bg-[#48f0c8]/20'
                }`}
              >
                {formatSymbolDisplay(active.targetSymbol)}
              </button>
              <span className="text-xs font-bold text-white/65">
                （解決至 {active.spec.targetZh}）
              </span>
            </div>

            <p className="text-xs sm:text-sm text-white/85">
              <span className="font-extrabold text-[#cbef6c]">
                調外引力音：{active.chromaticNotes.map(formatNoteDisplay).join(' · ')}
              </span>
              <span className="text-white/65 ml-1.5">— {active.spec.chromaticPullNote}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => handlePlayResolution()}
            className="btn-pill-white px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            試聽推進解決（{formatSymbolDisplay(active.domSymbol)} → {formatSymbolDisplay(active.targetSymbol)}）
          </button>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2 text-xs text-white/75">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#f2887b] inline-block" />
              調外臨時導音／引力音 ({active.chromaticNotes.map(formatNoteDisplay).join(', ')})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#cbef6c] inline-block" />
              副屬和弦根音
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#9fa8ff] inline-block" />
              原調調內音
            </span>
          </div>
          <PianoKeyboard
            startMidi={48}
            endMidi={84}
            highlights={pianoHighlights}
            preferFlats={preferFlats}
            compact
          />
        </div>

        <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 text-xs text-white/80 leading-relaxed">
          <p className="font-bold text-[#cbef6c] mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> 實戰應用心法
          </p>
          {active.spec.usageTip}
        </div>
      </section>

      {/* 5 Secondary Dominants Reference Table */}
      <section className="aura-card grain-overlay rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
            {formatNoteDisplay(rootKey)} 大調・5 大副屬和弦總表
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-black/45 text-[11px] uppercase tracking-wider text-white/55 border-b border-white/10">
                <th className="py-3 px-4">記號</th>
                <th className="py-3 px-3">副屬 → 解決目標</th>
                <th className="py-3 px-3">副屬組成音</th>
                <th className="py-3 px-3">調外引力音</th>
                <th className="py-3 px-3">聽感效果</th>
                <th className="py-3 px-4 text-right">試聽</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((row) => {
                const isSel = row.spec.id === selectedId;
                return (
                  <tr
                    key={row.spec.id}
                    onClick={() => handlePlayResolution(row.spec.id)}
                    className={`cursor-pointer transition ${
                      isSel ? 'bg-[#f2887b]/15' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono font-extrabold text-[#f2887b]">
                      {row.spec.roman}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-extrabold text-white">
                      {formatSymbolDisplay(row.domSymbol)}{' '}
                      <span className="text-white/45 mx-1">→</span>
                      <span className="text-[#48f0c8]">{formatSymbolDisplay(row.targetSymbol)}</span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap text-xs text-white/80 font-semibold">
                      {row.domNotes.map(formatNoteDisplay).join(' - ')}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/40">
                        {row.chromaticNotes.map(formatNoteDisplay).join(', ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-white/75 min-w-[160px]">
                      {row.spec.vibe}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayResolution(row.spec.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        聽解決
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4 Classic Progressions */}
      <section className="aura-card grain-overlay aura-emerald rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#cbef6c]/80 font-bold">
            Secondary Dominants In Action
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            4 套必聽副屬和弦實戰進行（{formatNoteDisplay(rootKey)} 大調）
          </h3>
        </div>

        <div className="space-y-3">
          {SECONDARY_DOMINANT_PROGRESSIONS.map((prog) => {
            const resolved = resolveSecondaryDomProgression(rootKey, prog.id, 3);
            const isCurr = prog.id === selectedProgId;
            return (
              <div
                key={prog.id}
                className={`rounded-2xl p-4 border transition ${
                  isCurr
                    ? 'bg-black/65 border-[#cbef6c]/45'
                    : 'bg-black/45 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <h4 className="font-display text-sm sm:text-base font-extrabold text-white">
                      {prog.zhName}
                    </h4>
                    <p className="text-xs text-[#cbef6c] font-semibold mt-0.5">
                      {prog.highlightNote}
                    </p>
                    <p className="text-xs text-white/60 mt-0.5">{prog.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlayProgression(prog.id)}
                    className="btn-pill-white px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    連續試聽
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {resolved.chords.map((ch, idx) => {
                    const isPlaying = isCurr && activeProgStep === idx;
                    const isSec = ch.roleTag === 'secDom';
                    const isBor = ch.roleTag === 'borrowed';
                    return (
                      <button
                        key={`${prog.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          setSelectedProgId(prog.id);
                          setActiveProgStep(idx);
                          audioEngine.playChord(ch.midis, 1.3);
                        }}
                        className={`rounded-xl px-3 py-2.5 border text-left transition cursor-pointer ${
                          isPlaying
                            ? 'bg-white text-black border-white scale-[1.02]'
                            : isSec
                              ? 'bg-[#f2887b]/18 border-[#f2887b]/55 text-white hover:bg-[#f2887b]/30'
                              : isBor
                                ? 'bg-[#a1a8ff]/18 border-[#a1a8ff]/55 text-white hover:bg-[#a1a8ff]/30'
                                : 'bg-black/55 border-white/10 text-white/85 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[11px] font-mono font-bold ${
                              isPlaying
                                ? 'text-black/70'
                                : isSec
                                  ? 'text-[#ffb0a6]'
                                  : isBor
                                    ? 'text-[#c3c8ff]'
                                    : 'text-white/50'
                            }`}
                          >
                            {ch.roman}
                          </span>
                          {ch.badgeText && (
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                                isPlaying
                                  ? 'bg-black text-white'
                                  : isSec
                                    ? 'bg-[#f2887b] text-black'
                                    : 'bg-[#a1a8ff] text-black'
                              }`}
                            >
                              {ch.badgeText}
                            </span>
                          )}
                        </div>
                        <p className="font-display text-lg font-extrabold mt-1">
                          {formatSymbolDisplay(ch.symbol)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
