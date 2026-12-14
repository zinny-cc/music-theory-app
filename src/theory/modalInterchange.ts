import { buildBasicChord, type BasicChordQuality } from './chords';
import { mod12, noteNameToPitchClass, transposeNoteName } from './notes';

export interface BorrowedChordSpec {
  id: string;
  roman: string;
  romanSeventh: string;
  rootDiatonicSteps: number;
  rootSemitones: number;
  triadQuality: BasicChordQuality;
  seventhQuality: BasicChordQuality;
  sourceModeZh: string;
  sourceModeEn: string;
  functionRole: string;
  colorDegrees: string; // e.g. '♭6'
  avoidNoteDiatonicStep?: number; // original major scale degree that clashes
  avoidNoteSemitone?: number;
  avoidNoteLabel?: string; // e.g. '原調大六度 (6)'
  vibe: string;
  usageTip: string;
}

export const BORROWED_CHORDS: BorrowedChordSpec[] = [
  {
    id: 'iv',
    roman: 'iv',
    romanSeventh: 'ivm7',
    rootDiatonicSteps: 3,
    rootSemitones: 5,
    triadQuality: 'min',
    seventhQuality: 'm7',
    sourceModeZh: '同主音自然小調',
    sourceModeEn: 'Aeolian',
    functionRole: '下屬小和弦 (SDM)',
    colorDegrees: '♭6',
    avoidNoteDiatonicStep: 5,
    avoidNoteSemitone: 9,
    avoidNoteLabel: '原調大 6 音',
    vibe: '催淚、懷舊、揪心電影感',
    usageTip: '最經典的調式互換！常放在大四級 IV 後面形成 IV → iv → I，透過「6 → ♭6 → 5」半音下滑回主音。',
  },
  {
    id: 'bVI',
    roman: '♭VI',
    romanSeventh: '♭VImaj7',
    rootDiatonicSteps: 5,
    rootSemitones: 8,
    triadQuality: 'maj',
    seventhQuality: 'maj7',
    sourceModeZh: '同主音自然小調',
    sourceModeEn: 'Aeolian',
    functionRole: '下屬小和弦 (SDM)',
    colorDegrees: '♭6, ♭3',
    avoidNoteDiatonicStep: 5,
    avoidNoteSemitone: 9,
    avoidNoteLabel: '原調 6 音與 3 音',
    vibe: '史詩、壯闊、熱血轉折',
    usageTip: '自帶主音 1（作為三和弦的 3 音）當共同音，接 ♭VII → I 就是超振奮的「瑪利歐終止式」！',
  },
  {
    id: 'bVII',
    roman: '♭VII',
    romanSeventh: '♭VII7',
    rootDiatonicSteps: 6,
    rootSemitones: 10,
    triadQuality: 'maj',
    seventhQuality: '7',
    sourceModeZh: 'Mixolydian / 自然小調',
    sourceModeEn: 'Mixolydian / Aeolian',
    functionRole: '柔和回歸 / 下屬代理',
    colorDegrees: '♭7',
    avoidNoteDiatonicStep: 6,
    avoidNoteSemitone: 11,
    avoidNoteLabel: '原調導音 (7)',
    vibe: '灑脫、英倫搖滾、律動感',
    usageTip: '避開傳統屬七的拘謹感，I → ♭VII → IV → I 是搖滾與現代流行最常出現的經典循環。',
  },
  {
    id: 'ii-half-dim',
    roman: 'ii°',
    romanSeventh: 'iiø7',
    rootDiatonicSteps: 1,
    rootSemitones: 2,
    triadQuality: 'dim',
    seventhQuality: 'm7b5',
    sourceModeZh: '同主音自然小調',
    sourceModeEn: 'Aeolian',
    functionRole: '下屬小和弦 (SDM)',
    colorDegrees: '♭6',
    avoidNoteDiatonicStep: 5,
    avoidNoteSemitone: 9,
    avoidNoteLabel: '原調大 6 音',
    vibe: '爵士憂鬱、成熟微醺',
    usageTip: '把大調原本的 ii7 換成 iiø7，接 V7 → Imaj7 就能彈出帶一點點憂傷卻溫暖解決的爵士二五一！',
  },
  {
    id: 'bIII',
    roman: '♭III',
    romanSeventh: '♭IIImaj7',
    rootDiatonicSteps: 2,
    rootSemitones: 3,
    triadQuality: 'maj',
    seventhQuality: 'maj7',
    sourceModeZh: '同主音自然小調',
    sourceModeEn: 'Aeolian',
    functionRole: '主功能替代 / 色彩過渡',
    colorDegrees: '♭3, ♭7',
    avoidNoteDiatonicStep: 2,
    avoidNoteSemitone: 4,
    avoidNoteLabel: '原調大 3 音',
    vibe: '帥氣、暗黑搖滾、R&B 酷感',
    usageTip: '與主和弦共用 5 音，常做為 I → ♭III → IV 的帥氣上行推進，在搖滾與靈魂樂極常見。',
  },
  {
    id: 'II-lydian',
    roman: 'II',
    romanSeventh: 'II7',
    rootDiatonicSteps: 1,
    rootSemitones: 2,
    triadQuality: 'maj',
    seventhQuality: '7',
    sourceModeZh: '同主音利底亞調式',
    sourceModeEn: 'Lydian',
    functionRole: '明亮推進（副屬感）',
    colorDegrees: '♯4',
    avoidNoteDiatonicStep: 3,
    avoidNoteSemitone: 5,
    avoidNoteLabel: '原調自然 4 音',
    vibe: '夢幻、電影升騰、希望感',
    usageTip: '把原本的小二級 ii 換成大二級 II（帶入 ♯4 音），如 I → II → IV → I 或接 V，明亮又浪漫。',
  },
  {
    id: 'bII-phrygian',
    roman: '♭II',
    romanSeventh: '♭IImaj7',
    rootDiatonicSteps: 1,
    rootSemitones: 1,
    triadQuality: 'maj',
    seventhQuality: 'maj7',
    sourceModeZh: '同主音弗里吉安調式',
    sourceModeEn: 'Phrygian',
    functionRole: '神秘解決（拿坡里和弦）',
    colorDegrees: '♭2, ♭6',
    avoidNoteDiatonicStep: 1,
    avoidNoteSemitone: 2,
    avoidNoteLabel: '原調自然 2 音',
    vibe: '神秘、異國、爵士半音滑落',
    usageTip: '整個和弦比主和弦高半音（如 D♭maj7 → Cmaj7），滑落回 I 時每個音都走半音下行，超高級！',
  },
];

