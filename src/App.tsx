import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine } from './audio/synth';
import type { TopicId } from './srs/deck';
import type { ReviewRating } from './srs/sm2';
import {
  getDueCards,
  loadProgressStore,
  recordCardReview,
  type UserProgressStore,
} from './srs/storage';
import { ExploreLab } from './pages/ExploreLab';
import { ProgressStats } from './pages/ProgressStats';
import { QuizHub } from './pages/QuizHub';

type AppPage = 'theory' | 'quiz' | 'stats';

export const App: React.FC = () => {
  const [page, setPage] = useState<AppPage>('theory');
  const [theoryResetSignal, setTheoryResetSignal] = useState(0);
  const [store, setStore] = useState<UserProgressStore>(() => loadProgressStore());
  const [muted, setMuted] = useState(() => audioEngine.isMuted());
  const [pendingQuizSession, setPendingQuizSession] = useState<{
    topic?: TopicId;
    mistakesOnly?: boolean;
  } | null>(null);

  useEffect(() => {
    return audioEngine.subscribeMute((m) => setMuted(m));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page]);

  const handleRecordReview = (cardId: string, rating: ReviewRating) => {
    setStore((prev) => recordCardReview(prev, cardId, rating));
  };

  const dueCount = getDueCards(store).length;

  const navItems: Array<{
    id: AppPage;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'theory', label: '樂理基礎', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'quiz', label: '測驗練習', icon: <Sparkles className="w-4 h-4" />, badge: dueCount },
    { id: 'stats', label: '統計錯題', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const handleSelectNav = (id: AppPage) => {
    if (id === 'theory' && page === 'theory') {
      setTheoryResetSignal((n) => n + 1);
    }
    setPage(id);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#f5f5f7] page-grain flex flex-col">
      {/* Minimal Spotify-Wrapped style Top Bar (with iPhone Dynamic Island / Notch safe-area inset) */}
      <header className="sticky top-0 z-30 safe-header bg-[#0a0a0c]/88 backdrop-blur-xl border-b border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Emblem */}
          <button
            type="button"
            onClick={() => handleSelectNav('theory')}
            className="flex items-center gap-2.5 min-w-[110px] cursor-pointer text-left"
          >
            <div className="w-9 h-9 rounded-full thermal-ring p-[2px]">
              <div className="w-full h-full rounded-full bg-[#0a0a0c] flex items-center justify-center">
                <span className="font-display text-sm font-black text-white">H</span>
              </div>
            </div>
            <span className="font-display text-sm font-extrabold tracking-tight hidden sm:inline">
              Harmonia
            </span>
          </button>

          {/* Center: Clean 3-Tab Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/[0.05] p-1 rounded-full border border-white/10">
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    active ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                        active ? 'bg-black text-[#cbef6c]' : 'bg-[#cbef6c]/20 text-[#cbef6c]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-32 md:pb-12 relative z-10">
        {page === 'theory' && (
          <ExploreLab
            resetSignal={theoryResetSignal}
            onStartTopicQuiz={(topic) => {
              setPendingQuizSession({ topic });
              setPage('quiz');
            }}
          />
        )}

        {page === 'quiz' && (
          <QuizHub
            store={store}
            onRecordReview={handleRecordReview}
            initialSession={pendingQuizSession}
            onClearInitialSession={() => setPendingQuizSession(null)}
          />
        )}

        {page === 'stats' && (
          <ProgressStats
            store={store}
            onReplaceStore={setStore}
            onStartMistakesReview={() => {
              setPendingQuizSession({ mistakesOnly: true });
              setPage('quiz');
            }}
          />
        )}
      </main>

      {/* Mobile Bottom 3-Tab Navigation (with iPhone Home Indicator safe-area inset) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0d0d10]/94 backdrop-blur-xl border-t border-white/10 px-2 pt-2 safe-bottom-nav">
        <div className="grid grid-cols-3 gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl text-[11px] font-bold transition ${
                  active ? 'text-[#cbef6c] bg-white/8' : 'text-white/55'
                }`}
              >
                {item.icon}
                <span className="mt-1">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-6 px-1.5 rounded-full text-[9px] font-black bg-[#cbef6c] text-black">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
