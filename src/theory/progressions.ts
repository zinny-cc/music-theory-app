import { getDiatonicChords } from './circleOfFifths';
import { buildBasicChord, type BasicChordQuality } from './chords';
import { transposeNoteName } from './notes';
import type { HarmonicFunction } from './scales';

export interface ProgressionStep {
  degreeIndex: number; // 0..6
  roman: string;
  useSeventh?: boolean;
  overrideQuality?: BasicChordQuality;
  harmonicFunction: HarmonicFunction;
}

export interface ProgressionDef {
  id: string;
  zhName: string;
  enName: string;
  mode: 'major' | 'minor';
  romanDisplay: string;
  functionFlow: string;
  description: string;
  steps: ProgressionStep[];
}

export const PROGRESSIONS: ProgressionDef[] = [
  {
    id: 'pop-axis',
    zhName: '流行萬用四和弦',
    enName: 'Pop Axis Progression',
    mode: 'major',
    romanDisplay: 'I - V - vi - IV',
    functionFlow: 'T → D → T → SD',
    description: '橫跨無數流行金曲的黃金循環，從主功能出發經屬音轉入關係小調再回下屬。',
    steps: [
      { degreeIndex: 0, roman: 'I', harmonicFunction: 'T' },
      { degreeIndex: 4, roman: 'V', harmonicFunction: 'D' },
      { degreeIndex: 5, roman: 'vi', harmonicFunction: 'T' },
      { degreeIndex: 3, roman: 'IV', harmonicFunction: 'SD' },
    ],
  },
  {
    id: 'jazz-251',
    zhName: '爵士經典二五一',
    enName: 'Jazz ii7 - V7 - Imaj7',
    mode: 'major',
    romanDisplay: 'ii7 - V7 - Imaj7',
    functionFlow: 'SD → D → T',
    description: '爵士樂最核心的五度下行解決（上主七 → 屬七 → 主大七），強烈推進感。',
    steps: [
      { degreeIndex: 1, roman: 'ii7', useSeventh: true, harmonicFunction: 'SD' },
      { degreeIndex: 4, roman: 'V7', useSeventh: true, harmonicFunction: 'D' },
      { degreeIndex: 0, roman: 'Imaj7', useSeventh: true, harmonicFunction: 'T' },
    ],
  },
  {
    id: 'royal-road',
    zhName: '日系王道進行',
    enName: 'Royal Road (Oudou)',
    mode: 'major',
    romanDisplay: 'IVmaj7 - V7 - iii7 - vi7',
    functionFlow: 'SD → D → T → T',
    description: 'J-Pop 與動漫配樂最愛的浪漫進行，屬和弦先假解決到 iii7 再下行五度至 vi7。',
    steps: [
      { degreeIndex: 3, roman: 'IVmaj7', useSeventh: true, harmonicFunction: 'SD' },
      { degreeIndex: 4, roman: 'V7', useSeventh: true, harmonicFunction: 'D' },
      { degreeIndex: 2, roman: 'iii7', useSeventh: true, harmonicFunction: 'T' },
      { degreeIndex: 5, roman: 'vi7', useSeventh: true, harmonicFunction: 'T' },
    ],
  },
  {
    id: 'classic-cadence',
    zhName: '古典正格終止',
    enName: 'Authentic Cadence',
    mode: 'major',
    romanDisplay: 'I - IV - V7 - I',
    functionFlow: 'T → SD → D → T',
    description: '最完整的三大和聲功能旅程：主 → 下屬 → 屬七 → 解決回主。',
    steps: [
      { degreeIndex: 0, roman: 'I', harmonicFunction: 'T' },
      { degreeIndex: 3, roman: 'IV', harmonicFunction: 'SD' },
      { degreeIndex: 4, roman: 'V7', useSeventh: true, harmonicFunction: 'D' },
      { degreeIndex: 0, roman: 'I', harmonicFunction: 'T' },
    ],
  },
  {
    id: 'fifties',
    zhName: '復古 50 年代進行',
    enName: '50s Doo-Wop',
    mode: 'major',
    romanDisplay: 'I - vi - IV - V',
    functionFlow: 'T → T → SD → D',
    description: '溫暖懷舊的經典循環（Stand By Me 等名曲），自然銜接主／下屬／屬功能。',
    steps: [
      { degreeIndex: 0, roman: 'I', harmonicFunction: 'T' },
      { degreeIndex: 5, roman: 'vi', harmonicFunction: 'T' },
      { degreeIndex: 3, roman: 'IV', harmonicFunction: 'SD' },
      { degreeIndex: 4, roman: 'V', harmonicFunction: 'D' },
    ],
  },
  {
    id: 'minor-251',
    zhName: '小調二五一',
    enName: 'Minor iiø7 - V7 - im7',
    mode: 'minor',
    romanDisplay: 'iiø7 - V7 - im7',
    functionFlow: 'SD → D → T',
    description: '小調核心終止式，五級借用和聲小調的導音變成大屬七 V7，大幅增強回歸感。',
    steps: [
      { degreeIndex: 1, roman: 'iiø7', useSeventh: true, harmonicFunction: 'SD' },
      { degreeIndex: 4, roman: 'V7', useSeventh: true, overrideQuality: '7', harmonicFunction: 'D' },
      { degreeIndex: 0, roman: 'im7', useSeventh: true, harmonicFunction: 'T' },
    ],
  },
  {
    id: 'epic-minor',
    zhName: '小調史詩進行',
    enName: 'Aeolian Epic Loop',
    mode: 'minor',
    romanDisplay: 'i - bVI - bIII - bVII',
    functionFlow: 'T → SD → T → D',
    description: '自然小調最具氣勢的現代電影與搖滾循環，透過下主音 bVII 柔和帶回主和弦。',
    steps: [
      { degreeIndex: 0, roman: 'i', harmonicFunction: 'T' },
      { degreeIndex: 5, roman: 'bVI', harmonicFunction: 'SD' },
      { degreeIndex: 2, roman: 'bIII', harmonicFunction: 'T' },
      { degreeIndex: 6, roman: 'bVII', harmonicFunction: 'D' },
    ],
  },
];