export interface ResolvedBorrowedChord {
  spec: BorrowedChordSpec;
  tonic: string;
  rootName: string;
  triadSymbol: string;
  triadNotes: string[];
  triadMidis: number[];
  seventhSymbol: string;
  seventhNotes: string[];
  seventhMidis: number[];
  /** MIDI notes in triad/seventh that do NOT belong to the tonic's Major scale (the color tones!) */
  borrowedColorMidis: number[];
  avoidNoteName?: string;
}

const MAJOR_PC_OFFSETS = new Set([0, 2, 4, 5, 7, 9, 11]);

export function resolveBorrowedChord(
  tonic: string,
  specId: string,
  useSeventh = false,
  octave = 4,
): ResolvedBorrowedChord {
  const spec = BORROWED_CHORDS.find((b) => b.id === specId);
  if (!spec) throw new Error(`Unknown borrowed chord id: ${specId}`);

  const tonicPc = noteNameToPitchClass(tonic);
  const rootName = transposeNoteName(tonic, spec.rootDiatonicSteps, spec.rootSemitones, true);
  const triad = buildBasicChord(rootName, spec.triadQuality, 0, octave);
  const seventh = buildBasicChord(rootName, spec.seventhQuality, 0, octave);

  const activeMidis = useSeventh ? seventh.midis : triad.midis;
  const borrowedColorMidis = activeMidis.filter((m) => {
    const relPc = mod12(m - tonicPc);
    return !MAJOR_PC_OFFSETS.has(relPc);
  });

  const avoidNoteName =
    spec.avoidNoteDiatonicStep !== undefined && spec.avoidNoteSemitone !== undefined
      ? transposeNoteName(tonic, spec.avoidNoteDiatonicStep, spec.avoidNoteSemitone, true)
      : undefined;

  return {
    spec,
    tonic,
    rootName,
    triadSymbol: triad.symbol,
    triadNotes: triad.notes,
    triadMidis: triad.midis,
    seventhSymbol: seventh.symbol,
    seventhNotes: seventh.notes,
    seventhMidis: seventh.midis,
    borrowedColorMidis,
    avoidNoteName,
  };
}

