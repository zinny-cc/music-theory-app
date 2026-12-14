import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  ChevronLeft,
  Compass,
  Layers,
  Music2,
  Radio,
  Repeat,
  Shuffle,
  Zap,
} from 'lucide-react';
import type { StandardKey } from '../theory';
import { CircleOfFifths } from '../components/CircleOfFifths';
import { ExtendedChordTable } from '../components/ExtendedChordTable';
import { IntervalReferenceTable } from '../components/IntervalReferenceTable';
import { ModalImprovLab } from '../components/ModalImprovLab';
import { ModalInterchangeGuide } from '../components/ModalInterchangeGuide';
import { ProgressionLab } from '../components/ProgressionLab';
import { ScaleReferenceTable } from '../components/ScaleReferenceTable';
import { SecondaryDominantGuide } from '../components/SecondaryDominantGuide';

export type ExploreTab =
  | 'intervals'
  | 'scales'
  | 'circle'
  | 'extended'
  | 'progressions'
  | 'secondary'
  | 'modal'
  | 'improv';

interface ExploreLabProps {
  resetSignal?: number;
}

interface TheoryModuleCard {
  id: ExploreTab;
  step: string;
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
    id: 'intervals',
    step: 'STEP 01',
    zhTitle: '音程對照表',
    enSubtitle: 'Intervals & Semitones',
    badge: '建立距離的尺 · m2～P8',
    description: '樂理的地基！掌握半音距離、聽感口訣與旋律／和聲雙模式鋼琴試聽。',
    accentHex: '#48f0c8',
    auraClass: 'aura-emerald',
    icon: <AudioLines className="w-5 h-5" />,
  },
  {
    id: 'scales',
    step: 'STEP 02',
    zhTitle: '音階與調式光譜',
    enSubtitle: 'Scales, Minors & Brightness',
    badge: '19 種音階 · 7 階明暗光譜',
    description: '以大調為原點用差異法記憶三種小調、七大教會調式（最亮→最暗）與五聲藍調。',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
    icon: <Music2 className="w-5 h-5" />,
  },
  {
    id: 'circle',
    step: 'STEP 03',
    zhTitle: '五度圈與七大音級',
    enSubtitle: 'Circle of Fifths & Functions',
    badge: '12 調調號 · T / SD / D 引力',
    description: '互動五度圈、五線譜調號、主音～導音／下主音專有名稱與順階和弦功能。',
    accentHex: '#cbef6c',
    auraClass: 'aura-lime-ring',
    icon: <Compass className="w-5 h-5" />,
  },
  {
    id: 'extended',
    step: 'STEP 04',
    zhTitle: '7/9/11/13 拆解表',
    enSubtitle: 'Extended Chords & Triads',
    badge: '22 組和弦 · 100% 零重疊',
    description: '把 7～13 度延伸和弦組塊化：根音＋核心 3-5-7 三和弦＋頂層延伸音，三色鋼琴試聽。',
    accentHex: '#f2887b',
    auraClass: 'aura-coral',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    id: 'progressions',
    step: 'STEP 05',
    zhTitle: '經典和弦進行',
    enSubtitle: 'Diatonic Progressions Lab',
    badge: '7 套調內進行 · 12 調轉調',
    description: '把 T → SD → D → T 引力串成故事：爵士 ii7-V7-Imaj7、流行四和弦、王道進行。',
    accentHex: '#cbef6c',
    auraClass: 'aura-emerald',
    icon: <Repeat className="w-5 h-5" />,
  },
  {
    id: 'secondary',
    step: 'STEP 06',
    zhTitle: '副屬和弦篇章',
    enSubtitle: 'Secondary Dominants (V7/X)',
    badge: '跨出調外第一步 · 5 大副屬',
    description: '為調內各級配上專屬屬七和弦 V7/X，造出臨時導音強力推進與神曲合體進行。',
    accentHex: '#f2887b',
    auraClass: 'aura-coral-top',
    icon: <Zap className="w-5 h-5" />,
  },
  {
    id: 'modal',
    step: 'STEP 07',
    zhTitle: '調式互換篇章',
    enSubtitle: 'Modal Interchange Guide',
    badge: '跨出調外第二步 · 借用和弦',
    description: '系統學習平行調式借用 5 大規則、iv / ♭VI / ♭VII / iiø7 色彩音與電影級進行試聽。',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
    icon: <Shuffle className="w-5 h-5" />,
  },
  {
    id: 'improv',
    step: 'STEP 08',
    zhTitle: '調式思維與即興',
    enSubtitle: 'Modal Thinking & Improv Lab',
    badge: '自動循環伴奏 · Triad Pairs',
    description: '內建 4 大調式 Modal Vamp 伴奏機、五聲安全網、零重疊三和弦對與現場跟彈即興！',
    accentHex: '#48f0c8',
    auraClass: 'aura-lime-ring',
    icon: <Radio className="w-5 h-5" />,
  },
];

