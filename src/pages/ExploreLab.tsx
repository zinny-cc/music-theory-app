import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  ChevronLeft,
  Compass,
  Layers,
  Music2,
  Repeat,
  Shuffle,
} from 'lucide-react';
import type { StandardKey } from '../theory';
import { CircleOfFifths } from '../components/CircleOfFifths';
import { ExtendedChordTable } from '../components/ExtendedChordTable';
import { IntervalReferenceTable } from '../components/IntervalReferenceTable';
import { ModalInterchangeGuide } from '../components/ModalInterchangeGuide';
import { ProgressionLab } from '../components/ProgressionLab';
import { ScaleReferenceTable } from '../components/ScaleReferenceTable';

export type ExploreTab =
  | 'extended'
  | 'scales'
  | 'circle'
  | 'intervals'
  | 'progressions'
  | 'modal';

interface ExploreLabProps {
  resetSignal?: number;
}

interface TheoryModuleCard {
  id: ExploreTab;
  zhTitle: string;
  enSubtitle: string;
  badge: string;
  description: string;
  accentHex: string;
  auraClass: string;
  icon: React.ReactNode;
}

const THEORY_MODULES: TheoryModuleCard[] = [
  {
    id: 'extended',
    zhTitle: '7/9/11/13 拆解表',
    enSubtitle: 'Extended Chords & Triads',
    badge: '22 組和弦 · 100% 零重疊',
    description: '根音＋核心 3-5-7 三和弦＋頂層延伸音，三色鋼琴視覺化與分層試聽。',
    accentHex: '#f2887b',
    auraClass: 'aura-coral',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    id: 'scales',
    zhTitle: '音階組成速查表',
    enSubtitle: 'Scales, Minors & Modes',
    badge: '19 種音階 · 12 調轉調',
    description: '大調、自然／和聲／旋律小調、七大教會調式、五聲藍調與特徵音口訣。',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
    icon: <Music2 className="w-5 h-5" />,
  },
  {
    id: 'circle',
    zhTitle: '五度圈與七大音級',
    enSubtitle: 'Circle of Fifths & Functions',
    badge: '12 調調號 · T / SD / D',
    description: '互動五度圈、五線譜調號、主音～導音／下主音專有名稱與順階和弦。',
    accentHex: '#cbef6c',
    auraClass: 'aura-lime-ring',
    icon: <Compass className="w-5 h-5" />,
  },
  {
    id: 'intervals',
    zhTitle: '音程對照表',
    enSubtitle: 'Intervals & Semitones',
    badge: '12 組音程 · m2～P8',
    description: '半音距離公式、經典歌曲聽感記憶口訣、旋律／和聲雙模式鋼琴試聽。',
    accentHex: '#48f0c8',
    auraClass: 'aura-emerald',
    icon: <AudioLines className="w-5 h-5" />,
  },
  {
    id: 'progressions',
    zhTitle: '經典和弦進行',
    enSubtitle: 'Chord Progressions Lab',
    badge: '7 套進行 · 12 調轉調',
    description: '爵士 ii7-V7-Imaj7、流行四和弦、日系王道進行與小調二五一連續試聽。',
    accentHex: '#f2887b',
    auraClass: 'aura-coral-top',
    icon: <Repeat className="w-5 h-5" />,
  },
  {
    id: 'modal',
    zhTitle: '調式互換篇章',
    enSubtitle: 'Modal Interchange Guide',
    badge: '5 大規則 · 7 借用和弦',
    description: '系統學習平行調式借用規則、iv / ♭VI / ♭VII / iiø7 色彩音與 5 套電影級進行試聽。',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
    icon: <Shuffle className="w-5 h-5" />,
  },
];

export const ExploreLab: React.FC<ExploreLabProps> = ({ resetSignal = 0 }) => {
  const [activeModule, setActiveModule] = useState<ExploreTab | null>(null);
  const [rootKey, setRootKey] = useState<StandardKey>('C');
  const [jumpRecipeId, setJumpRecipeId] = useState<string | undefined>(undefined);

  // Clicking the "樂理基礎" tab again returns cleanly to the module directory
  useEffect(() => {
    if (resetSignal > 0) {
      setActiveModule(null);
    }
  }, [resetSignal]);

  const handleOpenModule = (id: ExploreTab) => {
    setActiveModule(id);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleJumpToChord = (recipeId: string) => {
    setJumpRecipeId(recipeId);
    setActiveModule('extended');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // ==================== 1. DIRECTORY LANDING PAGE ====================
  if (activeModule === null) {
    return (
      <div className="space-y-7 pb-10">
        <section className="aura-card grain-overlay aura-hero rounded-[32px] p-6 sm:p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-[#a1a8ff] font-bold">
            Music Theory Library
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            樂理基礎與互動速查
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/70 max-w-xl mx-auto leading-relaxed">
            選擇你想查閱或練習的主題，點進去即可使用互動鋼琴鍵盤、12 調即時轉調與分層試聽。
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEORY_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleOpenModule(mod.id)}
              className={`aura-card grain-overlay ${mod.auraClass} rounded-[28px] p-6 min-h-[240px] flex flex-col items-center justify-center text-center group cursor-pointer hover:-translate-y-1`}
            >
              <div
                className="w-11 h-11 rounded-full bg-black/55 border border-white/15 flex items-center justify-center mb-3"
                style={{ color: mod.accentHex }}
              >
                {mod.icon}
              </div>

              <span className="text-[11px] uppercase tracking-widest text-white/55 font-bold">
                {mod.enSubtitle}
              </span>

              <h2
                className="font-display text-2xl font-extrabold mt-1.5 leading-tight transition-transform group-hover:scale-[1.03]"
                style={{ color: mod.accentHex }}
              >
                {mod.zhTitle}
              </h2>

              <span className="mt-2.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-black/50 border border-white/12 text-white/85">
                {mod.badge}
              </span>

              <p className="mt-3 text-xs text-white/70 max-w-[250px] leading-relaxed">
                {mod.description}
              </p>

              <span
                className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold opacity-85 group-hover:opacity-100 group-hover:translate-x-0.5 transition"
                style={{ color: mod.accentHex }}
              >
                進入查看
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </section>
      </div>
    );
  }

  // ==================== 2. DETAIL PAGE FOR SELECTED MODULE ====================
  const currentMeta = THEORY_MODULES.find((m) => m.id === activeModule)!;

  return (
    <div className="space-y-5 pb-10">
      {/* Back to directory + current title bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveModule(null);
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-white/10 border border-white/15 text-white hover:bg-white hover:text-black transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            返回樂理基礎目錄
          </button>

          <div>
            <h1
              className="font-display text-lg sm:text-2xl font-extrabold leading-tight"
              style={{ color: currentMeta.accentHex }}
            >
              {currentMeta.zhTitle}
            </h1>
          </div>
        </div>
      </div>

      {activeModule === 'extended' && (
        <ExtendedChordTable
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          initialRecipeId={jumpRecipeId}
        />
      )}

      {activeModule === 'scales' && (
        <ScaleReferenceTable
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          onJumpToChord={handleJumpToChord}
        />
      )}

      {activeModule === 'circle' && <CircleOfFifths />}

      {activeModule === 'intervals' && (
        <IntervalReferenceTable rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'progressions' && (
        <ProgressionLab rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'modal' && (
        <ModalInterchangeGuide rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}
    </div>
  );
};
