import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  Compass,
  Home,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine } from './audio/synth';
import type { TopicId } from './srs/deck';
import type { ReviewRating } from './srs/sm2';
import {
  loadProgressStore,
  recordCardReview,
  type UserProgressStore,
} from './srs/storage';
import { Dashboard } from './pages/Dashboard';
import { ExploreLab, type ExploreTab } from './pages/ExploreLab';
import { ProgressStats } from './pages/ProgressStats';
import { ReviewSession } from './pages/ReviewSession';

type AppPage = 'dashboard' | 'review' | 'explore' | 'stats';

export const App: React.FC = () => {
  const [page, setPage] = useState<AppPage>('dashboard');
  const [store, setStore] = useState<UserProgressStore>(() => loadProgressStore());
  const [muted, setMuted] = useState(() => audioEngine.isMuted());

  const [reviewConfig, setReviewConfig] = useState<{
    topic?: TopicId;
    mistakesOnly?: boolean;
  }>({});
  const [exploreTab, setExploreTab] = useState<ExploreTab>('extended');

  useEffect(() => {
    return audioEngine.subscribeMute((m) => setMuted(m));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page]);

  const handleRecordReview = (cardId: string, rating: ReviewRating) => {
    setStore((prev) => recordCardReview(prev, cardId, rating));
  };

  const handleStartReview = (config: { topic?: TopicId; mistakesOnly?: boolean }) => {
    setReviewConfig(config);
    setPage('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExplore = (tab: ExploreTab) => {
    setExploreTab(tab);
    setPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: AppPage; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: '首頁', icon: <Home className="w-4 h-4" /> },
    { id: 'review', label: 'SRS 複習', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'explore', label: '探索速查', icon: <Compass className="w-4 h-4" /> },
    { id: 'stats', label: '統計錯題', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#f5f5f7] page-grain flex flex-col">
      {/* Minimal Spotify-Wrapped style Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0a0a0c]/80 backdrop-blur-xl border-b border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Back button or Brand Emblem */}
          <div className="flex items-center gap-3 min-w-[110px]">
            {page !== 'dashboard' ? (
              <button
                type="button"
                onClick={() => setPage('dashboard')}
                className="btn-circle-glass w-10 h-10 flex items-center justify-center text-white cursor-pointer"
                aria-label="返回首頁"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full thermal-ring p-[2px]">
                  <div className="w-full h-full rounded-full bg-[#0a0a0c] flex items-center justify-center">
                    <span className="font-display text-sm font-black text-white">H</span>
                  </div>
                </div>
                <span className="font-display text-sm font-extrabold tracking-tight hidden sm:inline">
                  Harmonia
                </span>
              </div>
            )}
          </div>

          {/* Center: Desktop Nav Pills */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/[0.05] p-1 rounded-full border border-white/10">
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'review') {
                      setReviewConfig({});
                    }
                    setPage(item.id);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'bg-white text-black'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Center Brand on Mobile */}
          <div className="md:hidden font-display text-sm font-extrabold tracking-tight text-white">
            Harmonia
          </div>

          {/* Right: Circular Glass Sound Toggle */}
          <div className="flex items-center justify-end min-w-[110px]">
            <button
              type="button"
              onClick={() => audioEngine.toggleMute()}
              className={`btn-circle-glass w-10 h-10 flex items-center justify-center cursor-pointer ${
                muted ? 'text-white/40' : 'text-white'
              }`}
              title={muted ? '音效已靜音（點擊開啟）' : '音效已開啟（點擊靜音）'}
              aria-label={muted ? '開啟音效' : '靜音'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 relative z-10">
        {page === 'dashboard' && (
          <Dashboard
            store={store}
            onStartReview={handleStartReview}
            onOpenExplore={handleOpenExplore}
          />
        )}

        {page === 'review' && (
          <ReviewSession
            store={store}
            topic={reviewConfig.topic}
            mistakesOnly={reviewConfig.mistakesOnly}
            onRecordReview={handleRecordReview}
            onExit={() => setPage('dashboard')}
          />
        )}

        {page === 'explore' && <ExploreLab initialTab={exploreTab} />}

        {page === 'stats' && (
          <ProgressStats
            store={store}
            onReplaceStore={setStore}
            onStartMistakesReview={() => handleStartReview({ mistakesOnly: true })}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0d0d10]/92 backdrop-blur-xl border-t border-white/10 px-2 py-2">
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'review') setReviewConfig({});
                  setPage(item.id);
                }}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[11px] font-bold transition ${
                  active ? 'text-[#cbef6c] bg-white/8' : 'text-white/55'
                }`}
              >
                {item.icon}
                <span className="mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
