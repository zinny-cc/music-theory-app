import { buildBasicChord, type BasicChordQuality } from './chords';
import { mod12, noteNameToPitchClass, transposeNoteName } from './notes';

export interface SecondaryDominantSpec {
  id: string;
  roman: string; // e.g. 'V7 / IV'
  targetRoman: string; // e.g. 'IV'
  targetZh: string;
  /** Dominant chord root offset from key tonic */
  domRootDiatonicSteps: number;
  domRootSemitones: number;
  /** Target chord root offset from key tonic */
  targetRootDiatonicSteps: number;
  targetRootSemitones: number;
  targetQuality: BasicChordQuality;
  /** Replaced original diatonic chord label */
  originalDiatonicRoman: string;
  /** Explanation of the chromatic leading/pull tone added */
  chromaticPullNote: string;
  vibe: string;
  usageTip: string;
}

export const SECONDARY_DOMINANTS: SecondaryDominantSpec[] = [
  {
    id: 'V7-of-IV',
    roman: 'V7 / IV',
    targetRoman: 'IV',
    targetZh: '下屬大三和弦 (IV)',
    domRootDiatonicSteps: 0,
    domRootSemitones: 0,
    targetRootDiatonicSteps: 3,
    targetRootSemitones: 5,
    targetQuality: 'maj',
    originalDiatonicRoman: 'I',
    chromaticPullNote: '加入 ♭7 音（往下半音強烈吸向 IV 級的 3 音！）',
    vibe: '副歌起飛、溫暖推動、藍調律動',
    usageTip: '把主和弦 I 加上小七度變成 I7，瞬間產生往前衝進 IV 級的推力；後面常再接調式互換 iv 形成「I → V7/IV → IV → iv → I」神公式！',
  },
  {
    id: 'V7-of-V',
    roman: 'V7 / V',
    targetRoman: 'V',
    targetZh: '屬和弦 (V)',
    domRootDiatonicSteps: 1,
    domRootSemitones: 2,
    targetRootDiatonicSteps: 4,
    targetRootSemitones: 7,
    targetQuality: 'maj',
    originalDiatonicRoman: 'ii',
    chromaticPullNote: '把原調 4 音升半音成 ♯4（變成 V 級的臨時導音！）',
    vibe: '經典重屬推進、氣勢拉滿',
    usageTip: '俗稱「重屬和弦」（屬和弦的屬和弦）。把原本的小二級 ii 改成大屬七 II7，強烈推進到 V 級準備高潮解決！',
  },
  {
    id: 'V7-of-vi',
    roman: 'V7 / vi',
    targetRoman: 'vi',
    targetZh: '關係小調 (vi)',
    domRootDiatonicSteps: 2,
    domRootSemitones: 4,
    targetRootDiatonicSteps: 5,
    targetRootSemitones: 9,
    targetQuality: 'min',
    originalDiatonicRoman: 'iii',
    chromaticPullNote: '把原調 5 音升半音成 ♯5（變成 vi 級的臨時導音！）',
    vibe: '華語／日系抒情、深情揪心轉折',
    usageTip: '流行歌超高出鏡率！把原本溫和的 iii 換成帶強烈導音張力的 III7，如「C → E7 → Am → F」，情緒瞬間升溫。',
  },
  {
    id: 'V7-of-ii',
    roman: 'V7 / ii',
    targetRoman: 'ii',
    targetZh: '上主小和弦 (ii)',
    domRootDiatonicSteps: 5,
    domRootSemitones: 9,
    targetRootDiatonicSteps: 1,
    targetRootSemitones: 2,
    targetQuality: 'min',
    originalDiatonicRoman: 'vi',
    chromaticPullNote: '把原調主音 1 升半音成 ♯1（變成 ii 級的臨時導音！）',
    vibe: '爵士流暢轉折、五度循環啟動器',
    usageTip: '把原本的 vi 換成 VI7，啟動連續五度下行「VI7 → ii7 → V7 → Imaj7」，爵士與流行轉場超順手！',
  },
  {
    id: 'V7-of-iii',
    roman: 'V7 / iii',
    targetRoman: 'iii',
    targetZh: '中音小和弦 (iii)',
    domRootDiatonicSteps: 6,
    domRootSemitones: 11,
    targetRootDiatonicSteps: 2,
    targetRootSemitones: 4,
    targetQuality: 'min',
    originalDiatonicRoman: 'vii°',
    chromaticPullNote: '把原調 2、4 音升成 ♯2、♯4（帶出 iii 級的臨時導音 ♯2！）',
    vibe: '戲劇張力、浪漫拉升',
    usageTip: '把原本七級減和弦改造成大屬七 VII7，直接強力拉向 iii 級小三和弦（常見於日系動漫與爵士）。',
  },
];

