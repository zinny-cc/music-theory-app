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

export interface SubChordSpec {
  rootDiatonicSteps: number;
  rootSemitones: number; // exact semitone offset from main root (can be >= 12 for upper voicing)
  quality: BasicChordQuality;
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
  formulaLabel: string; // e.g. "I + iii", "I + V", "Im + bVII", "Imaj7 + II"
  lower: SubChordSpec;
  upper: SubChordSpec;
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
  // ==================== 7th Chords ====================
  {
    id: 'maj7',
    extensionGroup: '7',
    suffix: 'maj7',
    zhName: '大七和弦',
    enName: 'Major 7th',
    degrees: ['1', '3', '5', '7'],
    semitones: [0, 4, 7, 11],
    diatonicSteps: [0, 2, 4, 6],
    formulaLabel: 'I + iii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'min' },
    altFormulaNote: '也可以想成：根音 + 三音起的小三和弦（例：C + Em）',
    voicingTip: '左手彈根音或 1-5，右手彈三音起的小三和弦，音色立刻清透柔美。',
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
    formulaLabel: 'I + iii°',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 4, quality: 'dim' },
    altFormulaNote: '上層的減三和弦正好包含 3 音與 b7 音的「三全音張力」',
    voicingTip: '屬七的關鍵導向音是 3 音與 b7 音（Guide Tones），5 音實戰常可省略。',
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
    formulaLabel: 'i + bIII',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'min' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'maj' },
    altFormulaNote: '根音 + 關係大調三和弦（例：Am7 = A + C、Cm7 = Cm + Eb）',
    voicingTip: '左手彈根音，右手直接彈上方小三度的大三和弦，最省力的小七配置！',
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
    formulaLabel: 'i + bIII+',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'min' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'aug' },
    altFormulaNote: '常見於和聲／旋律小調一級或電影懸疑結尾（007 經典和弦）',
    voicingTip: '小三和弦疊上 b3 音起的增三和弦，產生神秘戲劇張力。',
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
    formulaLabel: 'i° + biii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'dim' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'min' },
    altFormulaNote: '速記神技：左手根音 + 右手小三度上的小三和弦（例：Cm7b5 = C + Ebm）',
    voicingTip: '小調 iiø7 - V7 - i 必備；也等於「上方小三度小六和弦的轉位」。',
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
    formulaLabel: 'i° + biii°',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'dim' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 3, quality: 'dim' },
    altFormulaNote: '完全對稱！每相鄰兩音皆隔小三度（3 半音），四個轉位都是減七和弦。',
    voicingTip: '全宇宙只有 3 組不同音高的減七和弦，極適合當半音經過和弦。',
  },

  // ==================== 9th Chords ====================
  {
    id: 'maj9',
    extensionGroup: '9',
    suffix: 'maj9',
    zhName: '大九和弦',
    enName: 'Major 9th',
    degrees: ['1', '3', '5', '7', '9'],
    semitones: [0, 4, 7, 11, 14],
    diatonicSteps: [0, 2, 4, 6, 1],
    formulaLabel: 'I + V',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 4, rootSemitones: 7, quality: 'maj' },
    altFormulaNote: '也可看成 I + iii + V（C + Em + G），或根音 + iii7（C + Em7）',
    voicingTip: '只重疊一個 5 音！左手彈大三和弦、右手彈五音上方的大三和弦，華麗又好按。',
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
    formulaLabel: 'I + v',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 4, rootSemitones: 7, quality: 'min' },
    altFormulaNote: '亦可記為：根音 + 三音半減七（例：C9 = C + Em7b5）',
    voicingTip: 'Funk、R&B 與爵士靈魂色彩；實戰左手按 1-3-b7、右手按 5-9 或直接使用 v 小三和弦。',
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
    formulaLabel: 'i + v',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'min' },
    upper: { rootDiatonicSteps: 4, rootSemitones: 7, quality: 'min' },
    altFormulaNote: '也可記成：根音 + bIIImaj7（例：Cm9 = C + Ebmaj7）',
    voicingTip: '兩個小三和弦隔純五度疊加（Cm + Gm），是 Lo-Fi 與 City Pop 最愛和弦！',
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
    formulaLabel: 'i + V',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'min' },
    upper: { rootDiatonicSteps: 4, rootSemitones: 7, quality: 'maj' },
    altFormulaNote: '小調主和弦 + 屬大三和弦（例：Cm + G），極具電影結尾張力',
    voicingTip: '比起 m(maj7) 多了 9 音，讓 7 音與主音的衝突柔和許多。',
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
    formulaLabel: 'I + v°',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 4, rootSemitones: 7, quality: 'dim' },
    altFormulaNote: '爵士超實用速記：根音 + 三音減七和弦（例：C7b9 = C + Edim7）',
    voicingTip: '小調 V7 → i 最具戲劇張力的屬和弦，b9 音自然下行半音解決到目標和弦的 5 音。',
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
    formulaLabel: 'I7 + bIII',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: '7' },
    upper: { rootDiatonicSteps: 2, rootSemitones: 15, quality: 'maj' },
    altFormulaNote: '又稱 Hendrix Chord（同時包含大三音 3 與同音異名小三音 #9/b3）',
    voicingTip: '把 #9 放在高音部與低音部的 3 音拉開距離（大七／增八度），就能彈出經典藍調搖滾味！',
  },

  // ==================== 11th Chords ====================
  {
    id: 'm11',
    extensionGroup: '11',
    suffix: 'm11',
    zhName: '小十一和弦',
    enName: 'Minor 11th',
    degrees: ['1', 'b3', '5', 'b7', '9', '11'],
    semitones: [0, 3, 7, 10, 14, 17],
    diatonicSteps: [0, 2, 4, 6, 1, 3],
    formulaLabel: 'i + bVII',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'min' },
    upper: { rootDiatonicSteps: 6, rootSemitones: 10, quality: 'maj' },
    altFormulaNote: '零重疊音！左手小三和弦 + 右手下方全音大三和弦（例：Cm11 = Cm + Bb）',
    voicingTip: '所有 11 和弦中最自然和諧的一種，直接雙手各抓一個三和弦即可完成 6 音滿配。',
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
    formulaLabel: 'I + bVII',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 6, rootSemitones: 10, quality: 'maj' },
    altFormulaNote: '流行／福音超常見簡化：省略大 3 音變成斜線和弦 bVII / I（例：Bb/C = C9sus4）',
    voicingTip: '因為自然 11 音與大 3 音呈小九度衝突，實戰上常省去大 3 音彈成 9sus4 聲響。',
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
    formulaLabel: 'I + vii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 6, rootSemitones: 11, quality: 'min' },
    altFormulaNote: '零重疊音！左手大三和弦 + 右手下方半音小三和弦（例：Cmaj9#11 = C + Bm）',
    voicingTip: 'Lydian 色彩核心和弦！#11 化解了自然 11 音與大三音的衝突，清澈又開闊。',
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
    formulaLabel: 'I + vii°',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 6, rootSemitones: 11, quality: 'dim' },
    altFormulaNote: '理論完整結構為 I + vii°（例：C + B°）；實戰較常改用 maj9#11 或省去 3 音',
    voicingTip: '自然 11 音 (F) 與大 3 音 (E) 容易打架，若保留 3 音需將 11 音放在高八度。',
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
    formulaLabel: 'I + bVII+',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    upper: { rootDiatonicSteps: 6, rootSemitones: 10, quality: 'aug' },
    altFormulaNote: '零重疊音！對應 Lydian Dominant 音階（例：C9#11 = C + Bb+）',
    voicingTip: '帶有爵士與融合樂的微醺漂浮感，極常用於三全音代理屬和弦（bII7#11）。',
  },

  // ==================== 13th Chords ====================
  {
    id: 'maj13',
    extensionGroup: '13',
    suffix: 'maj13',
    zhName: '大十三和弦',
    enName: 'Major 13th',
    degrees: ['1', '3', '5', '7', '9', '11', '13'],
    semitones: [0, 4, 7, 11, 14, 17, 21],
    diatonicSteps: [0, 2, 4, 6, 1, 3, 5],
    formulaLabel: 'Imaj7 + ii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7' },
    upper: { rootDiatonicSteps: 1, rootSemitones: 14, quality: 'min' },
    altFormulaNote: '零重疊音！包含大調全 7 音（三和弦連拆：I + iii + ii，例：C + Em + Dm）',
    voicingTip: '實際彈奏時通常會省略避免音 11（與 3 音衝突）和 5 音，只留 1-3-7-9-13。',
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
    formulaLabel: 'Imaj7 + II',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7' },
    upper: { rootDiatonicSteps: 1, rootSemitones: 14, quality: 'maj' },
    altFormulaNote: '爵士超級公式！左手 Imaj7 + 右手上方大二度大三和弦（例：Cmaj7 + D）',
    voicingTip: '沒有任何避免音！7 個音全彈都極度璀璨寬廣，是終極 Lydian 大結局和弦。',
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
    formulaLabel: 'I7 + ii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: '7' },
    upper: { rootDiatonicSteps: 1, rootSemitones: 14, quality: 'min' },
    altFormulaNote: '完整 7 音＝Mixolydian 全音階（例：C13 = C7 + Dm；實戰省 11 音只彈 1-3-b7-9-13）',
    voicingTip: '爵士必學 Voicing：左手彈 1-b7（或 3-b7），右手按 3-13-9（如 E-A-D）立刻出味！',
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
    formulaLabel: 'I7 + II',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: '7' },
    upper: { rootDiatonicSteps: 1, rootSemitones: 14, quality: 'maj' },
    altFormulaNote: '超經典 Upper Structure Triad：左手屬七 (3-b7) + 右手全音上大三和弦（例：C7 + D）',
    voicingTip: '爵士鋼琴手最愛的屬和弦上層結構之一，直接記憶「屬七 + 上方全音大三和弦」。',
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
    formulaLabel: 'im7 + ii',
    lower: { rootDiatonicSteps: 0, rootSemitones: 0, quality: 'm7' },
    upper: { rootDiatonicSteps: 1, rootSemitones: 14, quality: 'min' },
    altFormulaNote: '等於 Dorian 全 7 音（三和弦連拆：i + bIII + ii，例：Cm + Eb + Dm）',
    voicingTip: '極具現代爵士與 Neo-Soul 質感，左手按 im7（或 1-b7-b3），右手彈上方全音小三和弦！',
  },
];

