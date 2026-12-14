import React, { useRef, useState } from 'react';
import { Download, Flame, Play, Trash2, Upload } from 'lucide-react';
import { ALL_CARDS, TOPICS } from '../srs/deck';
import {
  computeTopicStats,
  createEmptyStore,
  exportProgressJson,
  getMistakeCardIds,
  importProgressJson,
  saveProgressStore,
  type UserProgressStore,
} from '../srs/storage';

interface ProgressStatsProps {
  store: UserProgressStore;
  onReplaceStore: (next: UserProgressStore) => void;
  onStartMistakesReview: () => void;
}

export const ProgressStats: React.FC<ProgressStatsProps> = ({
  store,
  onReplaceStore,
  onStartMistakesReview,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const mistakeIds = getMistakeCardIds(store);
  const mistakeCards = ALL_CARDS.filter((c) => mistakeIds.includes(c.id));
  const topicStats = TOPICS.map((t) => ({ meta: t, stats: computeTopicStats(store, t.id) }));
  const totalMastered = topicStats.reduce((s, i) => s + i.stats.mastered, 0);

  const handleExport = () => {
    const json = exportProgressJson(store);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `harmonia-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('已下載學習進度 JSON 備份檔！');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = importProgressJson(text);
      onReplaceStore(imported);
      setNotice('成功匯入學習進度！');
    } catch {
      setNotice('匯入失敗：請確認是正確的 Harmonia JSON 備份檔。');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    if (!window.confirm('確定要清空所有 SRS 學習紀錄與錯題本嗎？此動作無法復原。')) return;
    const fresh = createEmptyStore();
    saveProgressStore(fresh);
    onReplaceStore(fresh);
    setNotice('已重設所有進度。');
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Spotify Wrapped Stat Card (Screenshot 3 style) */}
      <div className="aura-card grain-overlay aura-emerald rounded-[32px] p-6 sm:p-8 text-center">
        <p className="text-xs uppercase tracking-widest text-[#cbef6c]/80 font-bold">
          Memory Analytics
        </p>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#cbef6c] mt-1">
          你的樂理記憶檔案
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-7 max-w-2xl mx-auto">
          <div>
            <p className="text-xs text-[#cbef6c]/70 font-semibold">連續複習</p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#cbef6c] mt-1 flex items-center justify-center gap-1">
              <Flame className="w-5 h-5" />
              {store.streakDays} 天
            </p>
          </div>
          <div>
            <p className="text-xs text-[#cbef6c]/70 font-semibold">累計答題</p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#cbef6c] mt-1">
              {store.totalReviews}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#cbef6c]/70 font-semibold">已掌握卡片</p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#cbef6c] mt-1">
              {totalMastered}/{ALL_CARDS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#cbef6c]/70 font-semibold">待強化錯題</p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#f2887b] mt-1">
              {mistakeCards.length}
            </p>
          </div>
        </div>
      </div>

      {/* Topic Mastery Breakdown */}
      <div className="aura-card grain-overlay rounded-3xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-extrabold text-white">
          十大單元熟練度（STEP 01 → STEP 10）
        </h3>
        <div className="space-y-3.5">
          {topicStats.map(({ meta, stats }) => {
            const pct = Math.round((stats.mastered / Math.max(1, stats.total)) * 100);
            return (
              <div key={meta.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-bold text-white">
                    <span className="font-display text-[11px] mr-2 opacity-70" style={{ color: meta.accentHex }}>
                      {meta.step}
                    </span>
                    {meta.zhTitle}
                  </span>
                  <span className="text-white/65 font-semibold">
                    已掌握 {stats.mastered}/{stats.total}（待複習 {stats.due}）
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: meta.accentHex }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mistake Notebook */}
      <div className="aura-card grain-overlay rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#f2887b]">
              錯題本（Mistake Notebook）
            </h3>
            <p className="text-xs text-white/55 mt-0.5">
              自動收錄曾按「忘記」且尚未完全掌握的知識點
            </p>
          </div>

          {mistakeCards.length > 0 && (
            <button
              type="button"
              onClick={onStartMistakesReview}
              className="btn-pill-white px-5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              一鍵錯題特訓 ({mistakeCards.length})
            </button>
          )}
        </div>

        {mistakeCards.length === 0 ? (
          <div className="rounded-2xl bg-black/45 border border-white/10 p-6 text-center text-sm text-white/60">
            目前沒有待強化的錯題！持續複習維持記憶曲線吧。
          </div>
        ) : (
          <div className="space-y-2.5">
            {mistakeCards.map((card) => {
              const st = store.cards[card.id];
              return (
                <div
                  key={card.id}
                  className="rounded-2xl bg-black/50 border border-white/10 p-4 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f2887b]/20 text-[#f2887b]">
                      {card.badge}
                    </span>
                    <span className="text-xs text-white/45">忘記 {st?.lapses ?? 0} 次</span>
                  </div>
                  <p className="font-bold text-sm text-white pt-1">{card.prompt}</p>
                  <p className="text-xs text-white/65 leading-relaxed">{card.explanation}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* LocalStorage Backup Controls */}
      <div className="aura-card grain-overlay rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display text-base font-extrabold text-white">本機進度備份與管理</h3>
        <p className="text-xs text-white/55">
          所有 SRS 複習進度儲存在你的瀏覽器本機（LocalStorage），可隨時匯出 JSON 備份或移轉到其他裝置。
        </p>

        {notice && (
          <p className="text-xs font-bold text-[#cbef6c] bg-[#cbef6c]/10 border border-[#cbef6c]/30 rounded-xl px-3.5 py-2">
            {notice}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            匯出進度 JSON
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            匯入備份檔
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleReset}
            className="ml-auto px-4 py-2 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500 hover:text-black transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            重設進度
          </button>
        </div>
      </div>
    </div>
  );
};
