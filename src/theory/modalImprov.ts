import { buildBasicChord, type BasicChordQuality } from './chords';
import { mod12, noteToMidi, transposeNoteName } from './notes';

export type ImprovModeId = 'dorian' | 'lydian' | 'mixolydian' | 'phrygian';

export interface ModalImprovSpec {
  id: ImprovModeId;
  zhName: string;
  enName: string;
  vibeTag: string;
  accentHex: string;
  recommendedKey: 'D' | 'C' | 'G' | 'E';
  /** Full 7-note mode semitones & diatonic steps */
  scaleSemitones: number[];
  scaleDiatonicSteps: number[];
  /** 5-note safe pentatonic subset (semitone offsets from tonic) */
  pentatonicSemitones: number[];
  pentatonicLabel: string;
  /** Primary characteristic color tone semitone offset (highlighted coral!) */
  primaryColorSemitone: number;
  primaryColorDegree: string;
  /** Secondary passing tone semitone offset */
  secondaryToneSemitone: number;
  secondaryToneDegree: string;
  /** Zero-overlap Triad Pair strictly inside the mode */
  triadPair: {
    first: { diatonicSteps: number; semitones: number; quality: BasicChordQuality; roman: string };
    second: { diatonicSteps: number; semitones: number; quality: BasicChordQuality; roman: string };
    tip: string;
  };
  /** 2-chord Modal Vamp backing track (standard & modern quartal voicing!) */
  vamp: {
    chordA: {
      roman: string;
      rootDiatonicSteps: number;
      rootSemitones: number;
      quality: BasicChordQuality;
      pedalBass?: boolean;
    };
    chordB: {
      roman: string;
      rootDiatonicSteps: number;
      rootSemitones: number;
      quality: BasicChordQuality;
      pedalBass?: boolean; // e.g. D/C for C Lydian!
    };
    /** Modern quartal (4th-stack) 3-note voicings relative to tonic in octave 3 */
    quartalA: number[];
    quartalB: number[];
    vampDescription: string;
  };
  /** Tasty rhythmic demo lick (semitone offsets from tonic at octave 4 + beat timings in ms) */
  demoLick: Array<{ semitone: number; delayMs: number; duration: number }>;
  practiceSteps: string[];
}