export interface ResolvedSubChord {
  rootName: string;
  quality: BasicChordQuality;
  symbol: string;
  notes: string[];
  midis: number[];
}

export interface ResolvedExtendedChord {
  recipe: ExtendedChordRecipe;
  rootName: string;
  fullSymbol: string;
  notes: string[];
  midis: number[];
  lower: ResolvedSubChord;
  upper: ResolvedSubChord;
  overlapMidis: number[];
  decompositionText: string; // e.g. "C + Em"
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
    const def = BASIC_CHORDS[spec.quality];
    const subBaseMidi = rootMidi + spec.rootSemitones;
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

  const lowerSet = new Set(lower.midis);
  const overlapMidis = upper.midis.filter((m) => lowerSet.has(m));

  return {
    recipe,
    rootName,
    fullSymbol: `${rootName}${recipe.suffix}`,
    notes,
    midis,
    lower,
    upper,
    overlapMidis,
    decompositionText: `${lower.symbol} + ${upper.symbol}`,
  };
}

/** Utility for verification: compare two MIDI arrays by pitch-class sets */
export function pitchClassSet(midis: number[]): Set<number> {
  return new Set(midis.map((m) => mod12(m)));
}

export function noteNamesToPitchClassSet(notes: string[]): Set<number> {
  return new Set(notes.map((n) => noteNameToPitchClass(n)));
}