export interface ResolvedSecondaryDominant {
  spec: SecondaryDominantSpec;
  tonic: string;
  domSymbol: string;
  domNotes: string[];
  domMidis: number[];
  targetSymbol: string;
  targetNotes: string[];
  targetMidis: number[];
  /** Non-diatonic chromatic notes inside the secondary dominant (the temporary leading/pull tones!) */
  chromaticMidis: number[];
  chromaticNotes: string[];
}

const MAJOR_PC_OFFSETS = new Set([0, 2, 4, 5, 7, 9, 11]);

export function resolveSecondaryDominant(
  tonic: string,
  specId: string,
  octave = 3,
): ResolvedSecondaryDominant {
  const spec = SECONDARY_DOMINANTS.find((s) => s.id === specId);
  if (!spec) throw new Error(`Unknown secondary dominant id: ${specId}`);

  const tonicPc = noteNameToPitchClass(tonic);
  const domRoot = transposeNoteName(tonic, spec.domRootDiatonicSteps, spec.domRootSemitones, true);
  const targetRoot = transposeNoteName(
    tonic,
    spec.targetRootDiatonicSteps,
    spec.targetRootSemitones,
    true,
  );

  const domChord = buildBasicChord(domRoot, '7', 0, octave);
  const targetChord = buildBasicChord(targetRoot, spec.targetQuality, 0, octave);

  const chromaticMidis: number[] = [];
  const chromaticNotes: string[] = [];
  domChord.midis.forEach((m, idx) => {
    const relPc = mod12(m - tonicPc);
    if (!MAJOR_PC_OFFSETS.has(relPc)) {
      chromaticMidis.push(m);
      chromaticNotes.push(domChord.notes[idx]);
    }
  });

  return {
    spec,
    tonic,
    domSymbol: domChord.symbol,
    domNotes: domChord.notes,
    domMidis: domChord.midis,
    targetSymbol: targetChord.symbol,
    targetNotes: targetChord.notes,
    targetMidis: targetChord.midis,
    chromaticMidis,
    chromaticNotes,
  };
}

export interface SecDomProgStep {
  roman: string;
  rootDiatonicSteps: number;
  rootSemitones: number;
  quality: BasicChordQuality;
  roleTag?: 'secDom' | 'borrowed';
  badgeText?: string;
}

export interface SecDomProgDef {
  id: string;
  zhName: string;
  romanDisplay: string;
  highlightNote: string;
  description: string;
  steps: SecDomProgStep[];
}

