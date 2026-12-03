import { mod12, noteNameToPitchClass, noteToMidi, transposeNoteName } from './notes';

export type BasicChordQuality =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'sus2'
  | 'sus4'
  | 'maj7'
  | '7'
  | 'm7'
  | 'mMaj7'
  | 'm7b5'
  | 'dim7';

export interface BasicChordDef {
  quality: BasicChordQuality;
  suffix: string;
  zhName: string;
  enName: string;
  isSeventh: boolean;
  degrees: string[];
  semitones: number[];
  diatonicSteps: number[];
}

export const BASIC_CHORDS: Record<BasicChordQuality, BasicChordDef> = {
  maj: {
    quality: 'maj',
    suffix: '',
    zhName: '大三和弦',
    enName: 'Major Triad',
    isSeventh: false,
    degrees: ['1', '3', '5'],
    semitones: [0, 4, 7],
    diatonicSteps: [0, 2, 4],
  },
  min: {
    quality: 'min',
    suffix: 'm',
    zhName: '小三和弦',
    enName: 'Minor Triad',
    isSeventh: false,
    degrees: ['1', 'b3', '5'],
    semitones: [0, 3, 7],
    diatonicSteps: [0, 2, 4],
  },
  dim: {
    quality: 'dim',
    suffix: '°',
    zhName: '減三和弦',
    enName: 'Diminished Triad',
    isSeventh: false,
    degrees: ['1', 'b3', 'b5'],
    semitones: [0, 3, 6],
    diatonicSteps: [0, 2, 4],
  },
  aug: {
    quality: 'aug',
    suffix: '+',
    zhName: '增三和弦',
    enName: 'Augmented Triad',
    isSeventh: false,
    degrees: ['1', '3', '#5'],
    semitones: [0, 4, 8],
    diatonicSteps: [0, 2, 4],
  },
  sus2: {
    quality: 'sus2',
    suffix: 'sus2',
    zhName: '掛二和弦',
    enName: 'Suspended 2nd',
    isSeventh: false,
    degrees: ['1', '2', '5'],
    semitones: [0, 2, 7],
    diatonicSteps: [0, 1, 4],
  },
  sus4: {
    quality: 'sus4',
    suffix: 'sus4',
    zhName: '掛四和弦',
    enName: 'Suspended 4th',
    isSeventh: false,
    degrees: ['1', '4', '5'],
    semitones: [0, 5, 7],
    diatonicSteps: [0, 3, 4],
  },
  maj7: {
    quality: 'maj7',
    suffix: 'maj7',
    zhName: '大七和弦',
    enName: 'Major 7th',
    isSeventh: true,
    degrees: ['1', '3', '5', '7'],
    semitones: [0, 4, 7, 11],
    diatonicSteps: [0, 2, 4, 6],
  },
  '7': {
    quality: '7',
    suffix: '7',
    zhName: '屬七和弦',
    enName: 'Dominant 7th',
    isSeventh: true,
    degrees: ['1', '3', '5', 'b7'],
    semitones: [0, 4, 7, 10],
    diatonicSteps: [0, 2, 4, 6],
  },
  m7: {
    quality: 'm7',
    suffix: 'm7',
    zhName: '小七和弦',
    enName: 'Minor 7th',
    isSeventh: true,
    degrees: ['1', 'b3', '5', 'b7'],
    semitones: [0, 3, 7, 10],
    diatonicSteps: [0, 2, 4, 6],
  },
  mMaj7: {
    quality: 'mMaj7',
    suffix: 'm(maj7)',
    zhName: '小大七和弦',
    enName: 'Minor Major 7th',
    isSeventh: true,
    degrees: ['1', 'b3', '5', '7'],
    semitones: [0, 3, 7, 11],
    diatonicSteps: [0, 2, 4, 6],
  },
  m7b5: {
    quality: 'm7b5',
    suffix: 'm7b5',
    zhName: '半減七和弦',
    enName: 'Half-Diminished 7th',
    isSeventh: true,
    degrees: ['1', 'b3', 'b5', 'b7'],
    semitones: [0, 3, 6, 10],
    diatonicSteps: [0, 2, 4, 6],
  },
  dim7: {
    quality: 'dim7',
    suffix: 'dim7',
    zhName: '減七和弦',
    enName: 'Diminished 7th',
    isSeventh: true,
    degrees: ['1', 'b3', 'b5', 'bb7'],
    semitones: [0, 3, 6, 9],
    diatonicSteps: [0, 2, 4, 6],
  },
};