export const ExploreLab: React.FC<ExploreLabProps> = ({ resetSignal = 0 }) => {
  const [activeModule, setActiveModule] = useState<ExploreTab | null>(null);
  const [rootKey, setRootKey] = useState<StandardKey>('C');
  const [jumpRecipeId, setJumpRecipeId] = useState<string | undefined>(undefined);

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

  // ==================== 1. DIRECTORY LANDING PAGE (STEP 01 → STEP 07) ====================
  if (activeModule === null) {
    return (
      <div className="space-y-7 pb-10">
        <section className="aura-card grain-overlay aura-hero rounded-[32px] p-6 sm:p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-[#cbef6c] font-bold">
            Connected Learning Path · Step 01 → Step 08
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            樂理基礎與互動速查
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/70 max-w-2xl mx-auto leading-relaxed">
            從音程、音階光譜、五度圈、延伸和弦、順階進行、副屬推進、調式互換一路串到「調式即興實戰」，點進任一章即可互動試聽！
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEORY_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleOpenModule(mod.id)}
              className={`aura-card grain-overlay ${mod.auraClass} rounded-[28px] p-6 min-h-[250px] flex flex-col items-center justify-center text-center group cursor-pointer hover:-translate-y-1`}
            >
              <span
                className="px-3 py-0.5 rounded-full text-[10px] font-display font-extrabold tracking-widest bg-black/65 border border-white/15 mb-3"
                style={{ color: mod.accentHex }}
              >
                {mod.step}
              </span>

              <div
                className="w-10 h-10 rounded-full bg-black/55 border border-white/15 flex items-center justify-center mb-2.5"
                style={{ color: mod.accentHex }}
              >
                {mod.icon}
              </div>

              <h2
                className="font-display text-2xl font-extrabold leading-tight transition-transform group-hover:scale-[1.03]"
                style={{ color: mod.accentHex }}
              >
                {mod.zhTitle}
              </h2>

              <span className="mt-2 px-3 py-0.5 rounded-full text-[11px] font-bold bg-black/50 border border-white/12 text-white/85">
                {mod.badge}
              </span>

              <p className="mt-3 text-xs text-white/70 max-w-[260px] leading-relaxed">
                {mod.description}
              </p>

              <span
                className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold opacity-85 group-hover:opacity-100 group-hover:translate-x-0.5 transition"
                style={{ color: mod.accentHex }}
              >
                進入篇章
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

          <div className="flex items-center gap-2">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-display font-extrabold bg-white/10 border border-white/15"
              style={{ color: currentMeta.accentHex }}
            >
              {currentMeta.step}
            </span>
            <h1
              className="font-display text-lg sm:text-2xl font-extrabold leading-tight"
              style={{ color: currentMeta.accentHex }}
            >
              {currentMeta.zhTitle}
            </h1>
          </div>
        </div>
      </div>

      {activeModule === 'intervals' && (
        <IntervalReferenceTable rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'scales' && (
        <ScaleReferenceTable
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          onJumpToChord={handleJumpToChord}
        />
      )}

      {activeModule === 'circle' && <CircleOfFifths />}

      {activeModule === 'extended' && (
        <ExtendedChordTable
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          initialRecipeId={jumpRecipeId}
        />
      )}

      {activeModule === 'progressions' && (
        <ProgressionLab rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'secondary' && (
        <SecondaryDominantGuide rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'modal' && (
        <ModalInterchangeGuide rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'improv' && (
        <ModalImprovLab rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}
    </div>
  );
};