export const SECONDARY_DOMINANT_PROGRESSIONS: SecDomProgDef[] = [
  {
    id: 'sd-pop-e7-am',
    zhName: '華語／日系抒情王牌（I → V7/vi → vi → IV）',
    romanDisplay: 'I - V7/vi - vi - IV',
    highlightNote: '臨時導音 ♯5 強力拉進 vi（例：C → E7 → Am → F）',
    description: '把原本平淡的 iii 換成副屬七和弦 V7/vi，立刻讓主歌到副歌充滿揪心的推進力量！',
    steps: [
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
      { roman: 'V7/vi', rootDiatonicSteps: 2, rootSemitones: 4, quality: '7', roleTag: 'secDom', badgeText: '副屬' },
      { roman: 'vi', rootDiatonicSteps: 5, rootSemitones: 9, quality: 'min' },
      { roman: 'IV', rootDiatonicSteps: 3, rootSemitones: 5, quality: 'maj' },
    ],
  },
  {
    id: 'sd-combo-modal',
    zhName: '副屬 × 調式互換合體神曲（I → V7/IV → IV → iv → I）',
    romanDisplay: 'I - V7/IV - IV - iv - I',
    highlightNote: 'V7/IV 衝進去（B♭）＋ iv 催淚滑回來（A♭ → G）！',
    description: '將 Step 06 副屬和弦與 Step 07 調式互換完美串接：先用副屬衝入下屬，再借小四級溫柔落地！',
    steps: [
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
      { roman: 'V7/IV', rootDiatonicSteps: 0, rootSemitones: 0, quality: '7', roleTag: 'secDom', badgeText: '副屬' },
      { roman: 'IV', rootDiatonicSteps: 3, rootSemitones: 5, quality: 'maj' },
      { roman: 'iv', rootDiatonicSteps: 3, rootSemitones: 5, quality: 'min', roleTag: 'borrowed', badgeText: '調式互換' },
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    ],
  },
  {
    id: 'sd-jazz-turnaround',
    zhName: '爵士五度循環轉折（I → V7/ii → ii7 → V7 → Imaj7）',
    romanDisplay: 'Imaj7 - V7/ii - ii7 - V7 - Imaj7',
    highlightNote: '一路純五度下行（6 → 2 → 5 → 1），極度滑順！',
    description: '把原本的 vi7 升級成副屬 V7/ii，點燃爵士最核心的五度連鎖推進（例：Cmaj7 → A7 → Dm7 → G7 → Cmaj7）。',
    steps: [
      { roman: 'Imaj7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7' },
      { roman: 'V7/ii', rootDiatonicSteps: 5, rootSemitones: 9, quality: '7', roleTag: 'secDom', badgeText: '副屬' },
      { roman: 'ii7', rootDiatonicSteps: 1, rootSemitones: 2, quality: 'm7' },
      { roman: 'V7', rootDiatonicSteps: 4, rootSemitones: 7, quality: '7' },
      { roman: 'Imaj7', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj7' },
    ],
  },
  {
    id: 'sd-double-dom',
    zhName: '經典重屬和弦推進（I → V7/V → V7 → I）',
    romanDisplay: 'I - V7/V - V7 - I',
    highlightNote: '連續兩顆屬七推進（D7 → G7 → C），結尾氣勢十足',
    description: '古典與流行結尾最常用的重屬和弦技巧，透過 ♯4 音先指向屬和弦 V7，再華麗解決回主和弦。',
    steps: [
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
      { roman: 'V7/V', rootDiatonicSteps: 1, rootSemitones: 2, quality: '7', roleTag: 'secDom', badgeText: '重屬' },
      { roman: 'V7', rootDiatonicSteps: 4, rootSemitones: 7, quality: '7' },
      { roman: 'I', rootDiatonicSteps: 0, rootSemitones: 0, quality: 'maj' },
    ],
  },
];

export function resolveSecondaryDomProgression(
  tonic: string,
  progId: string,
  octave = 3,
) {
  const def = SECONDARY_DOMINANT_PROGRESSIONS.find((p) => p.id === progId);
  if (!def) throw new Error(`Unknown secondary dominant progression: ${progId}`);

  const chords = def.steps.map((step) => {
    const root = transposeNoteName(tonic, step.rootDiatonicSteps, step.rootSemitones, true);
    const built = buildBasicChord(root, step.quality, 0, octave);
    return {
      roman: step.roman,
      symbol: built.symbol,
      midis: built.midis,
      roleTag: step.roleTag,
      badgeText: step.badgeText,
    };
  });

  return { def, tonic, chords };
}

// ============================================================================
// TRITONE SUBSTITUTION (SubV7 / bII7)
// ============================================================================

export interface ResolvedTritoneSub {
  tonic: string;
  v7Symbol: string;
  v7Notes: string[];
  v7Midis: number[];
  subV7Symbol: string;
  subV7Notes: string[];
  subV7Midis: number[];
  /** The shared tritone guide tones (3rd and b7 of V7 == b7 and 3rd of bII7!) */
  v7ThirdNote: string;
  v7SeventhNote: string;
  sharedGuidePcs: number[];
  /** A/B Comparison 1: ii7 -> V7 -> Imaj7 vs ii7 -> bII7 -> Imaj7 */
  classic251: Array<{ roman: string; symbol: string; midis: number[]; highlight?: 'orig' | 'sub' }>;
  tritone251: Array<{ roman: string; symbol: string; midis: number[]; highlight?: 'orig' | 'sub' }>;
  /** A/B Comparison 2: Turnaround with double tritone sub */
  classicTurnaround: Array<{ roman: string; symbol: string; midis: number[]; highlight?: 'orig' | 'sub' }>;
  tritoneTurnaround: Array<{ roman: string; symbol: string; midis: number[]; highlight?: 'orig' | 'sub' }>;
}

export function resolveTritoneSub(tonic: string, octave = 3): ResolvedTritoneSub {
  const iiRoot = transposeNoteName(tonic, 1, 2, true);
  const vRoot = transposeNoteName(tonic, 4, 7, true);
  const viRoot = transposeNoteName(tonic, 5, 9, true);
  const bIIRoot = transposeNoteName(tonic, 1, 1, true); // 1 semitone above tonic!
  const bIIIRoot = transposeNoteName(tonic, 2, 3, true); // 1 semitone above ii!

  const imaj7 = buildBasicChord(tonic, 'maj7', 0, octave);
  const ii7 = buildBasicChord(iiRoot, 'm7', 0, octave);
  const v7 = buildBasicChord(vRoot, '7', 0, octave);
  const subV7 = buildBasicChord(bIIRoot, '7', 0, octave);
  const v7Ofii = buildBasicChord(viRoot, '7', 0, octave);
  const subV7Ofii = buildBasicChord(bIIIRoot, '7', 0, octave);

  // V7 index 1 = 3rd, index 3 = b7
  const v7ThirdNote = v7.notes[1];
  const v7SeventhNote = v7.notes[3];
  const sharedGuidePcs = [mod12(v7.midis[1]), mod12(v7.midis[3])];

  return {
    tonic,
    v7Symbol: v7.symbol,
    v7Notes: v7.notes,
    v7Midis: v7.midis,
    subV7Symbol: subV7.symbol,
    subV7Notes: subV7.notes,
    subV7Midis: subV7.midis,
    v7ThirdNote,
    v7SeventhNote,
    sharedGuidePcs,
    classic251: [
      { roman: 'ii7', symbol: ii7.symbol, midis: ii7.midis },
      { roman: 'V7', symbol: v7.symbol, midis: v7.midis, highlight: 'orig' },
      { roman: 'Imaj7', symbol: imaj7.symbol, midis: imaj7.midis },
    ],
    tritone251: [
      { roman: 'ii7', symbol: ii7.symbol, midis: ii7.midis },
      { roman: '♭II7 (SubV7)', symbol: subV7.symbol, midis: subV7.midis, highlight: 'sub' },
      { roman: 'Imaj7', symbol: imaj7.symbol, midis: imaj7.midis },
    ],
    classicTurnaround: [
      { roman: 'Imaj7', symbol: imaj7.symbol, midis: imaj7.midis },
      { roman: 'V7/ii', symbol: v7Ofii.symbol, midis: v7Ofii.midis, highlight: 'orig' },
      { roman: 'ii7', symbol: ii7.symbol, midis: ii7.midis },
      { roman: 'V7', symbol: v7.symbol, midis: v7.midis, highlight: 'orig' },
      { roman: 'Imaj7', symbol: imaj7.symbol, midis: imaj7.midis },
    ],
    tritoneTurnaround: [
      { roman: 'Imaj7', symbol: imaj7.symbol, midis: imaj7.midis },
      { roman: 'SubV7/ii', symbol: subV7Ofii.symbol, midis: subV7Ofii.midis, highlight: 'sub' },
      { roman: 'ii7', symbol: ii7.symbol, midis: ii7.midis },
      { roman: '♭II7', symbol: subV7.symbol, midis: subV7.midis, highlight: 'sub' },
      { roman: 'Imaj7', symbol: imaj7.symbol, midis: imaj7.midis },
    ],
  };
}
