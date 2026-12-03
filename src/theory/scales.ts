import { noteToMidi, transposeNoteName } from './notes';

export type HarmonicFunction = 'T' | 'SD' | 'D';

export interface ScaleDegreeInfo {
  degree: number; // 1..7
  zhName: string;
  enName: string;
  romanTriad: string;
  romanSeventh: string;
  harmonicFunction: HarmonicFunction;
  functionZh: string;
  description: string;
}

export const HARMONIC_FUNCTION_META: Record<
  HarmonicFunction,
  { zh: string; en: string; color: string; badgeClass: string; summary: string }
> = {
  T: {
    zh: '主功能 (T)',
    en: 'Tonic',
    color: '#6366f1',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
    summary: '穩定、休息與解決感，代表調性的家（大調：I、vi、iii）',
  },
  SD: {
    zh: '下屬功能 (SD)',
    en: 'Subdominant',
    color: '#10b981',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    summary: '離開主音、推動和聲前進的過渡色彩（大調：IV、ii）',
  },
  D: {
    zh: '屬功能 (D)',
    en: 'Dominant',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    summary: '張力最強，內含導音強烈傾向解決回主音（大調：V、vii°）',
  },
};

export const MAJOR_SCALE_DEGREES: ScaleDegreeInfo[] = [
  {
    degree: 1,
    zhName: '主音',
    enName: 'Tonic',
    romanTriad: 'I',
    romanSeventh: 'Imaj7',
    harmonicFunction: 'T',
    functionZh: '主功能',
    description: '調性的核心與最終歸宿，穩定感最強。',
  },
  {
    degree: 2,
    zhName: '上主音',
    enName: 'Supertonic',
    romanTriad: 'ii',
    romanSeventh: 'ii7',
    harmonicFunction: 'SD',
    functionZh: '下屬功能',
    description: '位於主音上方一度，極常作為導向屬和弦的橋樑（ii - V - I）。',
  },
  {
    degree: 3,
    zhName: '中音',
    enName: 'Mediant',
    romanTriad: 'iii',
    romanSeventh: 'iii7',
    harmonicFunction: 'T',
    functionZh: '主功能',
    description: '夾在主音 (1) 與屬音 (5) 正中間，決定大調的明亮性質。',
  },
  {
    degree: 4,
    zhName: '下屬音',
    enName: 'Subdominant',
    romanTriad: 'IV',
    romanSeventh: 'IVmaj7',
    harmonicFunction: 'SD',
    functionZh: '下屬功能',
    description: '主音「往下」純五度的位置（非在屬音下方），帶來開闊推進感。',
  },
  {
    degree: 5,
    zhName: '屬音',
    enName: 'Dominant',
    romanTriad: 'V',
    romanSeventh: 'V7',
    harmonicFunction: 'D',
    functionZh: '屬功能',
    description: '主音「往上」純五度，是全調張力最強、最具回歸推動力的支點。',
  },
  {
    degree: 6,
    zhName: '下中音',
    enName: 'Submediant',
    romanTriad: 'vi',
    romanSeventh: 'vi7',
    harmonicFunction: 'T',
    functionZh: '主功能',
    description: '夾在主音 (8) 與下屬音 (4) 正中間，同時也是關係小調的主音。',
  },
  {
    degree: 7,
    zhName: '導音',
    enName: 'Leading Tone',
    romanTriad: 'vii°',
    romanSeventh: 'viiø7',
    harmonicFunction: 'D',
    functionZh: '屬功能',
    description: '距離主音僅半音，具有強烈的向上解決傾向（7 → 1）。',
  },
];

