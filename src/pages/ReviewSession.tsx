import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ALL_CARDS,
  getTopicMeta,
  type QuizCard,
  type TopicId,
} from '../srs/deck';
import {
  formatNextIntervalPreview,
  type ReviewRating,
} from '../srs/sm2';
import {
  getCardState,
  getDueCards,
  getMistakeCardIds,
  type UserProgressStore,
} from '../srs/storage';
import { formatNoteDisplay, midiToNoteLabel, mod12 } from '../theory/notes';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from '../components/PianoKeyboard';

interface ReviewSessionProps {
  store: UserProgressStore;
  topic?: TopicId;
  mistakesOnly?: boolean;
  onRecordReview: (cardId: string, rating: ReviewRating) => void;
  onExit: () => void;
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ReviewSession: React.FC<ReviewSessionProps> = ({
  store,
  topic,
  mistakesOnly = false,
  onRecordReview,
  onExit,
}) => {
  const [sessionSeed, setSessionSeed] = useState(1);

  const queue: QuizCard[] = useMemo(() => {
    let ids: string[];
    if (mistakesOnly) {
      ids = getMistakeCardIds(store);
    } else {
      ids = getDueCards(store, topic);
      if (ids.length === 0) {
        // All caught up -> allow practicing all cards in the topic / deck!
        ids = (topic ? ALL_CARDS.filter((c) => c.topic === topic) : ALL_CARDS).map((c) => c.id);
      }
    }
    // Cap each focused session at 12 cards for crisp, motivating rounds
    const sliced = ids.slice(0, 12);
    const cardMap = new Map(ALL_CARDS.map((c) => [c.id, c]));
    return sliced.map((id) => cardMap.get(id)).filter((c): c is QuizCard => Boolean(c));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, mistakesOnly, sessionSeed]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedMidis, setSelectedMidis] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const currentCard = queue[currentIndex];
  const isFinished = queue.length === 0 || currentIndex >= queue.length;

  const shuffledOptions = useMemo(() => {
    if (!currentCard?.options) return [];
    return deterministicShuffle(currentCard.options, `${currentCard.id}-${sessionSeed}`);
  }, [currentCard, sessionSeed]);

  // Reset per-card local state on card switch
  useEffect(() => {
    setSelectedOption(null);
    setSelectedMidis([]);
    setRevealed(false);
    setIsCorrect(null);
    audioEngine.stopAllScheduled();
  }, [currentIndex, sessionSeed]);

  const playCardAudio = (card: QuizCard, forAnswer: boolean) => {
    if (!forAnswer && card.previewMidis && card.previewMidis.length > 0) {
      if (card.playbackMode === 'arpeggio') {
        audioEngine.playArpeggio(card.previewMidis, 280, 0.7);
      } else {
        audioEngine.playChord(card.previewMidis, 1.3);
      }
      return;
    }

    if (card.playbackMode === 'progression' && card.progressionChords) {
      audioEngine.playProgression(card.progressionChords, 900);
    } else if (card.playbackMode === 'layered' && card.lowerMidis && card.upperMidis) {
      audioEngine.playLayeredChord(card.lowerMidis, card.upperMidis, card.answerMidis);
    } else if (card.playbackMode === 'arpeggio') {
      audioEngine.playArpeggio(card.answerMidis, 200, 0.6);
    } else {
      audioEngine.playChord(card.answerMidis, 1.5);
    }
  };

  const handleSelectOption = (option: string) => {
    if (revealed || !currentCard) return;
    setSelectedOption(option);
    const ok = option === currentCard.correctOption;
    setIsCorrect(ok);
    setRevealed(true);
    if (ok) setCorrectCount((c) => c + 1);
    playCardAudio(currentCard, true);
  };

  const handleTogglePianoKey = (midi: number) => {
    if (revealed) return;
    setSelectedMidis((prev) =>
      prev.includes(midi) ? prev.filter((m) => m !== midi) : [...prev, midi].sort((a, b) => a - b),
    );
  };

  const handleSubmitPiano = () => {
    if (!currentCard?.targetMidis || revealed) return;
    const expectedPcs = new Set(currentCard.targetMidis.map((m) => mod12(m)));
    const userPcs = new Set(selectedMidis.map((m) => mod12(m)));

    let ok =
      expectedPcs.size === userPcs.size &&
      [...expectedPcs].every((pc) => userPcs.has(pc));

    if (ok && currentCard.requireExactBass) {
      const sortedTarget = [...currentCard.targetMidis].sort((a, b) => a - b);
      const sortedUser = [...selectedMidis].sort((a, b) => a - b);
      if (sortedUser.length === 0 || mod12(sortedUser[0]) !== mod12(sortedTarget[0])) {
        ok = false;
      }
    }

    setIsCorrect(ok);
    setRevealed(true);
    if (ok) setCorrectCount((c) => c + 1);
    playCardAudio(currentCard, true);
  };

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return;
    onRecordReview(currentCard.id, rating);
    setCompletedCount((c) => c + 1);
    setCurrentIndex((i) => i + 1);
  };