export interface BuiltBasicChord {
  rootName: string;
  quality: BasicChordQuality;
  inversion: number; // 0 = root, 1 = 1st, 2 = 2nd, 3 = 3rd (7th chords)
  symbol: string;
  slashSymbol: string;
  inversionZh: string;
  notes: string[];
  midis: number[];
  bassNote: string;
}

const INVERSION_LABELS = ['原位 (Root)', '第一轉位 (1st Inv.)', '第二轉位 (2nd Inv.)', '第三轉位 (3rd Inv.)'];

export function buildBasicChord(
  rootName: string,
  quality: BasicChordQuality,
  inversion = 0,
  octave = 4,
): BuiltBasicChord {
  const def = BASIC_CHORDS[quality];
  const maxInv = def.semitones.length - 1;
  const inv = Math.max(0, Math.min(inversion, maxInv));
  const rootMidi = noteToMidi(rootName, octave);

  const rootPosNotes = def.semitones.map((semi, i) =>
    transposeNoteName(rootName, def.diatonicSteps[i], semi, true),
  );
  const rootPosMidis = def.semitones.map((semi) => rootMidi + semi);

  // Rotate notes and lift wrapped notes up one octave
  const notes = [...rootPosNotes.slice(inv), ...rootPosNotes.slice(0, inv)];
  const midis = [
    ...rootPosMidis.slice(inv),
    ...rootPosMidis.slice(0, inv).map((m) => m + 12),
  ];

  // Keep voicing comfortably centered on a 3-octave C3-C6 piano
  const shiftedMidis = midis[midis.length - 1] > 84 ? midis.map((m) => m - 12) : midis;

  const symbol = `${rootName}${def.suffix}`;
  const bassNote = notes[0];
  const slashSymbol = inv === 0 ? symbol : `${symbol}/${bassNote}`;

  return {
    rootName,
    quality,
    inversion: inv,
    symbol,
    slashSymbol,
    inversionZh: INVERSION_LABELS[inv],
    notes,
    midis: shiftedMidis,
    bassNote,
  };
}

// ============================================================================
// EXTENDED CHORDS (7th / 9th / 11th / 13th) + TRIAD-STACKING DECOMPOSITIONS
// ============================================================================

export type ExtensionGroup = '7' | '9' | '11' | '13';

export type LowerPartType = 'root' | BasicChordQuality;

export interface SubChordSpec {
  rootDiatonicSteps: number;
  rootSemitones: number; // exact semitone offset from main root
  quality: LowerPartType;
}

export interface ExtraExtensionSpec {
  degree: string; // e.g. '9', 'b9', '#9', '11', '#11', '13'
  diatonicSteps: number;
  semitones: number;
}

export interface ExtendedChordRecipe {
  id: string;
  extensionGroup: ExtensionGroup;
  suffix: string;
  zhName: string;
  enName: string;
  degrees: string[];
  semitones: number[]; // ascending voicing intervals from root
  diatonicSteps: number[];
  formulaLabel: string; // e.g. "1 + iii", "1 + iii (+9)", "1 + ♭III (+9, 11)", "1 + iii + ii"
  lower: SubChordSpec;
  upper: SubChordSpec;
  extraExtensions?: ExtraExtensionSpec[];
  /** When the extra extensions themselves form a clean triad (all 13th chords: ii or II) */
  extraTriadQuality?: 'min' | 'maj';
  /** Degrees contributed by the core upper triad (always 3-5-7 family!) */
  upperColorDegrees: string;
  /** Template describing how root + upper triad + extra extensions form the full chord */
  colorNoteTemplate: string;
  altFormulaNote?: string;
  voicingTip: string;
}

export const EXTENSION_GROUP_LABELS: Record<ExtensionGroup, string> = {
  '7': '7 度音和弦',
  '9': '9 度音和弦',
  '11': '11 度音和弦',
  '13': '13 度音和弦',
};

