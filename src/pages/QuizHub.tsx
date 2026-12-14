import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ALL_CARDS, TOPICS, type TopicId } from '../srs/deck';
import type { ReviewRating } from '../srs/sm2';
import {
  computeTopicStats,
  getDueCards,
  getMistakeCardIds,
  type UserProgressStore,
} from '../srs/storage';
import { ReviewSession } from './ReviewSession';

interface QuizHubProps {
  store: UserProgressStore;
  onRecordReview: (cardId: string, rating: ReviewRating) => void;
  initialSession?: { topic?: TopicId; mistakesOnly?: boolean } | null;
  onClearInitialSession?: () => void;
}

export const QuizHub: React.FC<QuizHubProps> = ({
  store,
  onRecordReview,
  initialSession = null,
  onClearInitialSession,
}) => {
  const [activeSession, setActiveSession] = useState<{
    topic?: TopicId;
    mistakesOnly?: boolean;
  } | null>(initialSession);

  // Sync when triggered externally (e.g., from Mistake Notebook button in Stats tab)
  React.useEffect(() => {
    if (initialSession) {
      setActiveSession(initialSession);
      onClearInitialSession?.();
    }
  }, [initialSession, onClearInitialSession]);

  if (activeSession) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setActiveSession(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/8 border border-white/15 text-white/80 hover:bg-white/15 hover:text-white transition cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          返回測驗選單
        </button>

        <ReviewSession
          store={store}
          topic={activeSession.topic}
          mistakesOnly={activeSession.mistakesOnly}
          onRecordReview={onRecordReview}
          onExit={() => setActiveSession(null)}
        />
      </div>
    );
  }

  const allDue = getDueCards(store);
  const mistakes = getMistakeCardIds(store);
  const topicStats = TOPICS.map((t) => ({
    meta: t,
    stats: computeTopicStats(store, t.id),
  }));
  const totalMastered = topicStats.reduce((sum, item) => sum + item.stats.mastered, 0);
  const masteryPct = Math.round((totalMastered / ALL_CARDS.length) * 100);

  return (
    <div className="space-y-8 pb-8">
      {/* Hero SRS Status Card */}
      <section className="aura-card grain-overlay aura-hero rounded-[32px] p-6 sm:p-9 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/8 border border-white/15 text-xs font-bold text-[#a1a8ff] mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          SRS Spaced Repetition Quiz
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          今天有 <span className="text-[#cbef6c]">{allDue.length}</span> 張樂理卡片待複習
        </h1>

        <p className="mt-3 text-sm sm:text-base text-white/70 max-w-xl mx-auto leading-relaxed">
          使用 <span className="text-[#cbef6c] font-bold">SM-2 間隔重複演算法</span>，答題後自評熟悉度即可自動排程下次複習時間，搭配互動鋼琴實作強化長期記憶。
        </p>

        <div className="mt-6 grid grid-cols-3 max-w-lg mx-auto gap-3">
          <div className="rounded-2xl bg-black/45 border border-white/10 py-3 px-2">
            <p className="text-[11px] text-white/50 font-semibold">連續天數</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#f2887b] mt-0.5 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4" />
              {store.streakDays}
            </p>
          </div>
          <div className="rounded-2xl bg-black/45 border border-white/10 py-3 px-2">
            <p className="text-[11px] text-white/50 font-semibold">總熟練度</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#cbef6c] mt-0.5">
              {masteryPct}%
            </p>
          </div>
          <div className="rounded-2xl bg-black/45 border border-white/10 py-3 px-2">
            <p className="text-[11px] text-white/50 font-semibold">累計答題</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#a1a8ff] mt-0.5">
              {store.totalReviews}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setActiveSession({})}
            className="btn-pill-white px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {allDue.length > 0 ? '開始今日綜合 SRS 複習' : '綜合再複習一輪'}
          </button>

          {mistakes.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveSession({ mistakesOnly: true })}
              className="px-5 py-3.5 rounded-full text-sm font-bold bg-black/60 border border-[#f2887b]/50 text-[#f2887b] hover:bg-[#f2887b] hover:text-black transition inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              錯題特訓 ({mistakes.length})
            </button>
          )}
        </div>
      </section>

      {/* 5 Spotify-Wrapped Thermal Story Topic Quiz Cards */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
            依樂理基礎單元挑選測驗（STEP 01 → STEP 10）
          </h2>
          <p className="text-xs sm:text-sm text-white/55 mt-0.5">
            與「樂理基礎」10 大章節 1 對 1 對應，學完哪一章就直接挑哪一張卡片檢驗！
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topicStats.map(({ meta, stats }) => {
            const pct = Math.round((stats.mastered / Math.max(1, stats.total)) * 100);
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => setActiveSession({ topic: meta.id })}
                className={`aura-card grain-overlay ${meta.auraClass} rounded-[26px] p-6 min-h-[235px] flex flex-col items-center justify-center text-center group cursor-pointer hover:-translate-y-1`}
              >
                <div className="flex items-center gap-1.5 mb-2.5">
                  <span
                    className="px-3 py-0.5 rounded-full text-[10px] font-display font-extrabold tracking-widest bg-black/65 border border-white/15"
                    style={{ color: meta.accentHex }}
                  >
                    {meta.step}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/45 text-white/60">
                    {meta.tier}
                  </span>
                </div>

                <h3
                  className="font-display text-2xl sm:text-[26px] font-extrabold leading-tight transition-transform group-hover:scale-[1.03]"
                  style={{ color: meta.accentHex }}
                >
                  {meta.zhTitle}
                </h3>

                <div
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold"
                  style={{ color: meta.accentHex }}
                >
                  <Check className="w-3.5 h-3.5" />
                  {stats.due > 0
                    ? `待複習 ${stats.due} 張 · 已掌握 ${stats.mastered}/${stats.total}`
                    : `全部已完成 · 熟練度 ${pct}%`}
                </div>

                <p className="mt-3 text-xs text-white/65 max-w-[240px] leading-relaxed">
                  {meta.description}
                </p>

                <div className="mt-4 w-36 h-1.5 rounded-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(pct, stats.reviewed > 0 ? 10 : 0)}%`,
                      backgroundColor: meta.accentHex,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