export interface ModalInterchangeStepSpec {
  roman: string;
  rootDiatonicSteps: number;
  rootSemitones: number;
  quality: BasicChordQuality;
  isBorrowed: boolean;
  sourceLabel?: string;
}

export interface ModalInterchangeProgDef {
  id: string;
  zhName: string;
  romanDisplay: string;
  voiceLeadingNote: string;
  description: string;
  steps: ModalInterchangeStepSpec[];
}

export const MODAL_INTERCHANGE_PROGRESSIONS: ModalInterchangeProgDef[] = [
  {
    id: 'mi-minor-iv',
    zhName: '催淚經典小四級（IV → iv → I）',
    romanDisplay: 'I - IV - iv - I',
    voiceLeadingNote: '關鍵半音滑行：6 → ♭6 → 5（例：A → A♭ → G）',
    description: '流行抒情與電影配樂出鏡率最高的調式互換，大四級轉小四級瞬間染上一層溫柔哀愁。',
    steps: [
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj', isBorrowed: false },
      { roman: 'IV', rootDiatonicSteps: 3, rootSemitones: 5, quality: 'maj', isBorrowed: false },
      { roman: 'iv', rootDiatonicSteps: 3, rootSemitones: 5, quality: 'min', isBorrowed: true, sourceLabel: '借自小調' },
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj', isBorrowed: false },
    ],
  },
  {
    id: 'mi-mario',
    zhName: '史詩瑪利歐終止式（♭VI → ♭VII → I）',
    romanDisplay: 'I - ♭VI - ♭VII - I',
    voiceLeadingNote: '低音大二度階梯推進（♭6 → ♭7 → 1），壯闊歸家',
    description: '借用自然小調六、七級兩個大三和弦，創造出熱血、振奮且極具戲劇張力的勝利感！',
    steps: [
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj', isBorrowed: false },
      { roman: '♭VI', rootDiatonicSteps: 5, rootSemitones: 8, quality: 'maj', isBorrowed: true, sourceLabel: '借自小調' },
      { roman: '♭VII', rootDiatonicSteps: 6, rootSemitones: 10, quality: 'maj', isBorrowed: true, sourceLabel: '借自小調' },
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj', isBorrowed: false },
    ],
  },
  {
    id: 'mi-jazz-251',
    zhName: '爵士憂鬱二五一（iiø7 → V7 → Imaj7）',
    romanDisplay: 'iiø7 - V7 - Imaj7',
    voiceLeadingNote: '借用小調半減二級，帶入 ♭6 張力再溫暖解決回大七',
    description: '在原本明亮的大調二五一裡偷換成小調的半減七和弦，立刻散發成熟微醺的爵士氛圍。',
    steps: [
      { roman: 'iiø7', rootDiatonicSteps: 1, rootSemitones: 2, quality: 'm7b5', isBorrowed: true, sourceLabel: '借自小調' },
      { roman: 'V7', rootDiatonicSteps: 4, rootSemitones: 7, quality: '7', isBorrowed: false },
      { roman: 'Imaj7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7', isBorrowed: false },
    ],
  },
  {
    id: 'mi-mixolydian',
    zhName: '英倫流行灑脫循環（I → ♭VII → IV → I）',
    romanDisplay: 'I - ♭VII - IV - I',
    voiceLeadingNote: '借用 Mixolydian 的 ♭7，少了導音拘束感更律動',
    description: '披頭四與無數經典搖滾愛用進行，透過 ♭VII 向下四度推進至 IV 再回到主和弦。',
    steps: [
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj', isBorrowed: false },
      { roman: '♭VII', rootDiatonicSteps: 6, rootSemitones: 10, quality: 'maj', isBorrowed: true, sourceLabel: '借自 Mixolydian' },
      { roman: 'IV', rootDiatonicSteps: 3, rootSemitones: 5, quality: 'maj', isBorrowed: false },
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj', isBorrowed: false },
    ],
  },
  {
    id: 'mi-phrygian',
    zhName: '神秘拿坡里滑落（I → ♭IImaj7 → I）',
    romanDisplay: 'Imaj7 - ♭IImaj7 - Imaj7',
    voiceLeadingNote: '整個大七和弦向上半音再半音滑回，極具高級電影感',
    description: '借自 Phrygian 的降二級大七和弦，短暫製造異國與懸疑張力，滑落回主和弦超級順耳。',
    steps: [
      { roman: 'Imaj7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7', isBorrowed: false },
      { roman: '♭IImaj7', rootDiatonicSteps: 1, rootSemitones: 1, quality: 'maj7', isBorrowed: true, sourceLabel: '借自 Phrygian' },
      { roman: 'Imaj7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7', isBorrowed: false },
    ],
  },
];