export const MODAL_IMPROV_WORLDS: ModalImprovSpec[] = [
  {
    id: 'dorian',
    zhName: 'Dorian 都會爵士／Lo-Fi',
    enName: 'Dorian Modal Groove',
    vibeTag: '酷・微憂鬱但帶希望・全白鍵入門推薦 D',
    accentHex: '#a1a8ff',
    recommendedKey: 'D',
    scaleSemitones: [0, 2, 3, 5, 7, 9, 10],
    scaleDiatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    pentatonicSemitones: [0, 3, 5, 7, 10],
    pentatonicLabel: '小調五聲音階（1 - ♭3 - 4 - 5 - ♭7）',
    primaryColorSemitone: 9,
    primaryColorDegree: '♮6',
    secondaryToneSemitone: 2,
    secondaryToneDegree: '2',
    triadPair: {
      first: { diatonicSteps: 0, semitones: 0, quality: 'min', roman: 'i' },
      second: { diatonicSteps: 1, semitones: 2, quality: 'min', roman: 'ii' },
      tip: '交替拆彈 i 與 ii 兩個相鄰小三和弦（例：Dm ↔ Em），零重疊涵蓋 6 音且自動帶出 ♮6 靈魂味！',
    },
    vamp: {
      chordA: { roman: 'im7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'm7' },
      chordB: { roman: 'IV7', rootDiatonicSteps: 3, rootSemitones: 5, quality: '7' },
      quartalA: [0, 5, 10], // 1 - 4 - b7 (So What foundation!)
      quartalB: [2, 7, 12], // 2 - 5 - 8 (parallel quartal slide!)
      vampDescription: '最經典的 Santana / Miles Davis / City Pop 雙和弦循環：IV7 裡自然包含大六度 ♮6！',
    },
    demoLick: [
      { semitone: 0, delayMs: 0, duration: 0.35 },
      { semitone: 3, delayMs: 260, duration: 0.35 },
      { semitone: 5, delayMs: 520, duration: 0.45 },
      { semitone: 7, delayMs: 920, duration: 0.35 },
      { semitone: 9, delayMs: 1180, duration: 0.95 }, // Land on tasty ♮6!
      { semitone: 10, delayMs: 1950, duration: 0.3 },
      { semitone: 9, delayMs: 2220, duration: 0.3 },
      { semitone: 7, delayMs: 2480, duration: 0.8 },
    ],
    practiceSteps: [
      '按下「開始循環伴奏」，先只點藍紫色的「五聲安全網」隨意玩不同長短的節奏。',
      '在伴奏切到第二格和弦（IV7）的瞬間，刻意按住一顆珊瑚紅的 ♮6 特徵音長音，感受爵士酷味！',
      '切換到「Triad Pairs」塗層，把藍、紅兩組三和弦交替跳著拆彈，立刻聽出專業線條。',
    ],
  },
  {
    id: 'lydian',
    zhName: 'Lydian 夢幻電影配樂',
    enName: 'Lydian Cinematic Float',
    vibeTag: '最亮・無重力飄浮・電影升騰感',
    accentHex: '#cbef6c',
    recommendedKey: 'C',
    scaleSemitones: [0, 2, 4, 6, 7, 9, 11],
    scaleDiatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    pentatonicSemitones: [0, 2, 4, 7, 9],
    pentatonicLabel: '大調五聲音階（1 - 2 - 3 - 5 - 6）',
    primaryColorSemitone: 6,
    primaryColorDegree: '♯4',
    secondaryToneSemitone: 11,
    secondaryToneDegree: '7',
    triadPair: {
      first: { diatonicSteps: 0, semitones: 0, quality: 'maj', roman: 'I' },
      second: { diatonicSteps: 1, semitones: 2, quality: 'maj', roman: 'II' },
      tip: '夢幻王牌三和弦對：交替拆彈 I 與 II（例：C ↔ D），6 個音完全零重疊、怎麼彈都像史匹柏電影配樂！',
    },
    vamp: {
      chordA: { roman: 'Imaj7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7' },
      chordB: { roman: 'II / 1', rootDiatonicSteps: 1, rootSemitones: 2, quality: 'maj', pedalBass: true },
      quartalA: [0, 6, 11], // 1 - #4 - 7 (pure floating Lydian stack)
      quartalB: [2, 6, 11], // 2 - #4 - 7
      vampDescription: '低音穩穩壓住主音不動（Pedal Bass），上方在 I 與 II 大三和弦之間輕飄切換！',
    },
    demoLick: [
      { semitone: 0, delayMs: 0, duration: 0.4 },
      { semitone: 4, delayMs: 280, duration: 0.4 },
      { semitone: 7, delayMs: 560, duration: 0.45 },
      { semitone: 6, delayMs: 980, duration: 0.95 }, // Floating #4!
      { semitone: 9, delayMs: 1750, duration: 0.35 },
      { semitone: 11, delayMs: 2050, duration: 0.45 },
      { semitone: 14, delayMs: 2420, duration: 0.9 },
    ],
    practiceSteps: [
      '先感受低音固定不動（Pedal Bass）下，上方和弦在 I ↔ II/1 擺盪時的懸浮空間感。',
      '用大調五聲音階起句，再刻意滑進或停在珊瑚紅的 ♯4 特徵音上，製造夢幻亮點。',
      '切換「Triad Pairs」塗層，把 I 與 II 兩個大三和弦往上分解彈奏，立刻飛起來！',
    ],
  },
  {
    id: 'mixolydian',
    zhName: 'Mixolydian 藍調搖滾／Funk',
    enName: 'Mixolydian Groove Vamp',
    vibeTag: '灑脫・復古搖滾・Funk 律動感',
    accentHex: '#48f0c8',
    recommendedKey: 'G',
    scaleSemitones: [0, 2, 4, 5, 7, 9, 10],
    scaleDiatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    pentatonicSemitones: [0, 2, 4, 7, 9],
    pentatonicLabel: '大調五聲音階（1 - 2 - 3 - 5 - 6）',
    primaryColorSemitone: 10,
    primaryColorDegree: '♭7',
    secondaryToneSemitone: 5,
    secondaryToneDegree: '4',
    triadPair: {
      first: { diatonicSteps: 0, semitones: 0, quality: 'maj', roman: 'I' },
      second: { diatonicSteps: 6, semitones: 10, quality: 'maj', roman: '♭VII' },
      tip: '搖滾／Funk 必學三和弦對：交替拆彈 I 與 ♭VII（例：G ↔ F 或 C ↔ B♭），零重疊且律動超強！',
    },
    vamp: {
      chordA: { roman: 'I7', rootDiatonicSteps: 0, rootSemitones: 0, quality: '7' },
      chordB: { roman: '♭VII', rootDiatonicSteps: 6, rootSemitones: 10, quality: 'maj' },
      quartalA: [0, 5, 10], // 1 - 4 - b7
      quartalB: [2, 7, 10], // 2 - 5 - b7
      vampDescription: 'I7 與 ♭VII 來回擺盪，拿掉傳統導音的拘束感，最適合帶切分節奏的即興！',
    },
    demoLick: [
      { semitone: 7, delayMs: 0, duration: 0.3 },
      { semitone: 10, delayMs: 250, duration: 0.55 }, // Tasty b7!
      { semitone: 9, delayMs: 720, duration: 0.25 },
      { semitone: 7, delayMs: 960, duration: 0.35 },
      { semitone: 4, delayMs: 1280, duration: 0.35 },
      { semitone: 2, delayMs: 1580, duration: 0.3 },
      { semitone: 0, delayMs: 1860, duration: 0.8 },
    ],
    practiceSteps: [
      '開啟循環伴奏，試著用短促、有切分感的節奏彈奏大調五聲安全網。',
      '在樂句高點刻意重踩珊瑚紅的 ♭7 音，立刻帶出屬七藍調與 Funk 靈魂！',
      '用 Triad Pairs（I ↔ ♭VII）做上行與下行交替句型，超有搖滾吉他 solo 感。',
    ],
  },
  {
    id: 'phrygian',
    zhName: 'Phrygian 佛朗明哥／暗黑神秘',
    enName: 'Phrygian Spanish Drama',
    vibeTag: '異國・強烈半音張力・史詩反派感',
    accentHex: '#f2887b',
    recommendedKey: 'E',
    scaleSemitones: [0, 1, 3, 5, 7, 8, 10],
    scaleDiatonicSteps: [0, 1, 2, 3, 4, 5, 6],
    pentatonicSemitones: [0, 3, 5, 7, 10],
    pentatonicLabel: '小調五聲音階（1 - ♭3 - 4 - 5 - ♭7）',
    primaryColorSemitone: 1,
    primaryColorDegree: '♭2',
    secondaryToneSemitone: 8,
    secondaryToneDegree: '♭6',
    triadPair: {
      first: { diatonicSteps: 0, semitones: 0, quality: 'min', roman: 'i' },
      second: { diatonicSteps: 1, semitones: 1, quality: 'maj', roman: '♭II' },
      tip: '戲劇張力爆表的三和弦對：交替拆彈 i 與 ♭II（例：Em ↔ F 或 Cm ↔ D♭），半音交錯一秒西班牙！',
    },
    vamp: {
      chordA: { roman: 'im7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'm7' },
      chordB: { roman: '♭IImaj7', rootDiatonicSteps: 1, rootSemitones: 1, quality: 'maj7' },
      quartalA: [0, 5, 10], // 1 - 4 - b7
      quartalB: [1, 5, 8], // b2 - 4 - b6 (Phrygian shimmer)
      vampDescription: '西班牙佛朗明哥最核心的半音擺盪（i ↔ ♭II），極具戲劇與神話氛圍！',
    },
    demoLick: [
      { semitone: 0, delayMs: 0, duration: 0.35 },
      { semitone: 1, delayMs: 280, duration: 0.55 }, // Dramatic b2!
      { semitone: 3, delayMs: 740, duration: 0.3 },
      { semitone: 1, delayMs: 1000, duration: 0.45 },
      { semitone: 0, delayMs: 1420, duration: 0.7 },
      { semitone: 8, delayMs: 2050, duration: 0.35 },
      { semitone: 7, delayMs: 2380, duration: 0.85 },
    ],
    practiceSteps: [
      '啟動 i ↔ ♭IImaj7 循環伴奏，體會只差半音的暗黑壓迫張力。',
      '反覆把珊瑚紅的 ♭2 音向下半音滑回主音 1（♭2 → 1），這就是佛朗明哥最經典的語氣！',
      '切換 Triad Pairs（i ↔ ♭II）快速交替拆彈，感受電影配樂的史詩氣勢。',
    ],
  },
];

export interface ResolvedModalImprov {
  spec: ModalImprovSpec;
  tonic: string;
  scaleNotes: string[];
  /** All scale MIDIs across the upper playable improv range (C4..C6) */
  rootMidis: number[];
  pentatonicMidis: number[];
  primaryColorMidis: number[];
  secondaryToneMidis: number[];
  triadA: { symbol: string; roman: string; notes: string[]; midisInRange: number[]; sampleMidis: number[] };
  triadB: { symbol: string; roman: string; notes: string[]; midisInRange: number[]; sampleMidis: number[] };
  vampA: { symbol: string; roman: string; midis: number[]; quartalMidis: number[] };
  vampB: { symbol: string; roman: string; midis: number[]; quartalMidis: number[] };
  demoLickEvents: Array<{ midi: number; delayMs: number; duration: number }>;
}

export function resolveModalImprov(
  tonic: string,
  modeId: ImprovModeId,
): ResolvedModalImprov {
  const spec = MODAL_IMPROV_WORLDS.find((m) => m.id === modeId);
  if (!spec) throw new Error(`Unknown improv mode: ${modeId}`);

  const tonicMidi3 = noteToMidi(tonic, 3);
  const tonicMidi4 = noteToMidi(tonic, 4);
  const tonicPc = mod12(tonicMidi3);

  const scaleNotes = spec.scaleSemitones.map((semi, idx) =>
    transposeNoteName(tonic, spec.scaleDiatonicSteps[idx], semi, true),
  );

  // Collect keyboard MIDI highlights across the full 3-octave keyboard (48..84)
  const rootMidis: number[] = [];
  const pentatonicMidis: number[] = [];
  const primaryColorMidis: number[] = [];
  const secondaryToneMidis: number[] = [];

  const pentSet = new Set(spec.pentatonicSemitones);

  for (let m = 48; m <= 84; m++) {
    const rel = mod12(m - tonicPc);
    if (rel === 0) rootMidis.push(m);
    else if (rel === spec.primaryColorSemitone) primaryColorMidis.push(m);
    else if (rel === spec.secondaryToneSemitone) secondaryToneMidis.push(m);
    else if (pentSet.has(rel)) pentatonicMidis.push(m);
  }

  // Resolve Triad Pair
  const buildPairTriad = (
    item: ModalImprovSpec['triadPair']['first'],
  ) => {
    const tRoot = transposeNoteName(tonic, item.diatonicSteps, item.semitones, true);
    const built = buildBasicChord(tRoot, item.quality, 0, 4);
    const pcSet = new Set(built.midis.map((m) => mod12(m)));
    const midisInRange: number[] = [];
    for (let m = 48; m <= 84; m++) {
      if (pcSet.has(mod12(m))) midisInRange.push(m);
    }
    return {
      symbol: built.symbol,
      roman: item.roman,
      notes: built.notes,
      midisInRange,
      sampleMidis: built.midis,
    };
  };

  const triadA = buildPairTriad(spec.triadPair.first);
  const triadB = buildPairTriad(spec.triadPair.second);

  // Resolve 2-chord Vamp backing (octave 3, gentle warm register)
  const buildVampChord = (
    vc: ModalImprovSpec['vamp']['chordA'],
    quartalOffsets: number[],
  ) => {
    const cRoot = transposeNoteName(tonic, vc.rootDiatonicSteps, vc.rootSemitones, true);
    const built = buildBasicChord(cRoot, vc.quality, 0, 3);
    let midis = built.midis;
    let symbol = built.symbol;
    if (vc.pedalBass) {
      // Keep tonic bass in octave 3 and chord right above it (e.g. D/C)
      const upper = buildBasicChord(cRoot, vc.quality, 0, 3).midis.map((m) =>
        m <= tonicMidi3 ? m + 12 : m,
      );
      midis = [tonicMidi3, ...upper];
      symbol = `${built.symbol}/${tonic}`;
    }
    const quartalMidis = quartalOffsets.map((o) => tonicMidi3 + o);
    return {
      symbol,
      roman: vc.roman,
      midis,
      quartalMidis,
    };
  };

  const vampA = buildVampChord(spec.vamp.chordA, spec.vamp.quartalA);
  const vampB = buildVampChord(spec.vamp.chordB, spec.vamp.quartalB);

  const demoLickEvents = spec.demoLick.map((ev) => ({
    midi: tonicMidi4 + ev.semitone,
    delayMs: ev.delayMs,
    duration: ev.duration,
  }));

  return {
    spec,
    tonic,
    scaleNotes,
    rootMidis,
    pentatonicMidis,
    primaryColorMidis,
    secondaryToneMidis,
    triadA,
    triadB,
    vampA,
    vampB,
    demoLickEvents,
  };
}
