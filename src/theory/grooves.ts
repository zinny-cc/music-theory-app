export type TrackName = 'chord' | 'bass' | 'snare' | 'kick' | 'hat';

export interface GroovePattern {
  chord: boolean[]; // length 16 (1 e & a | 2 e & a | 3 e & a | 4 e & a)
  bass: boolean[];
  snare: boolean[];
  kick: boolean[];
  hat: boolean[];
}

export interface GenreGroovePreset {
  id: string;
  zhName: string;
  enName: string;
  defaultBpm: number;
  swingAmount: number; // 0 = straight, 0.34 = jazz swing, 0.14 = subtle lo-fi pocket
  chordStyle: 'normal' | 'staccato' | 'rolled';
  useRimshot?: boolean; // Bossa Nova & Lo-Fi soft rimshot!
  alternatingFifthBass?: boolean; // Bossa Nova 1 -> 5 bass pulse
  accentHex: string;
  vibeTag: string;
  secretTip: string;
  pattern: GroovePattern;
}

/** Helper to turn a 16-char pattern string ('x' = hit, '.' = rest) into boolean[16] */
function p(str: string): boolean[] {
  const cleaned = str.replace(/[^x.]/gi, '');
  if (cleaned.length !== 16) {
    throw new Error(`Pattern must have exactly 16 steps, got ${cleaned.length}: "${str}"`);
  }
  return [...cleaned].map((ch) => ch.toLowerCase() === 'x');
}

export const STEP_LABELS = [
  '1', 'e', '&', 'a',
  '2', 'e', '&', 'a',
  '3', 'e', '&', 'a',
  '4', 'e', '&', 'a',
] as const;

export const GENRE_GROOVES: GenreGroovePreset[] = [
  {
    id: 'pop-ballad',
    zhName: '流行抒情 (8-Beat)',
    enName: 'Pop Ballad',
    defaultBpm: 78,
    swingAmount: 0,
    chordStyle: 'normal',
    accentHex: '#a1a8ff',
    vibeTag: '穩重留白 · 1 / 2& / 4 抒情推動',
    secretTip: '右手在 1、2&、4 輕推和弦（3+3+2 骨架），搭配 2、4 拍溫暖小鼓，比每拍死敲更有呼吸感！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('x . . . | . . x . | . . . . | x . . .'),
      bass:  p('x . . . | . . . . | x . . . | . . . .'),
      snare: p('. . . . | x . . . | . . . . | x . . .'),
      kick:  p('x . . . | . . . . | x . x . | . . . .'),
      hat:   p('x . x . | x . x . | x . x . | x . x .'),
    },
  },
  {
    id: 'bossa-nova',
    zhName: '巴薩諾瓦 (Bossa Nova)',
    enName: 'Bossa Nova',
    defaultBpm: 122,
    swingAmount: 0,
    chordStyle: 'normal',
    useRimshot: true,
    alternatingFifthBass: true,
    accentHex: '#48f0c8',
    vibeTag: '巴西 Clave 切分 · 根五交替心跳低音',
    secretTip: '右手走經典 Bossa Clave（1, 2&, 4），左手低音固定 1(根) → 2&(五) → 3(根) → 4&(五) 輕輕搖擺！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('x . . . | . . x . | . . . . | x . . .'),
      bass:  p('x . . . | . . x . | x . . . | . . x .'),
      snare: p('x . . . | . . x . | . . . . | x . . .'),
      kick:  p('x . . . | . . x . | x . . . | . . x .'),
      hat:   p('x . x . | x . x . | x . x . | x . x .'),
    },
  },
  {
    id: 'jazz-swing',
    zhName: '爵士搖擺 (Jazz Swing)',
    enName: 'Jazz Swing Comping',
    defaultBpm: 126,
    swingAmount: 0.34,
    chordStyle: 'normal',
    useRimshot: true,
    accentHex: '#cbef6c',
    vibeTag: '2:1 搖擺三連音 · Charleston 1 & 2&',
    secretTip: '開啟 2:1 Swing 搖擺！右手用 Charleston 切分（拍 1 長音＋拍 2& 輕點），拍 3、4 留白給旋律呼吸！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('x . . . | . . x . | . . . . | . . . .'),
      bass:  p('x . . . | x . . . | x . . . | x . . .'),
      snare: p('. . . . | . . . . | . . . . | . . x .'),
      kick:  p('x . . . | . . . . | . . . . | . . . .'),
      hat:   p('x . . . | x . x . | x . . . | x . x .'),
    },
  },
  {
    id: 'funk-16',
    zhName: '放克切分 (Funk 16-Beat)',
    enName: 'Funk 16-Beat',
    defaultBpm: 106,
    swingAmount: 0.06,
    chordStyle: 'staccato',
    accentHex: '#f2887b',
    vibeTag: '16 分音符 e / a 切分 · 乾脆斷奏',
    secretTip: '善用「a」與「e」位置（如 1a、2&、3e、4&）短促抓彈（彈完馬上放開），搭清脆 2、4 拍小鼓超帶感！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('x . . x | . . x . | . x . . | x . x .'),
      bass:  p('x . . . | . . x . | x . . x | . . . .'),
      snare: p('. . . . | x . . . | . . . . | x . . .'),
      kick:  p('x . . . | . . . . | x . x . | . . . .'),
      hat:   p('x x x x | x x x x | x x x x | x x x x'),
    },
  },
  {
    id: 'lofi-neosoul',
    zhName: 'Lo-Fi / Neo-Soul',
    enName: 'Lo-Fi & Neo-Soul',
    defaultBpm: 80,
    swingAmount: 0.16,
    chordStyle: 'rolled',
    useRimshot: true,
    accentHex: '#a1a8ff',
    vibeTag: '微搖擺拖拍 · 延伸和弦滾奏搶拍',
    secretTip: '用 9 / 11 延伸和弦慢慢向上滾開（Rolled Chord），在 2a 與 4& 做微拖拍搶進，立刻有深夜 Lo-Fi 質感！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('x . . . | . . . x | . . . . | . . x .'),
      bass:  p('x . . . | . . . . | . . x . | . . . .'),
      snare: p('. . . . | x . . . | . . . . | x . . .'),
      kick:  p('x . . . | . . . x | . . x . | . . . .'),
      hat:   p('x . x . | x . x . | x . x . | x . x x'),
    },
  },
  {
    id: 'reggae-skank',
    zhName: '雷鬼反拍 (Reggae Skank)',
    enName: 'Reggae One-Drop',
    defaultBpm: 82,
    swingAmount: 0.12,
    chordStyle: 'staccato',
    useRimshot: true,
    accentHex: '#cbef6c',
    vibeTag: '正拍全空 · 只切反拍 & · 第 3 拍大鼓',
    secretTip: '右手只在 1&、2&、3&、4& 短促俐落切下去（Skank），且大鼓與小鼓集中在第 3 拍（One-Drop）！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('. . x . | . . x . | . . x . | . . x .'),
      bass:  p('x . . . | . . x . | x . . . | . . . .'),
      snare: p('. . . . | . . . . | x . . . | . . . .'),
      kick:  p('. . . . | . . . . | x . . . | . . . .'),
      hat:   p('x . x . | x . x . | x . x . | x . x .'),
    },
  },
  {
    id: 'reggaeton-tresillo',
    zhName: '拉丁／雷鬼頓 (3+3+2)',
    enName: 'Reggaeton / Tresillo',
    defaultBpm: 96,
    swingAmount: 0,
    chordStyle: 'staccato',
    accentHex: '#f2887b',
    vibeTag: '全球神曲 3+3+2 骨架 · 魔性 Dembow 小鼓',
    secretTip: '大鼓四拍穩踩，小鼓咬在「1a、2&、3a、4&」——就是那個讓全身忍不住跟著點頭的 Dembow 魔性律動！',
    pattern: {
      //         1 e & a | 2 e & a | 3 e & a | 4 e & a
      chord: p('x . . . | . . x . | . . . . | x . . .'),
      bass:  p('x . . . | . . x . | x . . . | . . x .'),
      snare: p('. . . x | . . x . | . . . x | . . x .'),
      kick:  p('x . . . | x . . . | x . . . | x . . .'),
      hat:   p('x . x . | x . x . | x . x . | x . x .'),
    },
  },
];