export interface ResolvedModalProgression {
  def: ModalInterchangeProgDef;
  tonic: string;
  chords: Array<{
    roman: string;
    symbol: string;
    midis: number[];
    isBorrowed: boolean;
    sourceLabel?: string;
  }>;
}

export function resolveModalProgression(
  tonic: string,
  progId: string,
  octave = 3,
): ResolvedModalProgression {
  const def = MODAL_INTERCHANGE_PROGRESSIONS.find((p) => p.id === progId);
  if (!def) throw new Error(`Unknown modal interchange progression: ${progId}`);

  const chords = def.steps.map((step) => {
    const rootName = transposeNoteName(tonic, step.rootDiatonicSteps, step.rootSemitones, true);
    const built = buildBasicChord(rootName, step.quality, 0, octave);
    return {
      roman: step.roman,
      symbol: built.symbol,
      midis: built.midis,
      isBorrowed: step.isBorrowed,
      sourceLabel: step.sourceLabel,
    };
  });

  return { def, tonic, chords };
}

export const MODAL_INTERCHANGE_RULES = [
  {
    num: '01',
    title: '必須是「同主音（Parallel）」借用',
    summary: 'C 大調要向「C 小調／C Dorian／C Lydian」借，不是向關係小調（A 小調）借！同主音才會帶出新的升降特徵音。',
  },
  {
    num: '02',
    title: '優先做「同功能（SD → SDM）」代換',
    summary: '把大調原本的下屬和弦（IV、ii）替換成小調的下屬和弦（iv、♭VI、iiø7），最自然、零突兀感。',
  },
  {
    num: '03',
    title: '留住共同音，走「6 → ♭6 → 5」半音下行',
    summary: '例如 F → Fm → C 裡面的 A → A♭ → G 半音下滑、主音 C 一路撐住，這就是聽感絲滑的秘密。',
  },
  {
    num: '04',
    title: '旋律要避開與借用音衝突的舊音',
    summary: '借用含 ♭6（A♭）的 Fm 時，該小節旋律不可停在原調還原 6 音（A），避免撞出刺耳半音衝突。',
  },
  {
    num: '05',
    title: '借 1～2 個和弦就「回家」，不變轉調',
    summary: '借完迅速接回原調主和弦 I（或 V7 → I）才叫調式互換；若連續多小節停留在小調不回大調 I，就會變成轉調。',
  },
];
