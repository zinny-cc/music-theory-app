import React from 'react';
import {
  Check,
  Compass,
  Flame,
  Layers,
  Music2,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ALL_CARDS, TOPICS, type TopicId } from '../srs/deck';
import {
  computeTopicStats,
  getDueCards,
  getMistakeCardIds,
  type UserProgressStore,
} from '../srs/storage';
import type { ExploreTab } from './ExploreLab';

interface DashboardProps {
  store: UserProgressStore;
  onStartReview: (mode: { topic?: TopicId; mistakesOnly?: boolean }) => void;
  onOpenExplore: (tab: ExploreTab) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  store,
  onStartReview,
  onOpenExplore,
}) => {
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
      {/* Hero Status Card — inspired by Spotify Wrapped Sound Status */}
      <section className="aura-card grain-overlay aura-hero rounded-[32px] p-6 sm:p-9 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/8 border border-white/15 text-xs font-bold text-[#a1a8ff] mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Your Theory Status
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          今天有{' '}
          <span className="text-[#cbef6c]">{allDue.length}</span> 張樂理卡片待複習
        </h1>

        <p className="mt-3 text-sm sm:text-base text-white/70 max-w-xl mx-auto leading-relaxed">
          結合 <span className="text-[#f2887b] font-bold">7/9/11/13 三和弦拆解</span>、
          <span className="text-[#a1a8ff] font-bold">音階與調式</span>、
          <span className="text-[#cbef6c] font-bold">五度圈音級</span>與 SM-2 間隔重複演算法，聽覺＋鍵盤雙重記憶。
        </p>

        {/* Key Stats Row */}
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
            <p className="text-[11px] text-white/50 font-semibold">累計複習</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#a1a8ff] mt-0.5">
              {store.totalReviews}
            </p>
          </div>
        </div>

        {/* High-Contrast White Pill CTA */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onStartReview({})}
            className="btn-pill-white px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {allDue.length > 0 ? `開始今日 SRS 複習` : '全部再複習一輪'}
          </button>

          {mistakes.length > 0 && (
            <button
              type="button"
              onClick={() => onStartReview({ mistakesOnly: true })}
              className="px-5 py-3.5 rounded-full text-sm font-bold bg-black/60 border border-[#f2887b]/50 text-[#f2887b] hover:bg-[#f2887b] hover:text-black transition inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              錯題特訓 ({mistakes.length})
            </button>
          )}
        </div>
      </section>

      {/* "Continue your Theory" — Spotify Wrapped Story Card Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              Continue your Theory
            </h2>
            <p className="text-xs sm:text-sm text-white/55 mt-0.5">
              選擇任一主題卡片，進入專屬互動測驗與 SRS 記憶排程
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topicStats.map(({ meta, stats }) => {
            const pct = Math.round((stats.mastered / Math.max(1, stats.total)) * 100);
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => onStartReview({ topic: meta.id })}
                className={`aura-card grain-overlay ${meta.auraClass} rounded-[26px] p-6 min-h-[225px] flex flex-col items-center justify-center text-center group cursor-pointer hover:-translate-y-1`}
              >
                <span className="text-[11px] uppercase tracking-widest text-white/55 font-bold mb-2">
                  {meta.enSubtitle}
                </span>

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

                {/* Thin mastery progress bar */}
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

      {/* Quick Lookup Tools Section */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
          互動速查工具箱
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onOpenExplore('extended')}
            className="aura-card grain-overlay rounded-3xl p-5 text-left hover:border-[#f2887b]/50 transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-[#f2887b]/20 text-[#f2887b] flex items-center justify-center mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-[#f2887b] group-hover:translate-x-0.5 transition-transform">
              7/9/11/13 三和弦拆解表
            </h3>
            <p className="text-xs text-white/65 mt-1.5 leading-relaxed">
              12 調即時轉調！速查 Cmaj7 = C + Em、Cm11 = Cm + Bb、Cmaj13#11 = Cmaj7 + D，附雙色鋼琴與分層試聽。
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenExplore('scales')}
            className="aura-card grain-overlay rounded-3xl p-5 text-left hover:border-[#a1a8ff]/50 transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-[#a1a8ff]/20 text-[#a1a8ff] flex items-center justify-center mb-3">
              <Music2 className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-[#a1a8ff] group-hover:translate-x-0.5 transition-transform">
              12 調音階組成速查表
            </h3>
            <p className="text-xs text-white/65 mt-1.5 leading-relaxed">
              涵蓋大調、自然／和聲／旋律小調、七大教會調式、五聲藍調與爵士音階，標註特徵音與對應延伸和弦。
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenExplore('circle')}
            className="aura-card grain-overlay rounded-3xl p-5 text-left hover:border-[#cbef6c]/50 transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-[#cbef6c]/20 text-[#cbef6c] flex items-center justify-center mb-3">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-[#cbef6c] group-hover:translate-x-0.5 transition-transform">
              互動五度圈與七大音級
            </h3>
            <p className="text-xs text-white/65 mt-1.5 leading-relaxed">
              點選任意大小調，立刻看調號五線譜、主音～導音／下主音專有名稱、T/SD/D 和聲功能與順階和弦。
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
