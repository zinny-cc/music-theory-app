import React, { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Play, Sparkles, Volume2 } from 'lucide-react';
import {
  BORROWED_CHORDS,
  MODAL_INTERCHANGE_PROGRESSIONS,
  MODAL_INTERCHANGE_RULES,
  TWELVE_KEYS,
  formatNoteDisplay,
  formatSymbolDisplay,
  resolveBorrowedChord,
  resolveModalProgression,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface ModalInterchangeGuideProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
}

export const ModalInterchangeGuide: React.FC<ModalInterchangeGuideProps> = ({
  rootKey,
  onRootKeyChange,
}) => {
  const [selectedBorrowedId, setSelectedBorrowedId] = useState<string>('iv');
  const [useSeventh, setUseSeventh] = useState<boolean>(false);
  const [selectedProgId, setSelectedProgId] = useState<string>(MODAL_INTERCHANGE_PROGRESSIONS[0].id);
  const [activeProgStep, setActiveProgStep] = useState<number | null>(null);

  const borrowedRows = useMemo(
    () => BORROWED_CHORDS.map((b) => resolveBorrowedChord(rootKey, b.id, useSeventh, 4)),
    [rootKey, useSeventh],
  );

  const activeBorrowed = useMemo(
    () => resolveBorrowedChord(rootKey, selectedBorrowedId, useSeventh, 4),
    [rootKey, selectedBorrowedId, useSeventh],
  );

  const activeProg = useMemo(
    () => resolveModalProgression(rootKey, selectedProgId, 3),
    [rootKey, selectedProgId],
  );

  // Highlight either the currently playing progression step OR the selected borrowed chord
  const pianoHighlights = useMemo(() => {
    const map: Record<number, KeyRole> = {};
    if (activeProgStep !== null && activeProg.chords[activeProgStep]) {
      const step = activeProg.chords[activeProgStep];
      step.midis.forEach((m, idx) => {
        map[m] = step.isBorrowed ? (idx === 0 ? 'root' : 'upper') : idx === 0 ? 'root' : 'lower';
      });
      return map;
    }

    const midis = useSeventh ? activeBorrowed.seventhMidis : activeBorrowed.triadMidis;
    const colorSet = new Set(activeBorrowed.borrowedColorMidis);
    midis.forEach((m, idx) => {
      if (colorSet.has(m)) {
        map[m] = 'upper'; // Coral highlights the borrowed non-diatonic color tone!
      } else {
        map[m] = idx === 0 ? 'root' : 'lower';
      }
    });
    return map;
  }, [activeBorrowed, useSeventh, activeProg, activeProgStep]);

  const preferFlats = true;

  const handlePlayBorrowed = (id: string) => {
    setActiveProgStep(null);
    setSelectedBorrowedId(id);
    const resolved = resolveBorrowedChord(rootKey, id, useSeventh, 4);
    audioEngine.playChord(useSeventh ? resolved.seventhMidis : resolved.triadMidis, 1.4);
  };

  const handlePlayProgression = (progId = selectedProgId) => {
    setSelectedProgId(progId);
    const resolved = resolveModalProgression(rootKey, progId, 3);
    audioEngine.playProgression(
      resolved.chords.map((c) => c.midis),
      1050,
      (idx) => setActiveProgStep(idx),
      () => setActiveProgStep(null),
    );
  };

  const activeSymbol = useSeventh ? activeBorrowed.seventhSymbol : activeBorrowed.triadSymbol;
  const activeNotes = useSeventh ? activeBorrowed.seventhNotes : activeBorrowed.triadNotes;
  const activeRoman = useSeventh ? activeBorrowed.spec.romanSeventh : activeBorrowed.spec.roman;

  return (
    <div className="space-y-6">
      {/* Chapter Intro + Parallel vs Relative Concept */}
      <section className="aura-card grain-overlay aura-lavender rounded-[30px] p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-xs font-extrabold text-[#a1a8ff]">
            <BookOpen className="w-3.5 h-3.5" />
            STEP 08・Modal Interchange 調式互換
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            什麼是調式互換（借用和弦）？
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-3xl">
            在<strong className="text-[#cbef6c]">主音不變（沒有轉調）</strong>的前提下，向
            <strong className="text-[#f2887b]">同主音的其他調式（Parallel Modes）</strong>
            「借幾個和弦」進來用。因為調性中心沒變、聽眾不會迷路，卻能瞬間為大調染上催淚、史詩或夢幻的電影畫面感！
          </p>
        </div>

        {/* Parallel vs Relative comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-[#48f0c8]/35 p-4 space-y-1">
            <p className="font-extrabold text-[#48f0c8]">✓ 正確：同主音調式（Parallel）</p>
            <p className="text-white/80 leading-relaxed">
              <strong>{formatNoteDisplay(rootKey)} 大調</strong> ↔{' '}
              <strong>{formatNoteDisplay(rootKey)} 自然小調 / Dorian / Lydian / Phrygian</strong>
              <br />
              主音相同，但音階帶有新的升降記號（如 ♭6、♭7、♭3、♯4），能借出真正有色彩張力的和弦！
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-rose-400/30 p-4 space-y-1">
            <p className="font-extrabold text-rose-300">✕ 常見誤區：關係大小調（Relative）</p>
            <p className="text-white/70 leading-relaxed">
              例如 C 大調與 A 自然小調共用完全一樣的 7 個白鍵，彼此順階和弦本來就一模一樣，不算調式互換。
            </p>
          </div>
        </div>

        {/* 5 Golden Rules */}
        <div>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-[#cbef6c] mb-3">
            5 條實戰黃金規則
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {MODAL_INTERCHANGE_RULES.map((rule) => (
              <div
                key={rule.num}
                className="rounded-2xl bg-black/50 border border-white/10 p-3.5 space-y-1.5"
              >
                <span className="font-display text-xs font-extrabold text-[#a1a8ff]">
                  RULE {rule.num}
                </span>
                <p className="text-xs font-extrabold text-white leading-snug">{rule.title}</p>
                <p className="text-[11px] text-white/65 leading-relaxed">{rule.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12-Key Instant Transposition Bar */}
      <section className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#f2887b]/80 font-semibold">
              12-Key Borrowed Chords Explorer
            </p>
            <h3 className="font-display text-lg font-extrabold text-[#f2887b]">
              選擇主音大調・借用和弦與進行即時轉調
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setUseSeventh((v) => !v)}
            className="px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-white hover:bg-white hover:text-black transition cursor-pointer"
          >
            {useSeventh ? '目前：七和弦版（切換三和弦）' : '目前：三和弦版（切換七和弦）'}
          </button>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TWELVE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                onRootKeyChange(k);
                setActiveProgStep(null);
                const next = resolveBorrowedChord(k, selectedBorrowedId, useSeventh, 4);
                audioEngine.playChord(useSeventh ? next.seventhMidis : next.triadMidis, 1.2);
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

      {/* Active Borrowed Chord + Interactive Piano */}
      <section className="aura-card grain-overlay aura-coral rounded-3xl p-5 sm:p-6 space-y-5">
        {/* Quick switcher pills */}
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-white/10">
          {borrowedRows.map((row) => {
            const isSel = row.spec.id === selectedBorrowedId && activeProgStep === null;
            const sym = useSeventh ? row.seventhSymbol : row.triadSymbol;
            const rom = useSeventh ? row.spec.romanSeventh : row.spec.roman;
            return (
              <button
                key={row.spec.id}
                type="button"
                onClick={() => handlePlayBorrowed(row.spec.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  isSel
                    ? 'bg-white text-black'
                    : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
                }`}
              >
                {rom} ({formatSymbolDisplay(sym)})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 border border-white/15 text-[#f2887b]">
                借自：{formatNoteDisplay(rootKey)} {activeBorrowed.spec.sourceModeZh} (
                {activeBorrowed.spec.sourceModeEn})
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/45 text-[#cbef6c]">
                {activeBorrowed.spec.functionRole}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {formatSymbolDisplay(activeSymbol)}
              </h2>
              <span className="text-base font-mono font-extrabold text-[#f2887b]">
                {activeRoman}
              </span>
              <span className="text-xs font-semibold text-white/70">
                組成音：{activeNotes.map(formatNoteDisplay).join(' - ')}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-white/80">
              <span className="font-bold text-[#cbef6c]">
                核心借用色彩音：{activeBorrowed.spec.colorDegrees}
              </span>
              <span className="mx-2 text-white/35">|</span>
              <span>情緒畫面：{activeBorrowed.spec.vibe}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => handlePlayBorrowed(activeBorrowed.spec.id)}
            className="btn-pill-white px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            試聽借用和弦
          </button>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2 text-xs text-white/75">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#f2887b] inline-block" />
              非原大調的「借用色彩音」（靈魂來源！）
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#9fa8ff] inline-block" />
              與原大調共享的調內音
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 text-white/80 leading-relaxed">
            <p className="font-bold text-[#cbef6c] mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 實戰用法與聲部心法
            </p>
            {activeBorrowed.spec.usageTip}
          </div>
          {activeBorrowed.avoidNoteName && (
            <div className="rounded-2xl bg-black/55 border border-amber-400/25 p-3.5 text-white/80 leading-relaxed">
              <p className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> 旋律衝突避開提醒
              </p>
              使用 {formatSymbolDisplay(activeSymbol)} 時，該小節旋律建議避開{' '}
              <strong className="text-amber-200">
                {formatNoteDisplay(activeBorrowed.avoidNoteName)}
              </strong>
              （{activeBorrowed.spec.avoidNoteLabel}），以免和借用音撞出刺耳半音！
            </div>
          )}
        </div>
      </section>

      {/* 7 Essential Borrowed Chords Table */}
      <section className="aura-card grain-overlay rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
            {formatNoteDisplay(rootKey)} 大調・7 大必學借用和弦總表
          </h3>
          <p className="text-xs text-white/55 mt-0.5">
            點擊任一列即可在上方鋼琴高亮查看「偷換了哪顆色彩音」並即時試聽
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-black/45 text-[11px] uppercase tracking-wider text-white/55 border-b border-white/10">
                <th className="py-3 px-4">借用和弦</th>
                <th className="py-3 px-3">借自調式</th>
                <th className="py-3 px-3">色彩音</th>
                <th className="py-3 px-3">組成音</th>
                <th className="py-3 px-3">情緒與畫面感</th>
                <th className="py-3 px-4 text-right">試聽</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {borrowedRows.map((row) => {
                const isSel = row.spec.id === selectedBorrowedId;
                const sym = useSeventh ? row.seventhSymbol : row.triadSymbol;
                const rom = useSeventh ? row.spec.romanSeventh : row.spec.roman;
                const notes = useSeventh ? row.seventhNotes : row.triadNotes;
                return (
                  <tr
                    key={row.spec.id}
                    onClick={() => handlePlayBorrowed(row.spec.id)}
                    className={`cursor-pointer transition ${
                      isSel ? 'bg-[#f2887b]/15' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-base text-white">
                        {formatSymbolDisplay(sym)}{' '}
                        <span className="text-xs font-mono text-[#f2887b] ml-1">{rom}</span>
                      </div>
                      <div className="text-[11px] text-white/50">{row.spec.functionRole}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap text-xs text-[#a1a8ff] font-semibold">
                      {row.spec.sourceModeZh}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/40">
                        {row.spec.colorDegrees}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-semibold text-xs text-[#cbef6c]">
                      {notes.map(formatNoteDisplay).join(' - ')}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-white/75 min-w-[180px]">
                      {row.spec.vibe}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayBorrowed(row.spec.id);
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
      </section>

      {/* 5 Classic Modal Interchange Progressions — Live Audio Practice */}
      <section className="aura-card grain-overlay aura-emerald rounded-3xl p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#cbef6c]/80 font-bold">
            Hear It In Context
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            5 套必聽調式互換進行實戰（{formatNoteDisplay(rootKey)} 大調）
          </h3>
          <p className="text-xs text-white/65 mt-1">
            珊瑚紅標記的就是「借來的和弦」——直接按下播放感受借用前後的情緒反差！
          </p>
        </div>

        <div className="space-y-3">
          {MODAL_INTERCHANGE_PROGRESSIONS.map((prog) => {
            const resolved = resolveModalProgression(rootKey, prog.id, 3);
            const isCurrentProg = prog.id === selectedProgId;
            return (
              <div
                key={prog.id}
                className={`rounded-2xl p-4 border transition ${
                  isCurrentProg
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
                      {prog.voiceLeadingNote}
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

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {resolved.chords.map((ch, idx) => {
                    const isPlayingNow = isCurrentProg && activeProgStep === idx;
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
                          isPlayingNow
                            ? 'bg-white text-black border-white scale-[1.02]'
                            : ch.isBorrowed
                              ? 'bg-[#f2887b]/18 border-[#f2887b]/55 text-white hover:bg-[#f2887b]/30'
                              : 'bg-black/55 border-white/10 text-white/85 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[11px] font-mono font-bold ${
                              isPlayingNow
                                ? 'text-black/70'
                                : ch.isBorrowed
                                  ? 'text-[#ffb0a6]'
                                  : 'text-white/50'
                            }`}
                          >
                            {ch.roman}
                          </span>
                          {ch.isBorrowed && (
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                                isPlayingNow
                                  ? 'bg-black text-[#f2887b]'
                                  : 'bg-[#f2887b] text-black'
                              }`}
                            >
                              {ch.sourceLabel ?? '借用'}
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