  // Compute piano highlights for both preview & revealed states
  const pianoHighlights = useMemo(() => {
    const map: Record<number, KeyRole> = {};
    if (!currentCard) return map;

    if (!revealed) {
      if (currentCard.showPreviewOnPiano && currentCard.previewMidis) {
        currentCard.previewMidis.forEach((m, i) => {
          map[m] = i === 0 ? 'root' : 'scale';
        });
      }
      return map;
    }

    // Revealed state!
    if (currentCard.lowerMidis && currentCard.upperMidis) {
      const lowerSet = new Set(currentCard.lowerMidis);
      currentCard.lowerMidis.forEach((m) => {
        map[m] = 'lower';
      });
      currentCard.upperMidis.forEach((m) => {
        map[m] = lowerSet.has(m) ? 'overlap' : 'upper';
      });
    } else {
      currentCard.answerMidis.forEach((m, idx) => {
        map[m] = idx === 0 ? 'root' : 'correct';
      });
    }

    return map;
  }, [currentCard, revealed]);

  // Finished Session Screen ("Session Wrapped!")
  if (isFinished) {
    const accuracy = completedCount > 0 ? Math.round((correctCount / completedCount) * 100) : 100;
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="aura-card grain-overlay aura-lime-ring rounded-[32px] p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-full thermal-ring p-[2.5px] mx-auto">
            <div className="w-full h-full rounded-full bg-[#111114] flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-[#cbef6c]" />
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-[#cbef6c] font-bold">
              Session Wrapped
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              本輪複習完成！
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
            <div className="rounded-2xl bg-black/55 border border-white/10 p-4">
              <p className="text-xs text-white/55">完成卡片</p>
              <p className="font-display text-2xl font-extrabold text-[#cbef6c] mt-1">
                {completedCount}
              </p>
            </div>
            <div className="rounded-2xl bg-black/55 border border-white/10 p-4">
              <p className="text-xs text-white/55">本次正確率</p>
              <p className="font-display text-2xl font-extrabold text-[#a1a8ff] mt-1">
                {accuracy}%
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-white/70">
            SM-2 演算法已根據你的記憶強度自動排程下次複習日期。
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setCurrentIndex(0);
                setCompletedCount(0);
                setCorrectCount(0);
                setSessionSeed((s) => s + 1);
              }}
              className="btn-pill-white px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              再練一輪
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-6 py-3 rounded-full text-sm font-bold bg-black/55 border border-white/20 text-white hover:bg-white/10 transition cursor-pointer"
            >
              返回首頁
            </button>
          </div>
        </div>
      </div>
    );
  }

  const topicMeta = getTopicMeta(currentCard.topic);
  const cardState = getCardState(store, currentCard.id);
  const progressPct = Math.round(((currentIndex + (revealed ? 1 : 0)) / queue.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      {/* Top Progress Strip */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            className="px-3 py-1 rounded-full text-xs font-extrabold bg-white/8 border border-white/15"
            style={{ color: topicMeta.accentHex }}
          >
            {mistakesOnly ? '錯題特訓' : topicMeta.zhTitle}
          </span>
          <span className="text-xs font-bold text-white/55">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>

        <div className="flex-1 max-w-xs h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: topicMeta.accentHex }}
          />
        </div>
      </div>

      {/* Main Story Quiz Card */}
      <div className={`aura-card grain-overlay ${topicMeta.auraClass} rounded-[30px] p-5 sm:p-7 space-y-5`}>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black/55 text-white/80 border border-white/10">
              {currentCard.badge}
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
              {currentCard.prompt}
            </h2>
            {currentCard.subPrompt && (
              <p className="text-xs sm:text-sm text-white/70">{currentCard.subPrompt}</p>
            )}
          </div>

          {/* Audio Play Button */}
          {(currentCard.previewMidis || revealed) && (
            <button
              type="button"
              onClick={() => playCardAudio(currentCard, revealed)}
              className="btn-circle-glass w-11 h-11 shrink-0 flex items-center justify-center text-white cursor-pointer"
              title="播放音效"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Interactive Piano: shown for piano-input cards, preview cards, or once revealed */}
        {(currentCard.interaction === 'piano' || currentCard.showPreviewOnPiano || revealed) && (
          <div className="space-y-2">
            {revealed && currentCard.lowerMidis && currentCard.upperMidis && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/80">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9fa8ff] inline-block" />
                  下層和弦
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f2887b] inline-block" />
                  上層三和弦
                </span>
                <button
                  type="button"
                  onClick={() => playCardAudio(currentCard, true)}
                  className="ml-auto inline-flex items-center gap-1 text-[#cbef6c] font-bold hover:underline cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  重播分層音效
                </button>
              </div>
            )}

            <PianoKeyboard
              startMidi={48}
              endMidi={84}
              highlights={pianoHighlights}
              selectedMidis={currentCard.interaction === 'piano' && !revealed ? selectedMidis : []}
              onKeyClick={currentCard.interaction === 'piano' ? handleTogglePianoKey : undefined}
              compact
            />

            {/* Piano Input Controls */}
            {currentCard.interaction === 'piano' && !revealed && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs text-white/75">
                  已按音符：{' '}
                  {selectedMidis.length === 0 ? (
                    <span className="text-white/40">請點擊上方琴鍵選音</span>
                  ) : (
                    <span className="font-extrabold text-[#cbef6c]">
                      {selectedMidis.map((m) => formatNoteDisplay(midiToNoteLabel(m).replace(/\d+$/, ''))).join(' · ')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMidis([])}
                    className="px-3.5 py-2 rounded-full text-xs font-bold bg-black/55 border border-white/15 text-white/80 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    清除
                  </button>
                  <button
                    type="button"
                    disabled={selectedMidis.length === 0}
                    onClick={handleSubmitPiano}
                    className="btn-pill-white px-5 py-2 text-xs sm:text-sm disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    確認作答
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Multiple Choice Grid */}
        {currentCard.interaction === 'choice' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledOptions.map((opt) => {
              const isSelected = selectedOption === opt;
              const isAns = opt === currentCard.correctOption;

              let btnStyle =
                'bg-black/60 border-white/12 text-white hover:bg-black/80 hover:border-white/30';
              if (revealed) {
                if (isAns) {
                  btnStyle = 'bg-[#48f0c8]/20 border-[#48f0c8] text-[#48f0c8]';
                } else if (isSelected && !isAns) {
                  btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                } else {
                  btnStyle = 'bg-black/40 border-white/5 text-white/40';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleSelectOption(opt)}
                  className={`rounded-2xl px-4 py-3.5 border text-left font-bold text-sm sm:text-base transition flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {revealed && isAns && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {revealed && isSelected && !isAns && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Answer Explanation + SM-2 Rating Controls */}
        {revealed && (
          <div className="space-y-4 pt-2 border-t border-white/12">
            <div
              className={`rounded-2xl p-4 border text-xs sm:text-sm leading-relaxed ${
                isCorrect
                  ? 'bg-[#48f0c8]/12 border-[#48f0c8]/40 text-white'
                  : 'bg-rose-500/12 border-rose-400/40 text-white'
              }`}
            >
              <p className={`font-extrabold mb-1 ${isCorrect ? 'text-[#48f0c8]' : 'text-rose-300'}`}>
                {isCorrect ? '✓ 答對了！' : '✕ 再記一次！'}
              </p>
              <p className="text-white/85">{currentCard.explanation}</p>
            </div>

            <div>
              <p className="text-xs text-white/55 text-center mb-2.5 font-semibold">
                自評熟悉程度（SM-2 將依此安排下次複習時間）
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { rating: 1 as ReviewRating, label: '忘記', color: 'border-rose-400/45 text-rose-300 hover:bg-rose-500 hover:text-black' },
                    { rating: 2 as ReviewRating, label: '困難', color: 'border-amber-400/45 text-amber-300 hover:bg-amber-400 hover:text-black' },
                    { rating: 3 as ReviewRating, label: '良好', color: 'border-[#cbef6c]/55 text-[#cbef6c] hover:bg-[#cbef6c] hover:text-black' },
                    { rating: 4 as ReviewRating, label: '簡單', color: 'border-[#48f0c8]/55 text-[#48f0c8] hover:bg-[#48f0c8] hover:text-black' },
                  ]
                ).map((btn) => (
                  <button
                    key={btn.rating}
                    type="button"
                    onClick={() => handleRate(btn.rating)}
                    className={`rounded-2xl py-3 px-3 bg-black/65 border font-extrabold text-sm transition flex flex-col items-center cursor-pointer ${btn.color}`}
                  >
                    <span>{btn.label}</span>
                    <span className="text-[11px] opacity-75 font-medium mt-0.5">
                      {formatNextIntervalPreview(cardState, btn.rating)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