export const NATURAL_MINOR_SCALE_DEGREES: ScaleDegreeInfo[] = [
  {
    degree: 1,
    zhName: '主音',
    enName: 'Tonic',
    romanTriad: 'i',
    romanSeventh: 'im7',
    harmonicFunction: 'T',
    functionZh: '主功能',
    description: '小調的調性中心。',
  },
  {
    degree: 2,
    zhName: '上主音',
    enName: 'Supertonic',
    romanTriad: 'ii°',
    romanSeventh: 'iiø7',
    harmonicFunction: 'SD',
    functionZh: '下屬功能',
    description: '小調二級為減三／半減七和弦，常用於小調 iiø7 - V7 - i。',
  },
  {
    degree: 3,
    zhName: '中音',
    enName: 'Mediant',
    romanTriad: 'III',
    romanSeventh: 'IIImaj7',
    harmonicFunction: 'T',
    functionZh: '主功能',
    description: '同時是關係大調的主音，帶來明亮舒緩的色彩。',
  },
  {
    degree: 4,
    zhName: '下屬音',
    enName: 'Subdominant',
    romanTriad: 'iv',
    romanSeventh: 'iv7',
    harmonicFunction: 'SD',
    functionZh: '下屬功能',
    description: '主音往下純五度，建立深沉的小調下屬推進感。',
  },
  {
    degree: 5,
    zhName: '屬音',
    enName: 'Dominant',
    romanTriad: 'v',
    romanSeventh: 'vm7',
    harmonicFunction: 'D',
    functionZh: '屬功能',
    description: '自然小調為小屬和弦 v；實務上常借用和聲小調升 7 音變成大屬和弦 V / V7。',
  },
  {
    degree: 6,
    zhName: '下中音',
    enName: 'Submediant',
    romanTriad: 'VI',
    romanSeventh: 'VImaj7',
    harmonicFunction: 'SD',
    functionZh: '下屬／主代理',
    description: '大三和弦色彩，常用於 bVI - bVII - i 史詩進行。',
  },
  {
    degree: 7,
    zhName: '下主音',
    enName: 'Subtonic',
    romanTriad: 'VII',
    romanSeventh: 'VII7',
    harmonicFunction: 'D',
    functionZh: '屬功能（柔和）',
    description: '距主音一個全音（b7），故稱「下主音」而非導音；和聲小調升半音後才成為「導音」。',
  },
];

export type ScaleCategory = 'core' | 'modes' | 'pentatonic' | 'advanced';

export interface ScaleDef {
  id: string;
  zhName: string;
  enName: string;
  category: ScaleCategory;
  degrees: string[];
  semitones: number[];
  diatonicSteps: number[];
  stepPattern: string;
  characteristicDegrees: string[];
  memoryTip: string;
  chordMatches: string[];
  descendingSemitones?: number[]; // For classical melodic minor note
  note?: string;
}

export const SCALE_CATEGORY_LABELS: Record<ScaleCategory, string> = {
  core: '基礎大小調',
  modes: '七大教會調式',
  pentatonic: '五聲與藍調',
  advanced: '進階爵士／對稱',
};