export interface GrooveChordLoop {
  id: string;
  label: string;
  chords: Array<{ symbol: string; bassMidi: number; fifthMidi: number; chordMidis: number[] }>;
}

/** 4 rich chord loops so users hear the EXACT SAME chords transform across all 7 genres! */
export const GROOVE_CHORD_LOOPS: GrooveChordLoop[] = [
  {
    id: 'jazz-251',
    label: '爵士二五一（Dm9 → G13 → Cmaj9 → A7）',
    chords: [
      { symbol: 'Dm9', bassMidi: 38, fifthMidi: 45, chordMidis: [53, 57, 60, 64] },
      { symbol: 'G13', bassMidi: 43, fifthMidi: 38, chordMidis: [53, 57, 59, 64] },
      { symbol: 'Cmaj9', bassMidi: 36, fifthMidi: 43, chordMidis: [52, 55, 59, 62] },
      { symbol: 'A7', bassMidi: 45, fifthMidi: 40, chordMidis: [52, 55, 57, 61] },
    ],
  },
  {
    id: 'pop-axis',
    label: '流行萬用四和弦（C → G → Am7 → Fmaj7）',
    chords: [
      { symbol: 'C', bassMidi: 36, fifthMidi: 43, chordMidis: [52, 55, 60, 64] },
      { symbol: 'G', bassMidi: 43, fifthMidi: 38, chordMidis: [50, 55, 59, 62] },
      { symbol: 'Am7', bassMidi: 45, fifthMidi: 40, chordMidis: [52, 55, 57, 60] },
      { symbol: 'Fmaj7', bassMidi: 41, fifthMidi: 36, chordMidis: [52, 53, 57, 60] },
    ],
  },
  {
    id: 'modal-iv',
    label: '催淚調式互換（C → C7 → F → Fm）',
    chords: [
      { symbol: 'C', bassMidi: 36, fifthMidi: 43, chordMidis: [52, 55, 60] },
      { symbol: 'C7', bassMidi: 36, fifthMidi: 43, chordMidis: [52, 55, 58, 60] },
      { symbol: 'F', bassMidi: 41, fifthMidi: 36, chordMidis: [53, 57, 60] },
      { symbol: 'Fm', bassMidi: 41, fifthMidi: 36, chordMidis: [53, 56, 60] },
    ],
  },
  {
    id: 'dorian-vamp',
    label: '都會 Dorian 雙和弦（Dm9 ↔ G9）',
    chords: [
      { symbol: 'Dm9', bassMidi: 38, fifthMidi: 45, chordMidis: [53, 57, 60, 64] },
      { symbol: 'G9', bassMidi: 43, fifthMidi: 38, chordMidis: [53, 57, 59, 62] },
      { symbol: 'Dm9', bassMidi: 38, fifthMidi: 45, chordMidis: [53, 57, 60, 64] },
      { symbol: 'G9', bassMidi: 43, fifthMidi: 38, chordMidis: [53, 57, 59, 62] },
    ],
  },
];
