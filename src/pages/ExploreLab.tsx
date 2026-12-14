import React, { useEffect, useState } from 'react';
import { AudioLines, Compass, Layers, Music2, Repeat } from 'lucide-react';
import type { StandardKey } from '../theory';
import { CircleOfFifths } from '../components/CircleOfFifths';
import { ExtendedChordTable } from '../components/ExtendedChordTable';
import { IntervalReferenceTable } from '../components/IntervalReferenceTable';
import { ProgressionLab } from '../components/ProgressionLab';
import { ScaleReferenceTable } from '../components/ScaleReferenceTable';

export type ExploreTab = 'extended' | 'scales' | 'circle' | 'intervals' | 'progressions';

interface ExploreLabProps {
  initialTab?: ExploreTab;
}

const TABS: Array<{ id: ExploreTab; label: string; icon: React.ReactNode }> = [
  { id: 'extended', label: '7/9/11/13 拆解表', icon: <Layers className="w-4 h-4" /> },
  { id: 'scales', label: '音階組成速查表', icon: <Music2 className="w-4 h-4" /> },
  { id: 'circle', label: '五度圈與音級', icon: <Compass className="w-4 h-4" /> },
  { id: 'intervals', label: '音程對照表', icon: <AudioLines className="w-4 h-4" /> },
  { id: 'progressions', label: '經典和弦進行', icon: <Repeat className="w-4 h-4" /> },
];

export const ExploreLab: React.FC<ExploreLabProps> = ({ initialTab = 'extended' }) => {
  const [tab, setTab] = useState<ExploreTab>(initialTab);
  const [rootKey, setRootKey] = useState<StandardKey>('C');
  const [jumpRecipeId, setJumpRecipeId] = useState<string | undefined>(undefined);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const handleJumpToChord = (recipeId: string) => {
    setJumpRecipeId(recipeId);
    setTab('extended');
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header + Sub-navigation pill tabs */}
      <div className="space-y-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#a1a8ff] font-bold">
            Music Theory Library
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
            樂理基礎與互動速查
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-white text-black shadow-[0_6px_24px_rgba(255,255,255,0.18)]'
                    : 'bg-[#17171a] text-white/75 border border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'extended' && (
        <ExtendedChordTable
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          initialRecipeId={jumpRecipeId}
        />
      )}

      {tab === 'scales' && (
        <ScaleReferenceTable
          rootKey={rootKey}
          onRootKeyChange={setRootKey}
          onJumpToChord={handleJumpToChord}
        />
      )}

      {tab === 'circle' && <CircleOfFifths />}

      {tab === 'intervals' && (
        <IntervalReferenceTable rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}

      {tab === 'progressions' && (
        <ProgressionLab rootKey={rootKey} onRootKeyChange={setRootKey} />
      )}
    </div>
  );
};