export const SCALES: ScaleDef[] = [
  // Core Major & 3 Minor Scales
  {
    id: 'major',
    zhName: '大調音階',
    enName: 'Major (Ionian)',
    category: 'core',
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    semitones: [0, 2, 4, 5, 7, 9, 11],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: '全-全-半-全-全-全-半 (W-W-H-W-W-W-H)',
    characteristicDegrees: ['3', '7'],
    memoryTip: '所有音階的基準點；3-4 與 7-8 為半音。',
    chordMatches: ['maj7', 'maj9', 'maj13'],
  },
  {
    id: 'natural-minor',
    zhName: '自然小調',
    enName: 'Natural Minor (Aeolian)',
    category: 'core',
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    semitones: [0, 2, 3, 5, 7, 8, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: '全-半-全-全-半-全-全 (W-H-W-W-H-W-W)',
    characteristicDegrees: ['b3', 'b6', 'b7'],
    memoryTip: '大調降 3、6、7 音；與上方小三度的關係大調共用同一組調號。第 7 音為下主音 (Subtonic)。',
    chordMatches: ['m7', 'm9', 'm11'],
  },
  {
    id: 'harmonic-minor',
    zhName: '和聲小調',
    enName: 'Harmonic Minor',
    category: 'core',
    degrees: ['1', '2', 'b3', '4', '5', 'b6', '7'],
    semitones: [0, 2, 3, 5, 7, 8, 11],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: '全-半-全-全-半-增二-半 (W-H-W-W-H-A2-H)',
    characteristicDegrees: ['b6', '7'],
    memoryTip: '自然小調「升第 7 音」變成導音 (Leading Tone)，讓 V 級變成強烈的屬七和弦 V7；b6→7 之間有獨特的增二度色彩。',
    chordMatches: ['m(maj7)', '7b9', 'dim7'],
  },
  {
    id: 'melodic-minor',
    zhName: '旋律小調',
    enName: 'Melodic Minor (Jazz / Asc.)',
    category: 'core',
    degrees: ['1', '2', 'b3', '4', '5', '6', '7'],
    semitones: [0, 2, 3, 5, 7, 9, 11],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: '全-半-全-全-全-全-半 (W-H-W-W-W-W-H)',
    characteristicDegrees: ['b3', '6', '7'],
    memoryTip: '自然小調「升 6、7 音」（或直接想成：大調只降第 3 音！）。',
    chordMatches: ['m(maj7)', 'm(maj9)', 'm13'],
    descendingSemitones: [12, 10, 8, 7, 5, 3, 2, 0],
    note: '古典樂理上行升 6、7 音，下行還原為自然小調；現代／爵士樂上下行皆維持升 6、7 音。',
  },

  // 7 Church Modes
  {
    id: 'ionian',
    zhName: '伊奧尼亞調式',
    enName: 'Ionian (Mode I)',
    category: 'modes',
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    semitones: [0, 2, 4, 5, 7, 9, 11],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'W-W-H-W-W-W-H',
    characteristicDegrees: ['4', '7'],
    memoryTip: '等同大調音階，從大調第 1 級開始。',
    chordMatches: ['maj7', 'maj9', 'maj13'],
  },
  {
    id: 'dorian',
    zhName: '多利安調式',
    enName: 'Dorian (Mode II)',
    category: 'modes',
    degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    semitones: [0, 2, 3, 5, 7, 9, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'W-H-W-W-W-H-W',
    characteristicDegrees: ['6'],
    memoryTip: '自然小調「升 6 音」（或大調第 2 級開始，如 D Dorian 全白鍵）。爵士小七和弦最愛！',
    chordMatches: ['m7', 'm9', 'm11', 'm13'],
  },
  {
    id: 'phrygian',
    zhName: '弗里吉安調式',
    enName: 'Phrygian (Mode III)',
    category: 'modes',
    degrees: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
    semitones: [0, 1, 3, 5, 7, 8, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'H-W-W-W-H-W-W',
    characteristicDegrees: ['b2'],
    memoryTip: '自然小調「降 2 音」（大調第 3 級，如 E Phrygian 全白鍵），西班牙與暗黑神秘氛圍。',
    chordMatches: ['m7', 'm11'],
  },
  {
    id: 'lydian',
    zhName: '利底亞調式',
    enName: 'Lydian (Mode IV)',
    category: 'modes',
    degrees: ['1', '2', '3', '#4', '5', '6', '7'],
    semitones: [0, 2, 4, 6, 7, 9, 11],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'W-W-W-H-W-W-H',
    characteristicDegrees: ['#4'],
    memoryTip: '大調「升 4 音」（大調第 4 級，如 F Lydian 全白鍵），飄浮夢幻電影配樂感。',
    chordMatches: ['maj9#11', 'maj13#11'],
  },
  {
    id: 'mixolydian',
    zhName: '混合利底亞調式',
    enName: 'Mixolydian (Mode V)',
    category: 'modes',
    degrees: ['1', '2', '3', '4', '5', '6', 'b7'],
    semitones: [0, 2, 4, 5, 7, 9, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'W-W-H-W-W-H-W',
    characteristicDegrees: ['b7'],
    memoryTip: '大調「降 7 音」（大調第 5 級，如 G Mixolydian 全白鍵），藍調搖滾與屬七和弦首選。',
    chordMatches: ['7', '9', '11', '13'],
  },
  {
    id: 'aeolian',
    zhName: '愛奧尼亞（自然小調）',
    enName: 'Aeolian (Mode VI)',
    category: 'modes',
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    semitones: [0, 2, 3, 5, 7, 8, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'W-H-W-W-H-W-W',
    characteristicDegrees: ['b6'],
    memoryTip: '等同自然小調（大調第 6 級，如 A Aeolian 全白鍵），b6 帶來標誌性憂傷感。',
    chordMatches: ['m7', 'm9', 'm11'],
  },
  {
    id: 'locrian',
    zhName: '洛克里安調式',
    enName: 'Locrian (Mode VII)',
    category: 'modes',
    degrees: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'],
    semitones: [0, 1, 3, 5, 6, 8, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'H-W-W-H-W-W-W',
    characteristicDegrees: ['b2', 'b5'],
    memoryTip: 'Phrygian 再「降 5 音」（大調第 7 級，如 B Locrian 全白鍵），唯一缺純五度的調式。',
    chordMatches: ['m7b5'],
  },

  // Pentatonic & Blues
  {
    id: 'major-pentatonic',
    zhName: '大調五聲音階',
    enName: 'Major Pentatonic',
    category: 'pentatonic',
    degrees: ['1', '2', '3', '5', '6'],
    semitones: [0, 2, 4, 7, 9],
    diatonicSteps: [0, 1, 2, 4, 5],
    stepPattern: '全-全-小三-全-小三 (W-W-m3-W-m3)',
    characteristicDegrees: ['3', '6'],
    memoryTip: '大調去掉容易產生半音衝突的 4 音與 7 音，怎樣彈都好聽。',
    chordMatches: ['maj7', 'maj9', 'maj13'],
  },
  {
    id: 'minor-pentatonic',
    zhName: '小調五聲音階',
    enName: 'Minor Pentatonic',
    category: 'pentatonic',
    degrees: ['1', 'b3', '4', '5', 'b7'],
    semitones: [0, 3, 5, 7, 10],
    diatonicSteps: [0, 2, 3, 4, 6],
    stepPattern: '小三-全-全-小三-全 (m3-W-W-m3-W)',
    characteristicDegrees: ['b3', 'b7'],
    memoryTip: '自然小調去掉 2 音與 b6 音，即興與流行旋律萬用音階。',
    chordMatches: ['m7', 'm11', '7#9'],
  },
  {
    id: 'minor-blues',
    zhName: '小調藍調音階',
    enName: 'Minor Blues Scale',
    category: 'pentatonic',
    degrees: ['1', 'b3', '4', 'b5', '5', 'b7'],
    semitones: [0, 3, 5, 6, 7, 10],
    diatonicSteps: [0, 2, 3, 4, 4, 6],
    stepPattern: 'm3-W-H-H-m3-W',
    characteristicDegrees: ['b5'],
    memoryTip: '小調五聲音階加上藍調經過音 Blue Note（b5 / #4）。',
    chordMatches: ['7', '7#9', 'm7'],
  },
  {
    id: 'major-blues',
    zhName: '大調藍調音階',
    enName: 'Major Blues Scale',
    category: 'pentatonic',
    degrees: ['1', '2', 'b3', '3', '5', '6'],
    semitones: [0, 2, 3, 4, 7, 9],
    diatonicSteps: [0, 1, 2, 2, 4, 5],
    stepPattern: 'W-H-H-m3-W-m3',
    characteristicDegrees: ['b3'],
    memoryTip: '大調五聲音階加上 b3 藍調滑音，鄉村與爵士大調即興常用。',
    chordMatches: ['7', '9', '13'],
  },

  // Advanced / Jazz / Symmetric
  {
    id: 'lydian-dominant',
    zhName: '利底亞屬音階',
    enName: 'Lydian Dominant',
    category: 'advanced',
    degrees: ['1', '2', '3', '#4', '5', '6', 'b7'],
    semitones: [0, 2, 4, 6, 7, 9, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'W-W-W-H-W-H-W',
    characteristicDegrees: ['#4', 'b7'],
    memoryTip: 'Lydian 降 7 音（或旋律小調第 4 調式），完美對應 9#11 與 13#11 和弦！',
    chordMatches: ['9#11', '13#11'],
  },
  {
    id: 'phrygian-dominant',
    zhName: '弗里吉安屬音階',
    enName: 'Phrygian Dominant (HM5)',
    category: 'advanced',
    degrees: ['1', 'b2', '3', '4', '5', 'b6', 'b7'],
    semitones: [0, 1, 4, 5, 7, 8, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    stepPattern: 'H-A2-H-W-H-W-W',
    characteristicDegrees: ['b2', '3'],
    memoryTip: '和聲小調第 5 調式（Phrygian 升 3 音），濃厚中東／佛朗明哥色彩，適合小調 V7b9。',
    chordMatches: ['7b9'],
  },
  {
    id: 'whole-tone',
    zhName: '全音階',
    enName: 'Whole Tone Scale',
    category: 'advanced',
    degrees: ['1', '2', '3', '#4', '#5', 'b7'],
    semitones: [0, 2, 4, 6, 8, 10],
    diatonicSteps: [0, 1, 2, 3, 4, 6],
    stepPattern: '全-全-全-全-全-全 (W-W-W-W-W-W)',
    characteristicDegrees: ['#4', '#5'],
    memoryTip: '全部由全音組成、共 6 音，沒有導音也沒有中心感，常見於夢幻轉場與增屬七和弦。',
    chordMatches: ['9#11'],
  },
  {
    id: 'altered',
    zhName: '變化屬音階',
    enName: 'Altered Scale (Super Locrian)',
    category: 'advanced',
    degrees: ['1', 'b2', '#2', '3', 'b5', '#5', 'b7'],
    semitones: [0, 1, 3, 4, 6, 8, 10],
    diatonicSteps: [0, 1, 1, 2, 4, 4, 6],
    stepPattern: 'H-W-H-W-W-W-W',
    characteristicDegrees: ['b2', '#2', 'b5', '#5'],
    memoryTip: '旋律小調第 7 調式（速記法：從屬音上方半音彈旋律小調！例如 G Altered = Ab 旋律小調）。',
    chordMatches: ['7b9', '7#9'],
  },
];

export function getScaleById(id: string): ScaleDef {
  const found = SCALES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown scale id: ${id}`);
  return found;
}

export interface BuiltScale {
  rootName: string;
  scale: ScaleDef;
  notes: string[];
  midis: number[]; // includes octave tonic at top for playback
  characteristicMidis: number[];
  descendingMidis: number[];
}

export function buildScale(rootName: string, scaleId: string, octave = 4): BuiltScale {
  const scale = getScaleById(scaleId);
  const rootMidi = noteToMidi(rootName, octave);
  const notes = scale.semitones.map((semi, idx) =>
    transposeNoteName(rootName, scale.diatonicSteps[idx], semi, true),
  );
  const midis = [...scale.semitones.map((s) => rootMidi + s), rootMidi + 12];
  const characteristicMidis = scale.degrees
    .map((deg, idx) => (scale.characteristicDegrees.includes(deg) ? rootMidi + scale.semitones[idx] : -1))
    .filter((m) => m >= 0);

  const descendingMidis = scale.descendingSemitones
    ? scale.descendingSemitones.map((s) => rootMidi + s)
    : [...midis].reverse();

  return {
    rootName,
    scale,
    notes,
    midis,
    characteristicMidis,
    descendingMidis,
  };
}