export const EXTENDED_CHORD_RECIPES: ExtendedChordRecipe[] = [
  // ==================== 7th Chords (1 + 3 = 4 notes, ZERO overlap) ====================
  {
    id: 'maj7',
    extensionGroup: '7',
    suffix: 'maj7',
    zhName: '大七和弦',
    enName: 'Major 7th',
    degrees: ['1', '3', '5', '7'],
    semitones: [0, 4, 7, 11],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: '1 + iii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    upperColorDegrees: '3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root}，零重疊構成完整 {full}',
    altFormulaNote: '斜線速記：{upper}/{root}（左手彈單音 {root}，右手彈小三和弦 {upper}）',
    voicingTip: '左手單按根音、右手按三音起的小三和弦，4 個音完全不重疊、音色立刻清透柔美。',
  },
  {
    id: '7',
    extensionGroup: '7',
    suffix: '7',
    zhName: '屬七和弦',
    enName: 'Dominant 7th',
    degrees: ['1', '3', '5', 'b7'],
    semitones: [0, 4, 7, 10],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: '1 + iii°',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root}，減三和弦直接帶出屬七三全音張力',
    altFormulaNote: '斜線速記：{upper}/{root}（左手單音 {root}，右手減三和弦 {upper}）',
    voicingTip: '左手彈根音，右手彈三音起的減三和弦，4 個音零重疊且張力十足。',
  },
  {
    id: 'm7',
    extensionGroup: '7',
    suffix: 'm7',
    zhName: '小七和弦',
    enName: 'Minor 7th',
    degrees: ['1', 'b3', '5', 'b7'],
    semitones: [0, 3, 7, 10],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: '1 + ♭III',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'maj' },
    upperColorDegrees: '♭3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root}，零重疊構成完整 {full}',
    altFormulaNote: '斜線速記：{upper}/{root}（例：Gm7 = G + B♭、Am7 = A + C、Cm7 = C + E♭）',
    voicingTip: '左手按根音、右手直接彈上方小三度（關係大調）的大三和弦，最省力的小七實戰按法！',
  },
  {
    id: 'mMaj7',
    extensionGroup: '7',
    suffix: 'm(maj7)',
    zhName: '小大七和弦',
    enName: 'Minor Major 7th',
    degrees: ['1', 'b3', '5', '7'],
    semitones: [0, 3, 7, 11],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: '1 + ♭III+',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'aug' },
    upperColorDegrees: '♭3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root}，增三和弦營造神秘懸疑的小大七色彩',
    altFormulaNote: '斜線速記：{upper}/{root}，常見於和聲／旋律小調一級與 007 電影結尾',
    voicingTip: '左手按根音、右手按 ♭3 音起的增三和弦，立刻呈現戲劇張力。',
  },
  {
    id: 'm7b5',
    extensionGroup: '7',
    suffix: 'm7b5',
    zhName: '半減七和弦 (ø7)',
    enName: 'Half-Diminished 7th',
    degrees: ['1', 'b3', 'b5', 'b7'],
    semitones: [0, 3, 6, 10],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: '1 + ♭iii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'min' },
    upperColorDegrees: '♭3 - ♭5 - ♭7',
    colorNoteTemplate: '搭上根音 {root}，上方小三度的小三和弦直接拼出半減七',
    altFormulaNote: '斜線速記：{upper}/{root}（例：Bm7b5 = B + Dm、Cm7b5 = C + E♭m）',
    voicingTip: '小調 iiø7 - V7 - i 必備；左手按根音、右手直接抓上方小三度的小三和弦！',
  },
  {
    id: 'dim7',
    extensionGroup: '7',
    suffix: 'dim7',
    zhName: '減七和弦',
    enName: 'Diminished 7th',
    degrees: ['1', 'b3', 'b5', 'bb7'],
    semitones: [0, 3, 6, 9],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: '1 + ♭iii°',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'dim' },
    upperColorDegrees: '♭3 - ♭5 - ♭♭7',
    colorNoteTemplate: '搭上根音 {root}，全由小三度對稱堆疊成減七和弦',
    altFormulaNote: '完全對稱！每相鄰兩音皆隔小三度（3 半音），四個轉位都是減七和弦。',
    voicingTip: '左手按根音、右手按上方小三度的減三和弦，全宇宙只有 3 組不同音高的減七和弦。',
  },

  // ==================== 9th Chords (1 + 3 + 1 = 5 notes, ZERO overlap) ====================
  {
    id: 'maj9',
    extensionGroup: '9',
    suffix: 'maj9',
    zhName: '大九和弦',
    enName: 'Major 9th',
    degrees: ['1', '3', '5', '7', '9'],
    semitones: [0, 4, 7, 11, 14],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: '1 + iii (+9)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    extraExtensions: [{ degree: '9', diatonicSteps: 1, semitones: 14 }],
    upperColorDegrees: '3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root} 與上方 9 音 {extraNotes}，構成完整 {full}',
    altFormulaNote: '右手把 {upper} 加上 9 音 {extraNotes} 正好等於小七和弦（例：Cmaj9 = C + Em7）',
    voicingTip: '沿用大七拆解「{root} + {upper}」，頂端多加一顆 9 音 {extraNotes} 就完成！',
  },
  {
    id: '9',
    extensionGroup: '9',
    suffix: '9',
    zhName: '屬九和弦',
    enName: 'Dominant 9th',
    degrees: ['1', '3', '5', 'b7', '9'],
    semitones: [0, 4, 7, 10, 14],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: '1 + iii° (+9)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [{ degree: '9', diatonicSteps: 1, semitones: 14 }],
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與 9 音 {extraNotes}，形成屬九和弦色彩',
    altFormulaNote: '右手 {upper} 加上 9 音 {extraNotes} 正好等於半減七和弦（例：C9 = C + Em7b5）',
    voicingTip: '沿用屬七拆解「{root} + {upper}」，再補上頂端 9 音 {extraNotes}，Funk 與 R&B 超好用！',
  },
  {
    id: 'm9',
    extensionGroup: '9',
    suffix: 'm9',
    zhName: '小九和弦',
    enName: 'Minor 9th',
    degrees: ['1', 'b3', '5', 'b7', '9'],
    semitones: [0, 3, 7, 10, 14],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: '1 + ♭III (+9)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'maj' },
    extraExtensions: [{ degree: '9', diatonicSteps: 1, semitones: 14 }],
    upperColorDegrees: '♭3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與 9 音 {extraNotes}，形成小九和弦色彩',
    altFormulaNote: '右手 {upper} 加上 9 音 {extraNotes} 正好等於大七和弦（例：Cm9 = C + E♭maj7）',
    voicingTip: '沿用小七拆解「{root} + {upper}」，順手加上 9 音 {extraNotes} 就是 Lo-Fi／City Pop 經典聲響！',
  },
  {
    id: 'mMaj9',
    extensionGroup: '9',
    suffix: 'm(maj9)',
    zhName: '小大九和弦',
    enName: 'Minor Major 9th',
    degrees: ['1', 'b3', '5', '7', '9'],
    semitones: [0, 3, 7, 11, 14],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: '1 + ♭III+ (+9)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'aug' },
    extraExtensions: [{ degree: '9', diatonicSteps: 1, semitones: 14 }],
    upperColorDegrees: '♭3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root} 與 9 音 {extraNotes}，構成電影感小大九和弦',
    altFormulaNote: '在 {root} + {upper} 的小大七結構上補入 9 音 {extraNotes}，柔和並加深神秘層次',
    voicingTip: '比起 m(maj7) 多了 9 音，讓大 7 音與主音的衝突柔和許多。',
  },
  {
    id: '7b9',
    extensionGroup: '9',
    suffix: '7b9',
    zhName: '屬七降九和弦',
    enName: 'Dominant 7 flat 9',
    degrees: ['1', '3', '5', 'b7', 'b9'],
    semitones: [0, 4, 7, 10, 13],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: '1 + iii° (+♭9)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [{ degree: '♭9', diatonicSteps: 1, semitones: 13 }],
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與 ♭9 音 {extraNotes}（右手合起來正好是三音減七和弦）',
    altFormulaNote: '若要直接帶出 ♭9 音 {extraNotes}，右手可直接按三音減七（例：C7♭9 = C + Edim7，或視聲部用 {extraNotes}dim）',
    voicingTip: '小調 V7 → i 最具張力的屬和弦，♭9 音 {extraNotes} 自然下行半音解決到目標和弦 5 音。',
  },
  {
    id: '7sharp9',
    extensionGroup: '9',
    suffix: '7#9',
    zhName: '屬七升九和弦',
    enName: 'Dominant 7 sharp 9',
    degrees: ['1', '3', '5', 'b7', '#9'],
    semitones: [0, 4, 7, 10, 15],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: '1 + iii° (+♯9)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [{ degree: '♯9', diatonicSteps: 1, semitones: 15 }],
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與 ♯9 音 {extraNotes}，形成藍調搖滾 Hendrix 色彩',
    altFormulaNote: '同時包含大三音與同音異名小三音 ♯9（{extraNotes}），把 {extraNotes} 放最高音最對味',
    voicingTip: '沿用屬七「{root} + {upper}」並在高音部加上 ♯9 音 {extraNotes}，5 音完全零重疊！',
  },

  // ==================== 11th Chords (1 + 3 + 2 = 6 notes, ZERO overlap) ====================
  {
    id: 'm11',
    extensionGroup: '11',
    suffix: 'm11',
    zhName: '小十一和弦',
    enName: 'Minor 11th',
    degrees: ['1', 'b3', '5', 'b7', '9', '11'],
    semitones: [0, 3, 7, 10, 14, 17],
    diatonicSteps: [0, 2, 4, 6, 1, 3],
    formulaLabel: '1 + ♭III (+9, 11)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'maj' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '11', diatonicSteps: 3, semitones: 17 },
    ],
    upperColorDegrees: '♭3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與上方 9、11 音 {extraNotes}，構成完整 {full}',
    altFormulaNote: '雙三和弦速記：也可拆成「小三和弦 + 下方全音大三和弦」（例：Cm11 = Cm + B♭）',
    voicingTip: '沿用小七骨架「{root} + {upper}」再往上補 9、11 音 {extraNotes}；雙手也能拆成 Cm + B♭ 輕鬆滿配！',
  },
  {
    id: '11',
    extensionGroup: '11',
    suffix: '11',
    zhName: '屬十一和弦',
    enName: 'Dominant 11th',
    degrees: ['1', '3', '5', 'b7', '9', '11'],
    semitones: [0, 4, 7, 10, 14, 17],
    diatonicSteps: [0, 2, 4, 6, 1, 3],
    formulaLabel: '1 + iii° (+9, 11)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '11', diatonicSteps: 3, semitones: 17 },
    ],
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與 9、11 音 {extraNotes}（實戰常省大 3 音改彈 ♭VII/{root}）',
    altFormulaNote: '流行／福音常見簡化：省略大 3 音變成斜線和弦 ♭VII/{root}（例：B♭/C = C9sus4）',
    voicingTip: '自然 11 音容易與大 3 音衝突，實戰上常省略 3 音彈成 9sus4 聲響。',
  },
  {
    id: 'maj9sharp11',
    extensionGroup: '11',
    suffix: 'maj9#11',
    zhName: '大九升十一和弦',
    enName: 'Major 9 sharp 11',
    degrees: ['1', '3', '5', '7', '9', '#11'],
    semitones: [0, 4, 7, 11, 14, 18],
    diatonicSteps: [0, 2, 4, 6, 1, 3],
    formulaLabel: '1 + iii (+9, ♯11)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '♯11', diatonicSteps: 3, semitones: 18 },
    ],
    upperColorDegrees: '3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root} 與 9、♯11 音 {extraNotes}，展現夢幻 Lydian 色彩',
    altFormulaNote: '雙三和弦速記：也可拆成「大三和弦 + 下方半音小三和弦」（例：Cmaj9♯11 = C + Bm）',
    voicingTip: '沿用大七「{root} + {upper}」並補上 9、♯11 音 {extraNotes}，♯11 化解衝突、音色極度清透！',
  },
  {
    id: 'maj11',
    extensionGroup: '11',
    suffix: 'maj11',
    zhName: '大十一和弦',
    enName: 'Major 11th',
    degrees: ['1', '3', '5', '7', '9', '11'],
    semitones: [0, 4, 7, 11, 14, 17],
    diatonicSteps: [0, 2, 4, 6, 1, 3],
    formulaLabel: '1 + iii (+9, 11)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '11', diatonicSteps: 3, semitones: 17 },
    ],
    upperColorDegrees: '3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root} 與 9、11 音 {extraNotes}，構成理論完整大十一和弦',
    altFormulaNote: '實戰上因自然 11 音會與大 3 音衝突，較常改用 maj9♯11 或省略 3 音',
    voicingTip: '若保留大 3 音，彈奏時務必將頂端 11 音保持在高八度。',
  },
  {
    id: '9sharp11',
    extensionGroup: '11',
    suffix: '9#11',
    zhName: '屬九升十一和弦',
    enName: 'Dominant 9 sharp 11',
    degrees: ['1', '3', '5', 'b7', '9', '#11'],
    semitones: [0, 4, 7, 10, 14, 18],
    diatonicSteps: [0, 2, 4, 6, 1, 3],
    formulaLabel: '1 + iii° (+9, ♯11)',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '♯11', diatonicSteps: 3, semitones: 18 },
    ],
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與 9、♯11 音 {extraNotes}，對應 Lydian Dominant 色彩',
    altFormulaNote: '雙三和弦速記：也可拆成「大三和弦 + 下方全音增三和弦」（例：C9♯11 = C + B♭+）',
    voicingTip: '帶有爵士與融合樂的微醺漂浮感，極常用於三全音代理屬和弦。',
  },

  // ==================== 13th Chords (1 + 3 + 3 = 7 notes, ZERO overlap! Extra 3 notes form ii / II triad!) ====================
  {
    id: 'maj13',
    extensionGroup: '13',
    suffix: 'maj13',
    zhName: '大十三和弦',
    enName: 'Major 13th',
    degrees: ['1', '3', '5', '7', '9', '11', '13'],
    semitones: [0, 4, 7, 11, 14, 17, 21],
    diatonicSteps: [0, 2, 4, 6, 1, 3, 5],
    formulaLabel: '1 + iii + ii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '11', diatonicSteps: 3, semitones: 17 },
      { degree: '13', diatonicSteps: 5, semitones: 21 },
    ],
    extraTriadQuality: 'min',
    upperColorDegrees: '3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root} 與頂層三和弦 {extraLabel}（{extraNotes}＝9-11-13），涵蓋完整 7 音',
    altFormulaNote: '也可簡記為 {root}maj7 + {extraLabel}；實際彈奏時常省略避免音 11 與 5 音',
    voicingTip: '沿用大七「{root} + {upper}」，上方再疊一個全音上的小三和弦 {extraLabel}（9-11-13）就湊齊全部 7 音！',
  },
  {
    id: 'maj13sharp11',
    extensionGroup: '13',
    suffix: 'maj13#11',
    zhName: '大十三升十一和弦',
    enName: 'Major 13 sharp 11',
    degrees: ['1', '3', '5', '7', '9', '#11', '13'],
    semitones: [0, 4, 7, 11, 14, 18, 21],
    diatonicSteps: [0, 2, 4, 6, 1, 3, 5],
    formulaLabel: '1 + iii + II',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '♯11', diatonicSteps: 3, semitones: 18 },
      { degree: '13', diatonicSteps: 5, semitones: 21 },
    ],
    extraTriadQuality: 'maj',
    upperColorDegrees: '3 - 5 - maj7',
    colorNoteTemplate: '搭上根音 {root} 與頂層大三和弦 {extraLabel}（{extraNotes}＝9-♯11-13），零避免音璀璨聲響',
    altFormulaNote: '爵士超級公式：{root}maj7 + {extraLabel}（左手大七＋右手上方全音大三和弦）',
    voicingTip: '沒有任何避免音！在「{root} + {upper}」之上疊加 {extraLabel} 大三和弦，7 音全彈極度華麗。',
  },
  {
    id: '13',
    extensionGroup: '13',
    suffix: '13',
    zhName: '屬十三和弦',
    enName: 'Dominant 13th',
    degrees: ['1', '3', '5', 'b7', '9', '11', '13'],
    semitones: [0, 4, 7, 10, 14, 17, 21],
    diatonicSteps: [0, 2, 4, 6, 1, 3, 5],
    formulaLabel: '1 + iii° + ii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '11', diatonicSteps: 3, semitones: 17 },
      { degree: '13', diatonicSteps: 5, semitones: 21 },
    ],
    extraTriadQuality: 'min',
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與頂層三和弦 {extraLabel}（{extraNotes}＝9-11-13），涵蓋 Mixolydian 全 7 音',
    altFormulaNote: '也可簡記為 {root}7 + {extraLabel}（實戰常省略 11 音，只留 1-3-♭7-9-13）',
    voicingTip: '沿用屬七「{root} + {upper}」，頂層直接加上方全音小三和弦 {extraLabel}！',
  },
  {
    id: '13sharp11',
    extensionGroup: '13',
    suffix: '13#11',
    zhName: '屬十三升十一和弦',
    enName: 'Dominant 13 sharp 11',
    degrees: ['1', '3', '5', 'b7', '9', '#11', '13'],
    semitones: [0, 4, 7, 10, 14, 18, 21],
    diatonicSteps: [0, 2, 4, 6, 1, 3, 5],
    formulaLabel: '1 + iii° + II',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '♯11', diatonicSteps: 3, semitones: 18 },
      { degree: '13', diatonicSteps: 5, semitones: 21 },
    ],
    extraTriadQuality: 'maj',
    upperColorDegrees: '3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與頂層大三和弦 {extraLabel}（{extraNotes}＝9-♯11-13），經典爵士上層結構',
    altFormulaNote: '超經典 Upper Structure：{root}7 + {extraLabel}（屬七＋上方全音大三和弦）',
    voicingTip: '沿用屬七「{root} + {upper}」，上方再疊 {extraLabel} 大三和弦，立刻彈出專業爵士屬和弦色彩！',
  },
  {
    id: 'm13',
    extensionGroup: '13',
    suffix: 'm13',
    zhName: '小十三和弦',
    enName: 'Minor 13th',
    degrees: ['1', 'b3', '5', 'b7', '9', '11', '13'],
    semitones: [0, 3, 7, 10, 14, 17, 21],
    diatonicSteps: [0, 2, 4, 6, 1, 3, 5],
    formulaLabel: '1 + ♭III + ii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'root' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'maj' },
    extraExtensions: [
      { degree: '9', diatonicSteps: 1, semitones: 14 },
      { degree: '11', diatonicSteps: 3, semitones: 17 },
      { degree: '13', diatonicSteps: 5, semitones: 21 },
    ],
    extraTriadQuality: 'min',
    upperColorDegrees: '♭3 - 5 - ♭7',
    colorNoteTemplate: '搭上根音 {root} 與頂層小三和弦 {extraLabel}（{extraNotes}＝9-11-13），涵蓋 Dorian 全 7 音',
    altFormulaNote: '也可簡記為 {root}m7 + {extraLabel}（現代爵士與 Neo-Soul 最愛小和弦）',
    voicingTip: '沿用小七「{root} + {upper}」，頂層加上全音上的小三和弦 {extraLabel}，7 個音完全零重疊！',
  },
];