export interface ResolvedProgressionChord {
  roman: string;
  symbol: string;
  midis: number[];
  degreeZh: string;
  harmonicFunction: HarmonicFunction;
}

export function resolveProgression(
  tonic: string,
  progressionId: string,
  octave = 3,
): {
  progression: ProgressionDef;
  tonic: string;
  chords: ResolvedProgressionChord[];
} {
  const progression = PROGRESSIONS.find((p) => p.id === progressionId);
  if (!progression) throw new Error(`Unknown progression: ${progressionId}`);

  const diatonic = getDiatonicChords(tonic, progression.mode, octave);

  const chords: ResolvedProgressionChord[] = progression.steps.map((step) => {
    const slot = diatonic[step.degreeIndex];
    if (step.overrideQuality) {
      const rootName = transposeNoteName(
        tonic,
        step.degreeIndex,
        progression.mode === 'major'
          ? [0, 2, 4, 5, 7, 9, 11][step.degreeIndex]
          : [0, 2, 3, 5, 7, 8, 10][step.degreeIndex],
        true,
      );
      const built = buildBasicChord(rootName, step.overrideQuality, 0, octave);
      return {
        roman: step.roman,
        symbol: built.symbol,
        midis: built.midis,
        degreeZh: slot.degreeInfo.zhName,
        harmonicFunction: step.harmonicFunction,
      };
    }

    return {
      roman: step.roman,
      symbol: step.useSeventh ? slot.seventhSymbol : slot.triadSymbol,
      midis: step.useSeventh ? slot.seventhMidis : slot.triadMidis,
      degreeZh: slot.degreeInfo.zhName,
      harmonicFunction: step.harmonicFunction,
    };
  });

  return { progression, tonic, chords };
}
