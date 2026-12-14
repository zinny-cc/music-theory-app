import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  ChevronLeft,
  Compass,
  Drum,
  Layers,
  Music2,
  Radio,
  Repeat,
  Shuffle,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { StandardKey } from '../theory';
import { ChurchModesGuide } from '../components/ChurchModesGuide';
import { CircleOfFifths } from '../components/CircleOfFifths';
import { ExtendedChordTable } from '../components/ExtendedChordTable';
import { IntervalReferenceTable } from '../components/IntervalReferenceTable';
import { ModalImprovLab } from '../components/ModalImprovLab';
import { ModalInterchangeGuide } from '../components/ModalInterchangeGuide';
import { ProgressionLab } from '../components/ProgressionLab';
import { RhythmGrooveLab } from '../components/RhythmGrooveLab';
import { ScaleReferenceTable } from '../components/ScaleReferenceTable';
import { SecondaryDominantGuide } from '../components/SecondaryDominantGuide';

import type { TopicId } from '../srs/deck';

export type ExploreTab = TopicId;

interface ExploreLabProps {
  resetSignal?: number;
  onStartTopicQuiz?: (topic: TopicId) => void;
}

interface TheoryModuleCard {
  id: ExploreTab;
  step: string;
  tier: string;
  zhTitle: string;
  enSubtitle: string;
  badge: string;
  description: string;
  accentHex: string;
  auraClass: string;
  icon: React.ReactNode;
}

const THEORY_MODULES: TheoryModuleCard[] = [
  // Row 1: 基礎地基篇 (STEP 01-03)
  {
    id: 'intervals',
    step: 'STEP 01',
    tier: '基礎地基',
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
    tier: '基礎地基',
    zhTitle: '基礎音階速查表',
    enSubtitle: 'Major, Minors & Pentatonics',
    badge: '8 種核心音階 · 零負擔入門',
    description: '專心掌握大調、三大核心小調（自然／和聲／旋律）及五聲／藍調音階！',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
    icon: <Music2 className="w-5 h-5" />,
  },
  {
    id: 'circle',
    step: 'STEP 03',
    tier: '基礎地基',
    zhTitle: '五度圈與七大音級',
    enSubtitle: 'Circle of Fifths & Functions',
    badge: '12 調調號 · T / SD / D 引力',
    description: '互動五度圈、五線譜調號、主音～導音／下主音專有名稱與順階和弦功能。',
    accentHex: '#cbef6c',
    auraClass: 'aura-lime-ring',
    icon: <Compass className="w-5 h-5" />,
  },

  // Row 2: 和弦與推進篇 (STEP 04-06)
  {
    id: 'extended',
    step: 'STEP 04',
    tier: '和弦與推進',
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
    tier: '和弦與推進',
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
    tier: '和弦與推進',
    zhTitle: '副屬與三全音代理',
    enSubtitle: 'Secondary Dom & Tritone Sub',
    badge: '5 大副屬 · ♭II7 半音滑梯',
    description: '為調內各級配上 V7/X 強力推進，再用三全音代理（♭II7）把五度跳躍升級成半音下行滑梯！',
    accentHex: '#f2887b',
    auraClass: 'aura-coral-top',
    icon: <Zap className="w-5 h-5" />,
  },

  // Row 3: 調式三部曲 (STEP 07-09)
  {
    id: 'modes',
    step: 'STEP 07',
    tier: '調式三部曲',
    zhTitle: '教會調式完整教學',
    enSubtitle: 'Church Modes & Brightness',
    badge: '☀️ 最亮→最暗 · 1 秒判斷時機',
    description: '白話懂「D Dorian 怎麼讀」、7 階明暗光譜、特徵音記憶法與實戰使用時機判斷表！',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
    icon: <Sparkles className="w-5 h-5" />,
  },
  {
    id: 'modal',
    step: 'STEP 08',
    tier: '調式三部曲',
    zhTitle: '調式互換篇章',
    enSubtitle: 'Modal Interchange Guide',
    badge: '借用和弦 · 5 大黃金規則',
    description: '學會向平行調式借和弦（iv / ♭VI / ♭VII / iiø7），彈出電影級催淚與史詩色彩。',
    accentHex: '#f2887b',
    auraClass: 'aura-coral',
    icon: <Shuffle className="w-5 h-5" />,
  },
  {
    id: 'improv',
    step: 'STEP 09',
    tier: '調式三部曲',
    zhTitle: '調式思維與即興',
    enSubtitle: 'Modal Thinking & Improv Lab',
    badge: '自動循環伴奏 · Triad Pairs',
    description: '內建 4 大調式 Modal Vamp 伴奏機、五聲安全網、零重疊三和弦對與現場跟彈即興！',
    accentHex: '#48f0c8',
    auraClass: 'aura-lime-ring',
    icon: <Radio className="w-5 h-5" />,
  },
  {
    id: 'rhythm',
    step: 'STEP 10',
    tier: '實戰律動',
    zhTitle: '節奏與曲風實驗室',
    enSubtitle: 'Rhythm & Groove Lab',
    badge: '7 大曲風鼓組 · 16 格編曲',
    description: '搞懂 1-e-&-a 切分！內建鼓組＋電鋼琴，即時切換抒情、Bossa、Swing、Funk、Lo-Fi、雷鬼與拉丁。',
    accentHex: '#f2887b',
    auraClass: 'aura-coral',
    icon: <Drum className="w-5 h-5" />,
  },
];

export const ExploreLab: React.FC<ExploreLabProps> = ({
  resetSignal = 0,
  onStartTopicQuiz,
}) => {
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

  // ==================== 1. DIRECTORY LANDING PAGE (3×3 STEP 01 → STEP 09) ====================
  if (activeModule === null) {
    return (
      <div className="space-y-7 pb-10">
        <section className="aura-card grain-overlay aura-hero rounded-[32px] p-6 sm:p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-[#cbef6c] font-bold">
            Connected Learning Path · Step 01 → Step 10
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            樂理基礎與互動速查
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/70 max-w-2xl mx-auto leading-relaxed">
            分成 <strong className="text-[#48f0c8]">基礎地基 (01–03)</strong>、
            <strong className="text-[#f2887b]">和弦與推進 (04–06)</strong>、
            <strong className="text-[#a1a8ff]">調式三部曲 (07–09)</strong> 與{' '}
            <strong className="text-[#cbef6c]">節奏律動 (10)</strong>，點進任一章即可互動試聽！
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
              <div className="flex items-center gap-1.5 mb-3">
                <span
                  className="px-3 py-0.5 rounded-full text-[10px] font-display font-extrabold tracking-widest bg-black/65 border border-white/15"
                  style={{ color: mod.accentHex }}
                >
                  {mod.step}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/45 text-white/60">
                  {mod.tier}
                </span>
              </div>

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

        {onStartTopicQuiz && (
          <button
            type="button"
            onClick={() => onStartTopicQuiz(activeModule)}
            className="btn-pill-white px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            去練這章測驗 →
          </button>
        )}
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

      {activeModule === 'modes' && (
        <ChurchModesGuide
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          onJumpToChord={handleJumpToChord}
        />
      )}

      {activeModule === 'modal' && (
        <ModalInterchangeGuide rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'improv' && (
        <ModalImprovLab rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {activeModule === 'rhythm' && <RhythmGrooveLab />}
    </div>
  );
};