export interface ResolvedSubChord {
  rootName: string;
  quality: LowerPartType;
  symbol: string;
  notes: string[];
  midis: number[];
}

export interface ResolvedExtraGroup {
  /** Short badge label: single note "D", pair "D·F", or triad symbol "Dm" / "D" */
  label: string;
  degreesLabel: string; // e.g. "9", "9, 11", "9, 11, 13"
  notes: string[];
  midis: number[];
  isTriad: boolean;
}

export interface ResolvedExtendedChord {
  recipe: ExtendedChordRecipe;
  rootName: string;
  fullSymbol: string;
  notes: string[];
  midis: number[];
  lower: ResolvedSubChord;
  upper: ResolvedSubChord;
  extra?: ResolvedExtraGroup;
  overlapMidis: number[];
  /** Clean unified formula: e.g. "C + Em", "G + Bb", "C + Em (+D)", "C + Eb (+D·F)", "C + Em + Dm" */
  decompositionText: string;
  colorNoteText: string;
  altNoteText?: string;
  voicingTipText: string;
}

export function getExtendedRecipeById(id: string): ExtendedChordRecipe {
  const found = EXTENDED_CHORD_RECIPES.find((r) => r.id === id);
  if (!found) throw new Error(`Unknown extended chord recipe: ${id}`);
  return found;
}

export function resolveExtendedChord(
  rootName: string,
  recipeId: string,
  baseOctave = 3,
): ResolvedExtendedChord {
  const recipe = getExtendedRecipeById(recipeId);
  const rootMidi = noteToMidi(rootName, baseOctave);

  const notes = recipe.semitones.map((semi, idx) =>
    transposeNoteName(rootName, recipe.diatonicSteps[idx], semi, true),
  );
  const midis = recipe.semitones.map((semi) => rootMidi + semi);

  const resolveSub = (spec: SubChordSpec): ResolvedSubChord => {
    const subRoot = transposeNoteName(
      rootName,
      spec.rootDiatonicSteps,
      mod12(spec.rootSemitones),
      true,
    );
    const subBaseMidi = rootMidi + spec.rootSemitones;

    if (spec.quality === 'root') {
      return {
        rootName: subRoot,
        quality: 'root',
        symbol: subRoot,
        notes: [subRoot],
        midis: [subBaseMidi],
      };
    }

    const def = BASIC_CHORDS[spec.quality];
    const subNotes = def.semitones.map((s, i) =>
      transposeNoteName(subRoot, def.diatonicSteps[i], s, true),
    );
    const subMidis = def.semitones.map((s) => subBaseMidi + s);

    return {
      rootName: subRoot,
      quality: spec.quality,
      symbol: `${subRoot}${def.suffix}`,
      notes: subNotes,
      midis: subMidis,
    };
  };

  const lower = resolveSub(recipe.lower);
  const upper = resolveSub(recipe.upper);

  let extra: ResolvedExtraGroup | undefined;
  if (recipe.extraExtensions && recipe.extraExtensions.length > 0) {
    const extNotes = recipe.extraExtensions.map((ext) =>
      transposeNoteName(rootName, ext.diatonicSteps, ext.semitones, true),
    );
    const extMidis = recipe.extraExtensions.map((ext) => rootMidi + ext.semitones);
    const degreesLabel = recipe.extraExtensions.map((e) => e.degree).join('·');
    const isTriad = Boolean(recipe.extraTriadQuality);
    const label = isTriad
      ? `${extNotes[0]}${recipe.extraTriadQuality === 'min' ? 'm' : ''}`
      : extNotes.join('·');

    extra = {
      label,
      degreesLabel,
      notes: extNotes,
      midis: extMidis,
      isTriad,
    };
  }

  // Check pairwise overlaps across lower, upper, and extra
  const seen = new Set<number>();
  const overlapMidis: number[] = [];
  for (const m of [...lower.midis, ...upper.midis, ...(extra ? extra.midis : [])]) {
    if (seen.has(m)) overlapMidis.push(m);
    else seen.add(m);
  }

  const fullSymbol = `${rootName}${recipe.suffix}`;
  const decompositionText = extra
    ? extra.isTriad
      ? `${lower.symbol} + ${upper.symbol} + ${extra.label}`
      : `${lower.symbol} + ${upper.symbol} (+${extra.label})`
    : `${lower.symbol} + ${upper.symbol}`;

  const extraNotesStr = extra ? extra.notes.join(' - ') : '';
  const fillTemplate = (tpl: string): string =>
    tpl
      .replace(/\{root\}/g, rootName)
      .replace(/\{full\}/g, fullSymbol)
      .replace(/\{lower\}/g, lower.symbol)
      .replace(/\{upper\}/g, upper.symbol)
      .replace(/\{extraLabel\}/g, extra?.label ?? '')
      .replace(/\{extraNotes\}/g, extraNotesStr);

  return {
    recipe,
    rootName,
    fullSymbol,
    notes,
    midis,
    lower,
    upper,
    extra,
    overlapMidis,
    decompositionText,
    colorNoteText: fillTemplate(recipe.colorNoteTemplate),
    altNoteText: recipe.altFormulaNote ? fillTemplate(recipe.altFormulaNote) : undefined,
    voicingTipText: fillTemplate(recipe.voicingTip),
  };
}

/** Utility for verification: compare two MIDI arrays by pitch-class sets */
export function pitchClassSet(midis: number[]): Set<number> {
  return new Set(midis.map((m) => mod12(m)));
}

export function noteNamesToPitchClassSet(notes: string[]): Set<number> {
  return new Set(notes.map((n) => noteNameToPitchClass(n)));
}
