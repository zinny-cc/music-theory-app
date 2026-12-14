import {
  buildBasicChord,
  buildIntervalNotes,
  buildScale,
  getDiatonicChords,
  resolveBorrowedChord,
  resolveExtendedChord,
  resolveModalImprov,
  resolveModalProgression,
  resolveProgression,
  resolveSecondaryDomProgression,
  resolveSecondaryDominant,
  resolveTritoneSub,
  type BasicChordQuality,
} from '../theory';

export type TopicId =
  | 'intervals'
  | 'scales'
  | 'circle'
  | 'extended'
  | 'progressions'
  | 'secondary'
  | 'modes'
  | 'modal'
  | 'improv'
  | 'rhythm';

export interface TopicMeta {
  id: TopicId;
  step: string;
  tier: string;
  zhTitle: string;
  enSubtitle: string;
  description: string;
  accentHex: string;
  auraClass: string;
}

export const TOPICS: TopicMeta[] = [
  {
    id: 'intervals',
    step: 'STEP 01',
    tier: '基礎地基',
    zhTitle: '音程感訓練',
    enSubtitle: 'Intervals & Distances',
    description: '大小完全增減音程辨識、半音距離公式與鋼琴推算',
    accentHex: '#48f0c8',
    auraClass: 'aura-emerald',
  },
  {
    id: 'scales',
    step: 'STEP 02',
    tier: '基礎地基',
    zhTitle: '基礎音階測驗',
    enSubtitle: 'Major, Minors & Pentatonics',
    description: '大調、自然／和聲／旋律小調、大小調五聲與藍調音階',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
  },
  {
    id: 'circle',
    step: 'STEP 03',
    tier: '基礎地基',
    zhTitle: '五度圈與七大音級',
    enSubtitle: 'Circle of Fifths & Functions',
    description: '升降調號推算、主音～導音／下主音與 T / SD / D 和聲功能',
    accentHex: '#cbef6c',
    auraClass: 'aura-lime-ring',
  },
  {
    id: 'extended',
    step: 'STEP 04',
    tier: '和弦與推進',
    zhTitle: '和弦與 7/9/11/13 拆解',
    enSubtitle: 'Triads, Inversions & Extensions',
    description: '三／七和弦轉位實作，以及零重疊 7/9/11/13 三和弦拆解公式',
    accentHex: '#f2887b',
    auraClass: 'aura-coral',
  },
  {
    id: 'progressions',
    step: 'STEP 05',
    tier: '和弦與推進',
    zhTitle: '經典和弦進行',
    enSubtitle: 'Diatonic Progressions',
    description: '爵士 ii7-V7-Imaj7、流行四和弦、日系王道進行與小調二五一',
    accentHex: '#cbef6c',
    auraClass: 'aura-emerald',
  },
  {
    id: 'secondary',
    step: 'STEP 06',
    tier: '和弦與推進',
    zhTitle: '副屬與三全音代理',
    enSubtitle: 'Secondary Dom & Tritone Sub',
    description: 'V7/X 推算、臨時導音引力、三全音代理 ♭II7 與半音滑梯',
    accentHex: '#f2887b',
    auraClass: 'aura-coral-top',
  },
  {
    id: 'modes',
    step: 'STEP 07',
    tier: '調式三部曲',
    zhTitle: '教會調式實戰',
    enSubtitle: 'Church Modes & Brightness',
    description: 'D Dorian 讀法、明暗光譜順序、7 大特徵音與 1 秒使用時機判斷',
    accentHex: '#a1a8ff',
    auraClass: 'aura-lavender',
  },
  {
    id: 'modal',
    step: 'STEP 08',
    tier: '調式三部曲',
    zhTitle: '調式互換實戰',
    enSubtitle: 'Modal Interchange',
    description: '平行調式借用規則、iv / ♭VI / ♭VII / iiø7 與經典電影進行',
    accentHex: '#f2887b',
    auraClass: 'aura-coral',
  },
  {
    id: 'improv',
    step: 'STEP 09',
    tier: '調式三部曲',
    zhTitle: '調式思維與即興',
    enSubtitle: 'Modal Improvisation',
    description: 'Modal Vamp、五聲安全網、Triad Pairs 三和弦對與四度堆疊',
    accentHex: '#48f0c8',
    auraClass: 'aura-lime-ring',
  },
  {
    id: 'rhythm',
    step: 'STEP 10',
    tier: '實戰律動',
    zhTitle: '節奏與曲風律動',
    enSubtitle: 'Rhythm & Grooves',
    description: '1-e-&-a 細分拍點、Bossa Clave、Jazz Swing、雷鬼反拍與 Tresillo',
    accentHex: '#f2887b',
    auraClass: 'aura-coral-top',
  },
];

export type QuizInteraction = 'choice' | 'piano';

export interface QuizCard {
  id: string;
  topic: TopicId;
  interaction: QuizInteraction;
  badge: string;
  prompt: string;
  subPrompt?: string;
  /** Choice mode */
  options?: string[];
  correctOption?: string;
  /** Piano input mode */
  targetMidis?: number[];
  requireExactBass?: boolean; // true for chord inversions
  /** Visual / audio helpers */
  previewMidis?: number[]; // Played & optionally shown before answering
  showPreviewOnPiano?: boolean;
  answerMidis: number[]; // Played & highlighted after answering
  lowerMidis?: number[]; // Optional dual-color lower triad on reveal
  upperMidis?: number[]; // Optional dual-color upper triad on reveal
  playbackMode?: 'chord' | 'arpeggio' | 'layered' | 'progression';
  progressionChords?: number[][];
  explanation: string;
}

function buildDeck(): QuizCard[] {
  const cards: QuizCard[] = [];

  // =========================================================================
  // 1. EXTENDED CHORDS & ZERO-OVERLAP TRIAD-STACKING (7 / 9 / 11 / 13)
  // =========================================================================
  const decompChoiceSpecs: Array<{
    id: string;
    root: string;
    recipeId: string;
    distractors: string[];
  }> = [
    { id: 'ext-cmaj7', root: 'C', recipeId: 'maj7', distractors: ['C + E', 'C + G', 'C + Eb'] },
    { id: 'ext-fmaj7', root: 'F', recipeId: 'maj7', distractors: ['F + A', 'F + C', 'F + Ab'] },
    { id: 'ext-gm7', root: 'G', recipeId: 'm7', distractors: ['G + Bm', 'G + B', 'G + D'] },
    { id: 'ext-dm7', root: 'D', recipeId: 'm7', distractors: ['D + Fm', 'D + F#m', 'D + A'] },
    { id: 'ext-cmaj9', root: 'C', recipeId: 'maj9', distractors: ['C + E° (+D)', 'C + Eb (+D)', 'C + Em (+Db)'] },
    { id: 'ext-fmaj9', root: 'F', recipeId: 'maj9', distractors: ['F + A° (+G)', 'F + Ab (+G)', 'F + Am (+Gb)'] },
    { id: 'ext-c9', root: 'C', recipeId: '9', distractors: ['C + Em (+D)', 'C + Eb (+D)', 'C + E° (+Db)'] },
    { id: 'ext-cm9', root: 'C', recipeId: 'm9', distractors: ['C + Em (+D)', 'C + E° (+D)', 'C + Ebm (+D)'] },
    { id: 'ext-am9', root: 'A', recipeId: 'm9', distractors: ['A + C#m (+B)', 'A + C#° (+B)', 'A + Cm (+B)'] },
    { id: 'ext-cm11', root: 'C', recipeId: 'm11', distractors: ['C + Em (+D·F)', 'C + E° (+D·F)', 'C + Eb (+D·F#)'] },
    { id: 'ext-dm11', root: 'D', recipeId: 'm11', distractors: ['D + F#m (+E·G)', 'D + F#° (+E·G)', 'D + F (+E·G#)'] },
    { id: 'ext-cmaj9s11', root: 'C', recipeId: 'maj9sharp11', distractors: ['C + Em (+D·F)', 'C + E° (+D·F#)', 'C + Eb (+D·F#)'] },
    { id: 'ext-cmaj13s11', root: 'C', recipeId: 'maj13sharp11', distractors: ['C + Em + Dm', 'C + E° + D', 'C + Eb + Dm'] },
    { id: 'ext-g13', root: 'G', recipeId: '13', distractors: ['G + Bm + Am', 'G + B° + A', 'G + Bb + Am'] },
    { id: 'ext-c13s11', root: 'C', recipeId: '13sharp11', distractors: ['C + E° + Dm', 'C + Em + D', 'C + Eb + D'] },
    { id: 'ext-dm13', root: 'D', recipeId: 'm13', distractors: ['D + F + E', 'D + F#m + Em', 'D + F#° + Em'] },
  ];

  for (const spec of decompChoiceSpecs) {
    const r = resolveExtendedChord(spec.root, spec.recipeId, 3);
    cards.push({
      id: spec.id,
      topic: 'extended',
      interaction: 'choice',
      badge: `${r.recipe.extensionGroup} 度和弦拆解`,
      prompt: `${r.fullSymbol} 可以用哪組零重疊公式來拆解？`,
      subPrompt: `完整組成音：${r.notes.join(' - ')}（通式 ${r.recipe.formulaLabel}）`,
      options: [r.decompositionText, ...spec.distractors],
      correctOption: r.decompositionText,
      answerMidis: r.midis,
      lowerMidis: r.lower.midis,
      upperMidis: r.extra ? [...r.upper.midis, ...r.extra.midis] : r.upper.midis,
      playbackMode: 'layered',
      explanation: `${r.fullSymbol} ＝ ${r.decompositionText}。核心三和弦 ${r.upper.symbol}（${r.upper.notes.join('-')}）拼出「${r.recipe.upperColorDegrees}」：${r.colorNoteText}。`,
    });
  }

  // Reverse synthesis questions: given Root + Core Triad (+ Top Triad) -> what extended chord?
  const synthesisSpecs: Array<{ id: string; root: string; recipeId: string; distractors: string[] }> = [
    { id: 'ext-syn-gm7', root: 'G', recipeId: 'm7', distractors: ['Gmaj7', 'G7', 'Gm7b5'] },
    { id: 'ext-syn-cmaj13s11', root: 'C', recipeId: 'maj13sharp11', distractors: ['C13#11', 'Cmaj13', 'Cm13'] },
    { id: 'ext-syn-f13s11', root: 'F', recipeId: '13sharp11', distractors: ['Fmaj13#11', 'F13', 'Fm13'] },
  ];
  for (const spec of synthesisSpecs) {
    const r = resolveExtendedChord(spec.root, spec.recipeId, 3);
    cards.push({
      id: spec.id,
      topic: 'extended',
      interaction: 'choice',
      badge: '三和弦疊加辨識',
      prompt: `把「${r.decompositionText}」零重疊合起來，會拼出什麼和弦？`,
      subPrompt: `核心三和弦拼出色彩音：${r.recipe.upperColorDegrees}`,
      options: [r.fullSymbol, ...spec.distractors],
      correctOption: r.fullSymbol,
      previewMidis: r.midis,
      answerMidis: r.midis,
      lowerMidis: r.lower.midis,
      upperMidis: r.extra ? [...r.upper.midis, ...r.extra.midis] : r.upper.midis,
      playbackMode: 'layered',
      explanation: `${r.decompositionText} 組合出 ${r.notes.join(' - ')}，正是 ${r.fullSymbol}（${r.recipe.zhName}）！`,
    });
  }

  // Piano-input extended chord construction
  const pianoExtSpecs = [
    { id: 'ext-piano-cmaj7', root: 'C', recipeId: 'maj7' },
    { id: 'ext-piano-dm9', root: 'D', recipeId: 'm9' },
    { id: 'ext-piano-fmaj9', root: 'F', recipeId: 'maj9' },
  ];
  for (const spec of pianoExtSpecs) {
    const r = resolveExtendedChord(spec.root, spec.recipeId, 4);
    cards.push({
      id: spec.id,
      topic: 'extended',
      interaction: 'piano',
      badge: '鋼琴實作・延伸和弦',
      prompt: `請在鋼琴上點出 ${r.fullSymbol} 的所有組成音`,
      subPrompt: `提示：可用零重疊公式「${r.decompositionText}」快速推算！`,
      targetMidis: r.midis,
      answerMidis: r.midis,
      lowerMidis: r.lower.midis,
      upperMidis: r.extra ? [...r.upper.midis, ...r.extra.midis] : r.upper.midis,
      playbackMode: 'layered',
      explanation: `${r.fullSymbol} ＝ ${r.notes.join(' - ')}，拆解為 ${r.decompositionText}（核心 ${r.upper.symbol} 拼出 ${r.recipe.upperColorDegrees}）。`,
    });
  }

  // =========================================================================
  // 2. CORE SCALES (STEP 02), CHURCH MODES (STEP 07), KEY SIGNATURES (STEP 03)
  // =========================================================================
  const scaleChoiceCards: QuizCard[] = [
    {
      id: 'sc-harmonic-minor-rule',
      topic: 'scales',
      interaction: 'choice',
      badge: '三大核心小調',
      prompt: '和聲小調（Harmonic Minor）與自然小調相比，改變了哪一個音？',
      options: ['升第 7 音（成為導音）', '升第 6、7 音', '降第 2 音', '升第 4 音'],
      correctOption: '升第 7 音（成為導音）',
      answerMidis: buildScale('A', 'harmonic-minor', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '和聲小調將自然小調的第 7 音升半音（如 A 和聲小調的 G → G#），產生導音與強烈的 V7 屬和弦。',
    },
    {
      id: 'sc-melodic-minor-rule',
      topic: 'scales',
      interaction: 'choice',
      badge: '三大核心小調',
      prompt: '旋律小調上行（爵士旋律小調）的音程公式是什麼？',
      options: ['1 - 2 - b3 - 4 - 5 - 6 - 7', '1 - 2 - b3 - 4 - 5 - b6 - 7', '1 - 2 - b3 - 4 - 5 - 6 - b7', '1 - b2 - b3 - 4 - 5 - b6 - b7'],
      correctOption: '1 - 2 - b3 - 4 - 5 - 6 - 7',
      answerMidis: buildScale('C', 'melodic-minor', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '旋律小調上行升第 6、7 音，速記法就是「大調音階只降第 3 音」！（古典下行會還原為自然小調）',
    },
    {
      id: 'sc-major-pentatonic-rule',
      topic: 'scales',
      interaction: 'choice',
      badge: '五聲音階結構',
      prompt: '大調五聲音階（Major Pentatonic）是從標準大調音階中去掉哪兩個容易衝突的音？',
      options: ['第 4 音與第 7 音（保留 1-2-3-5-6）', '第 2 音與第 6 音', '第 3 音與第 5 音', '第 2 音與第 7 音'],
      correctOption: '第 4 音與第 7 音（保留 1-2-3-5-6）',
      answerMidis: buildScale('C', 'major-pentatonic', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '去掉半音張力較強的 4 音與 7 音後，大調五聲（1-2-3-5-6）怎麼彈都和諧好聽！',
    },
    {
      id: 'sc-minor-blues-note',
      topic: 'scales',
      interaction: 'choice',
      badge: '藍調音階特徵',
      prompt: '小調藍調音階（Minor Blues）是在小調五聲音階（1-b3-4-5-b7）裡額外加入哪一顆 Blue Note？',
      options: ['降五度（b5 / #4）', '大六度（6）', '大七度（7）', '降二度（b2）'],
      correctOption: '降五度（b5 / #4）',
      answerMidis: buildScale('C', 'minor-blues', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '小調藍調音階公式為 1 - b3 - 4 - b5 - 5 - b7，夾在 4 與 5 之間的 b5 就是靈魂藍調味！',
    },
    {
      id: 'sc-dorian-char',
      topic: 'modes',
      interaction: 'choice',
      badge: '教會調式特徵音',
      prompt: 'Dorian（多利安）調式相較於自然小調，最關鍵的特徵音是？',
      options: ['還原大六度（6 音）', '降二度（b2 音）', '升四度（#4 音）', '大七度（7 音）'],
      correctOption: '還原大六度（6 音）',
      answerMidis: buildScale('D', 'dorian', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'Dorian 公式為 1-2-b3-4-5-6-b7，多了明亮的大六度（自然小調是 b6），極適合 m7 / m9 / m13 和弦。',
    },
    {
      id: 'sc-lydian-char',
      topic: 'modes',
      interaction: 'choice',
      badge: '教會調式特徵音',
      prompt: 'Lydian（利底亞）調式相較於大調音階，改變了哪個音？',
      options: ['升第 4 音（#4）', '降第 7 音（b7）', '降第 3 音（b3）', '升第 5 音（#5）'],
      correctOption: '升第 4 音（#4）',
      answerMidis: buildScale('F', 'lydian', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'Lydian = 大調升 4 音（1-2-3-#4-5-6-7），完美搭配 maj9#11 與 maj13#11 和弦！',
    },
    {
      id: 'sc-mixolydian-char',
      topic: 'modes',
      interaction: 'choice',
      badge: '教會調式特徵音',
      prompt: 'Mixolydian（混合利底亞）調式相較於大調音階，特徵音是什麼？',
      options: ['降第 7 音（b7）', '升第 4 音（#4）', '降第 6 音（b6）', '降第 2 音（b2）'],
      correctOption: '降第 7 音（b7）',
      answerMidis: buildScale('G', 'mixolydian', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'Mixolydian = 大調降 7 音（1-2-3-4-5-6-b7），是屬七／屬九／屬十三和弦的對應音階。',
    },
    {
      id: 'sc-phrygian-char',
      topic: 'modes',
      interaction: 'choice',
      badge: '教會調式特徵音',
      prompt: 'Phrygian（弗里吉安）與 Locrian（洛克里安）調式共通的暗黑特徵音是？',
      options: ['降二度（b2）', '大六度（6）', '升四度（#4）', '大七度（7）'],
      correctOption: '降二度（b2）',
      answerMidis: buildScale('E', 'phrygian', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'Phrygian (1-b2-b3-4-5-b6-b7) 與 Locrian (1-b2-b3-4-b5-b6-b7) 都有標誌性的半音開頭 b2！',
    },
    {
      id: 'modes-d-dorian-meaning',
      topic: 'modes',
      interaction: 'choice',
      badge: '調式讀法與使用時機',
      prompt: '當一首以 Dm 當家的歌曲伴奏中出現「G7（大四級）」或「Em（小二級）」時，應該用哪個音階？',
      options: ['D Dorian（含還原 B）', 'D 自然小調（含降 B♭）', 'D Phrygian', 'D Lydian'],
      correctOption: 'D Dorian（含還原 B）',
      answerMidis: buildScale('D', 'dorian', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'G7 與 Em 都包含還原 B（D 的大六度 ♮6），這正是 D Dorian 的招牌線索；若伴奏出現 Gm 或 B♭ 才改用 D 自然小調！',
    },
    {
      id: 'modes-brightness-order',
      topic: 'modes',
      interaction: 'choice',
      badge: '7 階明暗光譜',
      prompt: '七大教會調式若依照「最亮 → 最暗（沿五度圈每次多降 1 音）」排列，最亮與最暗分別是？',
      options: ['最亮 Lydian（#4）→ 最暗 Locrian（b2, b5）', '最亮 Ionian → 最暗 Aeolian', '最亮 Mixolydian → 最暗 Dorian', '最亮 Dorian → 最暗 Phrygian'],
      correctOption: '最亮 Lydian（#4）→ 最暗 Locrian（b2, b5）',
      answerMidis: buildScale('C', 'lydian', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '明暗光譜順序為：Lydian → Ionian → Mixolydian → Dorian → Aeolian → Phrygian → Locrian！',
    },
    {
      id: 'sc-keysig-3sharp',
      topic: 'circle',
      interaction: 'choice',
      badge: '五度圈與調號',
      prompt: '3 個升記號（F#, C#, G#）對應哪一組關係大小調？',
      options: ['A 大調 / F# 小調', 'D 大調 / B 小調', 'E 大調 / C# 小調', 'Eb 大調 / C 小調'],
      correctOption: 'A 大調 / F# 小調',
      answerMidis: buildScale('A', 'major', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '最後一個升記號 G# 往上一個半音就是大調主音 A；A 往下小三度為關係小調 F# 小調。',
    },
    {
      id: 'sc-keysig-3flat',
      topic: 'circle',
      interaction: 'choice',
      badge: '五度圈與調號',
      prompt: '3 個降記號（Bb, Eb, Ab）對應哪一組關係大小調？',
      options: ['Eb 大調 / C 小調', 'Bb 大調 / G 小調', 'Ab 大調 / F 小調', 'F 大調 / D 小調'],
      correctOption: 'Eb 大調 / C 小調',
      answerMidis: buildScale('Eb', 'major', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '降記號調速記：倒數第二個降記號即為大調主音（Bb, Eb, Ab → Eb 大調），往下小三度即 C 小調！',
    },
    {
      id: 'sc-keysig-4sharp',
      topic: 'circle',
      interaction: 'choice',
      badge: '五度圈與調號',
      prompt: 'E 大調共有幾個升記號？',
      options: ['4 個（F#, C#, G#, D#）', '3 個（F#, C#, G#）', '5 個（F#, C#, G#, D#, A#）', '2 個（F#, C#）'],
      correctOption: '4 個（F#, C#, G#, D#）',
      answerMidis: buildScale('E', 'major', 4).midis,
      playbackMode: 'arpeggio',
      explanation: '沿五度圈順時針 C(0) → G(1) → D(2) → A(3) → E(4)，最後一個升記號是導音 D#。',
    },
    {
      id: 'sc-piano-gmajor',
      topic: 'scales',
      interaction: 'piano',
      badge: '鋼琴實作・音階',
      prompt: '請在鋼琴上點出 G 大調音階的 7 個組成音',
      subPrompt: '提示：G 大調只有 1 個升記號（F#）',
      targetMidis: buildScale('G', 'major', 4).midis.slice(0, 7),
      answerMidis: buildScale('G', 'major', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'G 大調音階為 G - A - B - C - D - E - F#。',
    },
    {
      id: 'sc-piano-c-harmonic',
      topic: 'scales',
      interaction: 'piano',
      badge: '鋼琴實作・小調',
      prompt: '請在鋼琴上點出 C 和聲小調的 7 個組成音',
      subPrompt: '提示：C 自然小調（Eb, Ab, Bb）再把第 7 音升半音！',
      targetMidis: buildScale('C', 'harmonic-minor', 4).midis.slice(0, 7),
      answerMidis: buildScale('C', 'harmonic-minor', 4).midis,
      playbackMode: 'arpeggio',
      explanation: 'C 和聲小調為 C - D - Eb - F - G - Ab - B（Bb 升為導音 B）。',
    },
  ];
  cards.push(...scaleChoiceCards);

  // =========================================================================
  // 3. SCALE DEGREES (主音～導音/下主音), FUNCTIONS (T/SD/D) & PROGRESSIONS
  // =========================================================================
  const gMaj = getDiatonicChords('G', 'major', 4);
  const dMaj = getDiatonicChords('D', 'major', 4);
  const fMaj = getDiatonicChords('F', 'major', 4);
  const aMin = getDiatonicChords('A', 'minor', 4);
  const jazzC = resolveProgression('C', 'jazz-251', 3);
  const jazzG = resolveProgression('G', 'jazz-251', 3);
  const popF = resolveProgression('F', 'pop-axis', 3);
  const royalC = resolveProgression('C', 'royal-road', 3);
  const min251A = resolveProgression('A', 'minor-251', 3);

  cards.push(
    {
      id: 'deg-subdominant-meaning',
      topic: 'circle',
      interaction: 'choice',
      badge: '音級名稱記憶',
      prompt: '音階第 4 級「下屬音（Subdominant）」之所以叫下屬音，是因為？',
      options: ['它位於主音「往下」純五度的位置', '它比屬音低半音', '它總是小三和弦', '它是全調最不穩定的音'],
      correctOption: '它位於主音「往下」純五度的位置',
      answerMidis: [60, 65, 67],
      playbackMode: 'arpeggio',
      explanation: '屬音 (5 級) 在主音上方純五度；下屬音 (4 級) 則是主音下方純五度（如 C 往上五度是 G，往下五度是 F）。',
    },
    {
      id: 'deg-g-submediant',
      topic: 'circle',
      interaction: 'choice',
      badge: '音級名稱推算',
      prompt: 'G 大調的「下中音（Submediant，第 6 級）」是哪個音？',
      options: ['E', 'B', 'C', 'F#'],
      correctOption: 'E',
      answerMidis: gMaj[5].triadMidis,
      playbackMode: 'chord',
      explanation: 'G 大調音階為 G-A-B-C-D-E-F#，第 6 級下中音為 E（同時也是關係小調 E 小調的主音）。',
    },
    {
      id: 'deg-d-leading',
      topic: 'circle',
      interaction: 'choice',
      badge: '音級名稱推算',
      prompt: 'D 大調的「導音（Leading Tone，第 7 級）」是哪個音？',
      options: ['C#', 'C', 'B', 'A'],
      correctOption: 'C#',
      answerMidis: [dMaj[6].noteMidi, dMaj[0].noteMidi + 12],
      playbackMode: 'arpeggio',
      explanation: '導音距離主音只有半音，D 往下半音即 C#，具有強烈的向上解決傾向（C# → D）。',
    },
    {
      id: 'deg-minor-subtonic',
      topic: 'circle',
      interaction: 'choice',
      badge: '導音 vs 下主音',
      prompt: '在 A 自然小調中，第 7 音 G 距離主音 A 是一個全音，它的專有名稱是？',
      options: ['下主音 (Subtonic)', '導音 (Leading Tone)', '上主音 (Supertonic)', '下中音 (Submediant)'],
      correctOption: '下主音 (Subtonic)',
      answerMidis: [aMin[6].noteMidi, aMin[0].noteMidi + 12],
      playbackMode: 'arpeggio',
      explanation: '距主音半音才叫「導音 (Leading Tone)」（如和聲小調的 G#）；距主音全音則稱「下主音 (Subtonic)」。',
    },
    {
      id: 'deg-f-supertonic',
      topic: 'circle',
      interaction: 'choice',
      badge: '音級名稱推算',
      prompt: 'F 大調的「上主音（Supertonic，第 2 級）」與其順階三和弦是？',
      options: ['G（Gm 和弦，ii）', 'Bb（Bb 和弦，IV）', 'A（Am 和弦，iii）', 'C（C 和弦，V）'],
      correctOption: 'G（Gm 和弦，ii）',
      answerMidis: fMaj[1].triadMidis,
      playbackMode: 'chord',
      explanation: 'F 大調第 2 級上主音是 G，大調二級順階和弦為小三和弦 Gm（屬於下屬功能 SD）。',
    },
    {
      id: 'deg-func-dominant',
      topic: 'circle',
      interaction: 'choice',
      badge: '三大和聲功能',
      prompt: '大調順階和弦中，哪兩級屬於張力最強的「屬功能（Dominant, D）」？',
      options: ['V 與 vii°', 'IV 與 ii', 'I、vi 與 iii', 'ii 與 vi'],
      correctOption: 'V 與 vii°',
      answerMidis: buildBasicChord('G', '7', 0, 4).midis,
      playbackMode: 'chord',
      explanation: 'V (V7) 與 vii° (viiø7) 都包含導音（第 7 音）且形成三全音張力，強烈傾向解決回主功能 I。',
    },
    {
      id: 'deg-func-sd',
      topic: 'circle',
      interaction: 'choice',
      badge: '三大和聲功能',
      prompt: '在 C 大調中，屬於「下屬功能（Subdominant, SD）」的一組和弦是？',
      options: ['F (IV) 與 Dm (ii)', 'C (I) 與 Am (vi)', 'G (V) 與 B° (vii°)', 'Em (iii) 與 G (V)'],
      correctOption: 'F (IV) 與 Dm (ii)',
      answerMidis: buildBasicChord('F', 'maj7', 0, 4).midis,
      playbackMode: 'chord',
      explanation: 'IV (F) 與 ii (Dm) 共享兩個組成音（F 與 A），都擔任「離開主音、導向屬和弦」的下屬功能。',
    },
    {
      id: 'deg-prog-jazz-g',
      topic: 'progressions',
      interaction: 'choice',
      badge: '和弦進行轉調',
      prompt: 'G 大調的爵士經典「ii7 - V7 - Imaj7」對應哪三個和弦？',
      options: ['Am7 - D7 - Gmaj7', 'Bm7 - E7 - Gmaj7', 'Cm7 - D7 - Gmaj7', 'Am7 - Dmaj7 - G7'],
      correctOption: 'Am7 - D7 - Gmaj7',
      answerMidis: jazzG.chords[0].midis,
      progressionChords: jazzG.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'G 大調：ii7 = Am7（下屬 SD）→ V7 = D7（屬 D）→ Imaj7 = Gmaj7（主 T）。',
    },
    {
      id: 'deg-prog-pop-f',
      topic: 'progressions',
      interaction: 'choice',
      badge: '和弦進行轉調',
      prompt: 'F 大調的流行四和弦「I - V - vi - IV」對應哪一組和弦？',
      options: ['F - C - Dm - Bb', 'F - C - Dm - B', 'F - Bb - Dm - C', 'F - G - Am - Bb'],
      correctOption: 'F - C - Dm - Bb',
      answerMidis: popF.chords[0].midis,
      progressionChords: popF.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'F 大調有 1 個降記號 Bb，因此 IV 級是 Bb，vi 級是 Dm：F - C - Dm - Bb。',
    },
    {
      id: 'deg-prog-royal-c',
      topic: 'progressions',
      interaction: 'choice',
      badge: '和弦進行識別',
      prompt: 'C 大調的日系王道進行「IVmaj7 - V7 - iii7 - vi7」對應？',
      options: ['Fmaj7 - G7 - Em7 - Am7', 'Dm7 - G7 - Cmaj7 - Am7', 'Fmaj7 - Em7 - Dm7 - Cmaj7', 'Cmaj7 - G7 - Am7 - Fmaj7'],
      correctOption: 'Fmaj7 - G7 - Em7 - Am7',
      answerMidis: royalC.chords[0].midis,
      progressionChords: royalC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: '王道進行以 IVmaj7 溫暖開場，V7 推向 iii7 再五度下行至 vi7，充滿動漫與日系流行浪漫感。',
    },
    {
      id: 'deg-prog-minor-251',
      topic: 'progressions',
      interaction: 'choice',
      badge: '小調二五一',
      prompt: 'A 小調的「iiø7 - V7 - im7」對應哪三個和弦？',
      options: ['Bm7b5 - E7 - Am7', 'Bm7 - Em7 - Am7', 'Bdim7 - E7 - Amaj7', 'Dm7b5 - E7 - Am7'],
      correctOption: 'Bm7b5 - E7 - Am7',
      answerMidis: min251A.chords[0].midis,
      progressionChords: min251A.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: '小調二級為半減七 (Bm7b5)，五級借用和聲小調的導音 G# 形成屬七 (E7)，強烈解決回 Am7！',
    },
    {
      id: 'deg-prog-jazz-c-func',
      topic: 'progressions',
      interaction: 'choice',
      badge: '和聲功能流程',
      prompt: '「ii7 - V7 - Imaj7（Dm7 - G7 - Cmaj7）」依序對應哪三種和聲功能？',
      options: ['下屬 (SD) → 屬 (D) → 主 (T)', '主 (T) → 下屬 (SD) → 屬 (D)', '屬 (D) → 下屬 (SD) → 主 (T)', '主 (T) → 屬 (D) → 下屬 (SD)'],
      correctOption: '下屬 (SD) → 屬 (D) → 主 (T)',
      answerMidis: jazzC.chords[0].midis,
      progressionChords: jazzC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'ii7 是最典型的下屬代理，推動到屬和弦 V7 累積張力，最後穩穩解決回主和弦 Imaj7。',
    },
  );

  // =========================================================================
  // 4. TRIADS, 7TH CHORDS & INVERSIONS
  // =========================================================================
  const invChoiceSpecs: Array<{
    id: string;
    root: string;
    quality: BasicChordQuality;
    inv: number;
    distractors: string[];
  }> = [
    { id: 'ch-inv-ce', root: 'C', quality: 'maj', inv: 1, distractors: ['C 原位', 'C/G（第二轉位）', 'Em 原位'] },
    { id: 'ch-inv-fg', root: 'G', quality: 'maj', inv: 2, distractors: ['G/B（第一轉位）', 'D 原位', 'G 原位'] },
    { id: 'ch-inv-g7f', root: 'G', quality: '7', inv: 3, distractors: ['G7/B（第一轉位）', 'G7/D（第二轉位）', 'Fmaj7 原位'] },
    { id: 'ch-inv-dm7a', root: 'D', quality: 'm7', inv: 2, distractors: ['Dm7/F（第一轉位）', 'Dm7/C（第三轉位）', 'Am7 原位'] },
    { id: 'ch-inv-fsharp-m7', root: 'F#', quality: 'm7', inv: 0, distractors: ['F#m7b5 原位', 'F#7 原位', 'Amaj7 原位'] },
  ];

  for (const spec of invChoiceSpecs) {
    const built = buildBasicChord(spec.root, spec.quality, spec.inv, 4);
    const label = spec.inv === 0 ? `${built.symbol} 原位` : `${built.slashSymbol}（${built.inversionZh.split(' ')[0]}）`;
    cards.push({
      id: spec.id,
      topic: 'extended',
      interaction: 'choice',
      badge: '和弦與轉位辨識',
      prompt: `觀察鋼琴亮起的音符（最低音為 ${built.bassNote}），這是哪一個和弦與轉位？`,
      subPrompt: `組成音由低到高：${built.notes.join(' - ')}`,
      options: [label, ...spec.distractors],
      correctOption: label,
      previewMidis: built.midis,
      showPreviewOnPiano: true,
      answerMidis: built.midis,
      playbackMode: 'chord',
      explanation: `組成音 ${built.notes.join('-')} 屬於 ${built.symbol}，因最低音是 ${built.bassNote}，記作 ${built.slashSymbol}（${built.inversionZh}）。`,
    });
  }

  // Piano-input basic chord & inversion drills
  const pianoChordSpecs: Array<{ id: string; root: string; quality: BasicChordQuality; inv: number }> = [
    { id: 'ch-piano-c1st', root: 'C', quality: 'maj', inv: 1 },
    { id: 'ch-piano-fm2nd', root: 'F', quality: 'min', inv: 2 },
    { id: 'ch-piano-bm7b5', root: 'B', quality: 'm7b5', inv: 0 },
    { id: 'ch-piano-g71st', root: 'G', quality: '7', inv: 1 },
    { id: 'ch-piano-ebmaj7', root: 'Eb', quality: 'maj7', inv: 0 },
  ];

  for (const spec of pianoChordSpecs) {
    const built = buildBasicChord(spec.root, spec.quality, spec.inv, 4);
    cards.push({
      id: spec.id,
      topic: 'extended',
      interaction: 'piano',
      badge: spec.inv === 0 ? '鋼琴實作・和弦' : '鋼琴實作・轉位',
      prompt: `請在鋼琴上按出 ${built.slashSymbol}（${built.inversionZh}）`,
      subPrompt: spec.inv > 0 ? `注意：最低音必須按 ${built.bassNote}！` : undefined,
      targetMidis: built.midis,
      requireExactBass: spec.inv > 0,
      answerMidis: built.midis,
      playbackMode: 'chord',
      explanation: `${built.slashSymbol} 由低到高為 ${built.notes.join(' - ')}（${built.inversionZh}）。`,
    });
  }

  // =========================================================================
  // 5. INTERVALS
  // =========================================================================
  const intervalSpecs: Array<{
    id: string;
    root: string;
    intervalId: string;
    mode: QuizInteraction;
    distractors?: string[];
  }> = [
    { id: 'int-c-m3', root: 'C', intervalId: 'm3', mode: 'choice', distractors: ['大三度 (M3)', '大二度 (M2)', '完全四度 (P4)'] },
    { id: 'int-d-M3', root: 'D', intervalId: 'M3', mode: 'choice', distractors: ['小三度 (m3)', '完全四度 (P4)', '增四度 (TT)'] },
    { id: 'int-f-TT', root: 'F', intervalId: 'TT', mode: 'choice', distractors: ['完全四度 (P4)', '完全五度 (P5)', '大三度 (M3)'] },
    { id: 'int-g-M6', root: 'G', intervalId: 'M6', mode: 'choice', distractors: ['小六度 (m6)', '小七度 (m7)', '完全五度 (P5)'] },
    { id: 'int-a-m7', root: 'A', intervalId: 'm7', mode: 'choice', distractors: ['大七度 (M7)', '大六度 (M6)', '完全八度 (P8)'] },
    { id: 'int-eb-M7', root: 'Eb', intervalId: 'M7', mode: 'choice', distractors: ['小七度 (m7)', '大六度 (M6)', '完全八度 (P8)'] },
    { id: 'int-piano-eb-M6', root: 'Eb', intervalId: 'M6', mode: 'piano' },
    { id: 'int-piano-d-P5', root: 'D', intervalId: 'P5', mode: 'piano' },
    { id: 'int-piano-f-M3', root: 'F', intervalId: 'M3', mode: 'piano' },
    { id: 'int-piano-g-m7', root: 'G', intervalId: 'm7', mode: 'piano' },
  ];

  for (const spec of intervalSpecs) {
    const built = buildIntervalNotes(spec.root, spec.intervalId, 4);
    if (spec.mode === 'choice') {
      const answerLabel = `${built.interval.zhName.split('（')[0]} (${built.interval.shortName})`;
      cards.push({
        id: spec.id,
        topic: 'intervals',
        interaction: 'choice',
        badge: '音程辨識',
        prompt: `${built.rootName} 向上到 ${built.targetName} 是什麼音程？`,
        subPrompt: `可點擊播放聆聽，或觀察鋼琴鍵上的半音距離`,
        options: [answerLabel, ...(spec.distractors ?? [])],
        correctOption: answerLabel,
        previewMidis: [built.rootMidi, built.targetMidi],
        showPreviewOnPiano: true,
        answerMidis: [built.rootMidi, built.targetMidi],
        playbackMode: 'arpeggio',
        explanation: `${built.rootName} → ${built.targetName} 相距 ${built.interval.semitones} 個半音，為 ${built.interval.zhName}（${built.interval.enName}）。${built.interval.mnemonic}。`,
      });
    } else {
      cards.push({
        id: spec.id,
        topic: 'intervals',
        interaction: 'piano',
        badge: '鋼琴實作・音程',
        prompt: `請在鋼琴上同時按出 ${built.rootName} 與它向上的「${built.interval.zhName} (${built.interval.shortName})」`,
        subPrompt: `提示：相距 ${built.interval.semitones} 個半音`,
        targetMidis: [built.rootMidi, built.targetMidi],
        previewMidis: [built.rootMidi],
        answerMidis: [built.rootMidi, built.targetMidi],
        playbackMode: 'arpeggio',
        explanation: `${built.rootName} 向上 ${built.interval.semitones} 個半音是 ${built.targetName}（${built.interval.zhName}）。`,
      });
    }
  }

  // =========================================================================
  // 6. MODAL INTERCHANGE (調式互換 / 借用和弦)
  // =========================================================================
  const miIvC = resolveModalProgression('C', 'mi-minor-iv', 3);
  const miMarioC = resolveModalProgression('C', 'mi-mario', 3);
  const miJazzC = resolveModalProgression('C', 'mi-jazz-251', 3);
  const miGiv = resolveBorrowedChord('G', 'iv', false, 4);
  const miGbVI = resolveBorrowedChord('G', 'bVI', false, 4);
  const miCFm = resolveBorrowedChord('C', 'iv', false, 4);

  cards.push(
    {
      id: 'mi-parallel-rule',
      topic: 'modal',
      interaction: 'choice',
      badge: '調式互換核心規則',
      prompt: '在 C 大調使用「調式互換（借用和弦）」時，應該向哪一種調式借和弦？',
      options: ['同主音平行調式（如 C 自然小調 / C Lydian）', '關係小調（A 自然小調）', '上方純五度大調（G 大調）', '任意無關的遠系調'],
      correctOption: '同主音平行調式（如 C 自然小調 / C Lydian）',
      answerMidis: miCFm.triadMidis,
      playbackMode: 'chord',
      explanation: '調式互換必須維持「同主音（Parallel）」！關係小調（A 小調）與 C 大調共用相同白鍵，不會產生新色彩音；同主音 C 小調才帶出 ♭3、♭6、♭7。',
    },
    {
      id: 'mi-iv-color',
      topic: 'modal',
      interaction: 'choice',
      badge: '借用色彩音',
      prompt: '進行「C → F → Fm → C（I → IV → iv → I）」充滿催淚電影感，關鍵是因為 Fm 帶入了哪個半音下行線？',
      options: ['6 → ♭6 → 5（A → A♭ → G）', '7 → 1（B → C）', '4 → 3（F → E）', '2 → ♭2 → 1（D → D♭ → C）'],
      correctOption: '6 → ♭6 → 5（A → A♭ → G）',
      answerMidis: miIvC.chords[2].midis,
      progressionChords: miIvC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'F (F-A-C) → Fm (F-A♭-C) → C (E-G-C) 中的 A → A♭ → G 形成極致絲滑的半音下行解決！',
    },
    {
      id: 'mi-mario-cadence',
      topic: 'modal',
      interaction: 'choice',
      badge: '經典借用進行',
      prompt: '俗稱「史詩瑪利歐終止式」的 C 大調進行「A♭ → B♭ → C」對應哪組調式互換級數？',
      options: ['♭VI → ♭VII → I', 'vi → vii° → I', 'IV → V → I', '♭III → ♭VII → I'],
      correctOption: '♭VI → ♭VII → I',
      answerMidis: miMarioC.chords[1].midis,
      progressionChords: miMarioC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: '向 C 自然小調借用 ♭VI (A♭) 與 ♭VII (B♭) 兩個大三和弦，以大二度階梯熱血推進回主和弦 C！',
    },
    {
      id: 'mi-g-major-iv',
      topic: 'modal',
      interaction: 'choice',
      badge: '調式互換轉調',
      prompt: '在 G 大調中，如果要在 IV 級（C）後面借用同主音小調的「小四級（iv）」，應該彈哪個和弦？',
      options: ['Cm', 'Em', 'Am', 'Dm'],
      correctOption: 'Cm',
      answerMidis: miGiv.triadMidis,
      playbackMode: 'chord',
      explanation: 'G 大調的四級是 C，向 G 自然小調借用小四級 iv 即為 Cm（C - E♭ - G），帶入關鍵 ♭6 音 E♭！',
    },
    {
      id: 'mi-g-major-bVI',
      topic: 'modal',
      interaction: 'choice',
      badge: '調式互換轉調',
      prompt: '在 G 大調中，向 G 自然小調借用的「♭VI（降六級大三和弦）」是哪個和弦？',
      options: ['Eb', 'E', 'F', 'Bb'],
      correctOption: 'Eb',
      answerMidis: miGbVI.triadMidis,
      playbackMode: 'chord',
      explanation: 'G 大調的 6 音是 E，降半音成為 ♭6 音 E♭，因此 ♭VI 是 E♭ 大三和弦（E♭ - G - B♭），常接 F (♭VII) → G (I)！',
    },
    {
      id: 'mi-avoid-clash',
      topic: 'modal',
      interaction: 'choice',
      badge: '旋律避開衝突規則',
      prompt: '在 C 大調歌曲裡借用了 Fm（F - A♭ - C）這一小節，主旋律最應該避開停留在哪個音上？',
      options: ['還原 A（原調大 6 音）', '主音 C', '屬音 G', '下屬音 F'],
      correctOption: '還原 A（原調大 6 音）',
      answerMidis: miJazzC.chords[0].midis,
      progressionChords: miJazzC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'Fm 帶有借用音 A♭（♭6），若旋律停在原本大調的還原 A 上會產生刺耳的小二度／小九度衝突！',
    },
    {
      id: 'mi-piano-c-iv',
      topic: 'modal',
      interaction: 'piano',
      badge: '鋼琴實作・調式互換',
      prompt: '請在鋼琴上按出 C 大調向同主音小調借用的「小四級 iv（Fm）」三和弦',
      subPrompt: '提示：把原本 F 大三和弦的 3 音（A）降半音變成 ♭6 音（A♭）',
      targetMidis: miCFm.triadMidis,
      answerMidis: miCFm.triadMidis,
      playbackMode: 'chord',
      explanation: 'Fm ＝ F - A♭ - C，其中的 A♭（♭6）正是催淚小四級的靈魂色彩音！',
    },
  );

  // =========================================================================
  // 7. SECONDARY DOMINANTS (副屬和弦 V7/X)
  // =========================================================================
  const sdE7 = resolveSecondaryDominant('C', 'V7-of-vi', 3);
  const sdC7 = resolveSecondaryDominant('C', 'V7-of-IV', 3);
  const sdA7inG = resolveSecondaryDominant('G', 'V7-of-V', 3);
  const sdComboC = resolveSecondaryDomProgression('C', 'sd-combo-modal', 3);
  const sdPopC = resolveSecondaryDomProgression('C', 'sd-pop-e7-am', 3);

  cards.push(
    {
      id: 'sd-rule-how',
      topic: 'secondary',
      interaction: 'choice',
      badge: '副屬和弦推算規則',
      prompt: '想在調內某個穩定和弦前面加上它的「副屬和弦（V7/X）」，該怎麼快速推算？',
      options: ['從目標和弦往上數純五度，彈大屬七和弦', '從目標和弦往下數大二度，彈小七和弦', '向關係小調借用同名小三和弦', '把目標和弦改成減七和弦'],
      correctOption: '從目標和弦往上數純五度，彈大屬七和弦',
      answerMidis: sdE7.domMidis,
      progressionChords: [sdE7.domMidis, sdE7.targetMidis],
      playbackMode: 'progression',
      explanation: '只要把目標和弦當成臨時主角，從它上方純五度彈屬七和弦即可（例：Am 往上五度 = E → E7 → Am）！',
    },
    {
      id: 'sd-why-five',
      topic: 'secondary',
      interaction: 'choice',
      badge: '副屬和弦原理',
      prompt: '為什麼大調裡只有 ii、iii、IV、V、vi 這 5 個級數有副屬和弦，而 vii° 沒有？',
      options: ['因為 vii°（減三和弦）本身不穩定，無法當解決目標', '因為 vii° 沒有上方純五度的音', '因為 vii° 已經是屬七和弦', '因為鋼琴上按不出來'],
      correctOption: '因為 vii°（減三和弦）本身不穩定，無法當解決目標',
      answerMidis: sdC7.domMidis,
      progressionChords: [sdC7.domMidis, sdC7.targetMidis],
      playbackMode: 'progression',
      explanation: '副屬和弦的目的在於「張力解決到穩定目標」，而減三和弦 vii° 內含三全音本身極不穩定，無法讓人有解決感。',
    },
    {
      id: 'sd-c-v7-vi',
      topic: 'secondary',
      interaction: 'choice',
      badge: '流行抒情神招',
      prompt: '在 C 大調中，流行抒情進行「C → ？ → Am → F」裡，用來強力推進到 Am 的副屬和弦 V7/vi 是？',
      options: ['E7（帶臨時導音 G♯）', 'Em7', 'D7（帶 F♯）', 'A7（帶 C♯）'],
      correctOption: 'E7（帶臨時導音 G♯）',
      answerMidis: sdE7.domMidis,
      progressionChords: sdPopC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'Am 上方純五度是 E，把原本順階 Em 的 G 升成 G♯ 變成 E7（V7/vi），強力拉向 Am！',
    },
    {
      id: 'sd-g-v7-v',
      topic: 'secondary',
      interaction: 'choice',
      badge: '重屬和弦轉調',
      prompt: '在 G 大調中，推向屬和弦 D（V 級）的重屬和弦「V7 / V」是哪一個和弦？',
      options: ['A7', 'Am7', 'E7', 'B7'],
      correctOption: 'A7',
      answerMidis: sdA7inG.domMidis,
      progressionChords: [sdA7inG.domMidis, sdA7inG.targetMidis],
      playbackMode: 'progression',
      explanation: 'G 大調的 V 級是 D，D 上方純五度是 A，因此重屬和弦 V7/V 為 A7（帶入臨時導音 C♯ 解決至 D）！',
    },
    {
      id: 'sd-combo-analysis',
      topic: 'secondary',
      interaction: 'choice',
      badge: '副屬 × 調式互換合體',
      prompt: 'C 大調神曲進行「C → C7 → F → Fm → C」中，C7 與 Fm 分別運用了哪兩個樂理技巧？',
      options: ['C7 是副屬和弦 (V7/IV)，Fm 是調式互換 (iv)', '兩個都是副屬和弦', '兩個都是調式互換', 'C7 是調式互換，Fm 是副屬和弦'],
      correctOption: 'C7 是副屬和弦 (V7/IV)，Fm 是調式互換 (iv)',
      answerMidis: sdComboC.chords[1].midis,
      progressionChords: sdComboC.chords.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'C7（V7/IV）負責強力衝進 F，接著 Fm（借自 C 小調的 iv）用 A♭ → G 催淚滑回 C，兩大技巧完美聯手！',
    },
    {
      id: 'sd-piano-e7',
      topic: 'secondary',
      interaction: 'piano',
      badge: '鋼琴實作・副屬和弦',
      prompt: '請在鋼琴上按出 C 大調推向 Am 的副屬和弦 V7/vi（E7）',
      subPrompt: '提示：E 大三和弦（含臨時導音 G♯）加上小七度 D',
      targetMidis: sdE7.domMidis,
      answerMidis: sdE7.domMidis,
      playbackMode: 'chord',
      explanation: 'E7 ＝ E - G♯ - B - D，裡面的 G♯ 正是拉向 Am（A）的臨時導音！',
    },
    {
      id: 'sd-tritone-why',
      topic: 'secondary',
      interaction: 'choice',
      badge: '三全音代理原理',
      prompt: '在 C 大調中，為什麼 D♭7（♭II7）可以完美取代 G7（V7）解決回 Cmaj7？',
      options: ['它們共用完全相同的 3 音與 ♭7 音（B 與 F，角色互換）', '它們的根音完全一樣', 'D♭7 是 C 大調的順階和弦', '它們完全沒有共同音'],
      correctOption: '它們共用完全相同的 3 音與 ♭7 音（B 與 F，角色互換）',
      answerMidis: resolveTritoneSub('C', 3).subV7Midis,
      progressionChords: resolveTritoneSub('C', 3).tritone251.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: 'G7（3音=B、♭7音=F）與 D♭7（3音=F、♭7音=C♭=B）共享同一對三全音張力引擎，而且能造出超絲滑的 D → D♭ → C 半音低音！',
    },
    {
      id: 'sd-tritone-c-251',
      topic: 'secondary',
      interaction: 'choice',
      badge: '三全音代理實戰',
      prompt: '把 C 大調二五一「Dm7 → G7 → Cmaj7」套用三全音代理後，會變成哪組半音下行進行？',
      options: ['Dm7 → D♭7 → Cmaj7', 'Dm7 → G♭7 → Cmaj7', 'Dm7 → B♭7 → Cmaj7', 'Dm7 → A♭7 → Cmaj7'],
      correctOption: 'Dm7 → D♭7 → Cmaj7',
      answerMidis: resolveTritoneSub('C', 3).subV7Midis,
      progressionChords: resolveTritoneSub('C', 3).tritone251.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: '口訣：在目標和弦 Cmaj7 高半音的位置彈屬七和弦 → D♭7！低音走 D → D♭ → C 半音階梯。',
    },
    {
      id: 'sd-tritone-g-key',
      topic: 'secondary',
      interaction: 'choice',
      badge: '三全音代理轉調',
      prompt: '在 G 大調中，想用三全音代理（♭II7）取代原本的 D7 滑回 Gmaj7，應該彈哪個和弦？',
      options: ['A♭7（高半音滑回 G）', 'F7', 'B♭7', 'E♭7'],
      correctOption: 'A♭7（高半音滑回 G）',
      answerMidis: resolveTritoneSub('G', 3).subV7Midis,
      progressionChords: resolveTritoneSub('G', 3).tritone251.map((c) => c.midis),
      playbackMode: 'progression',
      explanation: '目標和弦是 Gmaj7，高半音的屬七和弦就是 A♭7（與 D7 共用 F♯/G♭ 與 C 這對三全音）！',
    },
  );

  // =========================================================================
  // 8. MODAL THINKING & IMPROVISATION (調式思維與即興)
  // =========================================================================
  const impDorianD = resolveModalImprov('D', 'dorian');
  const impLydianC = resolveModalImprov('C', 'lydian');
  const impMixoG = resolveModalImprov('G', 'mixolydian');
  const impPhrygE = resolveModalImprov('E', 'phrygian');

  cards.push(
    {
      id: 'imp-tonal-vs-modal',
      topic: 'improv',
      interaction: 'choice',
      badge: '調式思維核心',
      prompt: 'Modal Thinking（調式思維）與傳統調性思維最大的差別在於？',
      options: ['刻意避開 V7 → I 導音引力，在 1～2 個和弦上停留並突顯特徵音色彩', '每兩拍就換一次複雜的屬七和弦', '只能使用 C 大調的七個白鍵', '完全不能使用五聲音階'],
      correctOption: '刻意避開 V7 → I 導音引力，在 1～2 個和弦上停留並突顯特徵音色彩',
      answerMidis: impDorianD.vampA.midis,
      progressionChords: [impDorianD.vampA.midis, impDorianD.vampB.midis],
      playbackMode: 'progression',
      explanation: 'Modal Thinking 刻意關掉 V7 → I 的解決重力，改用 Modal Vamp 讓音樂停留在純粹的調式情緒氛圍裡！',
    },
    {
      id: 'imp-dorian-vamp',
      topic: 'improv',
      interaction: 'choice',
      badge: 'Modal Vamp 伴奏',
      prompt: '想要在 D Dorian 即興時立刻帶出都會爵士酷感，左手最經典的「魔術雙和弦（Vamp）」是？',
      options: ['Dm7 ↔ G7（im7 ↔ IV7，點出大六度 B）', 'Dm7 ↔ A7（i ↔ V7）', 'Dm7 ↔ B♭maj7（i ↔ ♭VI）', 'Dm7 ↔ E♭maj7（i ↔ ♭II）'],
      correctOption: 'Dm7 ↔ G7（im7 ↔ IV7，點出大六度 B）',
      answerMidis: impDorianD.vampB.midis,
      progressionChords: [impDorianD.vampA.midis, impDorianD.vampB.midis],
      playbackMode: 'progression',
      explanation: 'G7 內含 D Dorian 的靈魂特徵音 B（♮6），Dm7 ↔ G7 來回擺盪就是最經典的 Dorian 都會酷感！',
    },
    {
      id: 'imp-lydian-triad-pair',
      topic: 'improv',
      interaction: 'choice',
      badge: 'Triad Pairs 即興密技',
      prompt: '在 C Lydian 即興時，哪一組零重疊的「Triad Pairs（三和弦對）」能一次彈出最純粹的夢幻電影感？',
      options: ['C 與 D（I ↔ II，零重疊涵蓋 ♯4 音 F♯）', 'C 與 F（I ↔ IV）', 'C 與 B♭（I ↔ ♭VII）', 'Cm 與 D♭（i ↔ ♭II）'],
      correctOption: 'C 與 D（I ↔ II，零重疊涵蓋 ♯4 音 F♯）',
      answerMidis: impLydianC.triadB.sampleMidis,
      lowerMidis: impLydianC.triadA.sampleMidis,
      upperMidis: impLydianC.triadB.sampleMidis,
      playbackMode: 'layered',
      explanation: 'C (C-E-G) 與 D (D-F♯-A) 完全零重疊，涵蓋 6 個最明亮的 Lydian 音，交替拆彈立刻有電影配樂線條！',
    },
    {
      id: 'imp-mixo-pentatonic',
      topic: 'improv',
      interaction: 'choice',
      badge: '五聲安全網＋特徵音',
      prompt: '在 G Mixolydian 藍調／搖滾即興時，用「G 大調五聲音階」當安全網，再刻意加上哪顆特徵音最對味？',
      options: ['降七度 ♭7（F 音）', '升四度 ♯4（C♯ 音）', '降二度 ♭2（A♭ 音）', '大七度 7（F♯ 音）'],
      correctOption: '降七度 ♭7（F 音）',
      answerMidis: impMixoG.vampA.midis,
      progressionChords: [impMixoG.vampA.midis, impMixoG.vampB.midis],
      playbackMode: 'progression',
      explanation: '大調五聲（G-A-B-D-E）零地雷，在句尾點出 Mixolydian 的靈魂 ♭7（F 音）就能彈出純正藍調搖滾味！',
    },
    {
      id: 'imp-phrygian-vamp',
      topic: 'improv',
      interaction: 'choice',
      badge: 'Phrygian 異國即興',
      prompt: '在 E Phrygian 裡，左手交替彈「Em7 ↔ Fmaj7（i ↔ ♭II）」會立刻聽出佛朗明哥色彩，關鍵特徵音是？',
      options: ['降二度 ♭2（F → E 半音壓迫感）', '升四度 ♯4（A♯）', '大六度 ♮6（C♯）', '大三度 3（G♯）'],
      correctOption: '降二度 ♭2（F → E 半音壓迫感）',
      answerMidis: impPhrygE.vampB.midis,
      progressionChords: [impPhrygE.vampA.midis, impPhrygE.vampB.midis],
      playbackMode: 'progression',
      explanation: 'Phrygian 標誌性的 ♭2（F 音）緊貼主音 E 半音上方，Em ↔ F 來回擺盪充滿西班牙戲劇張力！',
    },
    {
      id: 'imp-quartal-voicing',
      topic: 'improv',
      interaction: 'choice',
      badge: '現代爵士伴奏質感',
      prompt: 'Miles Davis《So What》等調式爵士名曲，左手常捨棄傳統三度堆疊，改用哪種和弦排列創造無重力空間感？',
      options: ['四度堆疊和弦（Quartal Voicing，如 D-G-C）', '全由半音組成的音簇', '只有根音與八度', '增三和弦不斷轉位'],
      correctOption: '四度堆疊和弦（Quartal Voicing，如 D-G-C）',
      answerMidis: impDorianD.vampA.quartalMidis,
      progressionChords: [impDorianD.vampA.quartalMidis, impDorianD.vampB.quartalMidis],
      playbackMode: 'progression',
      explanation: '四度堆疊（Quartal Voicing）模糊了傳統大小三和弦的調性張力，在調式內平行滑動時聽感極度開闊現代！',
    },
  );

  // =========================================================================
  // 9. RHYTHM & GROOVES (節奏與曲風律動)
  // =========================================================================
  cards.push(
    {
      id: 'rhy-1eanda',
      topic: 'rhythm',
      interaction: 'choice',
      badge: '十六分音符數拍',
      prompt: '把 1 拍切分成 4 等分（1 - e - & - a）時，哪個位置剛好在正拍正中間（八分反拍）？',
      options: ['& (and)', 'e (ee)', 'a (uh)', '1'],
      correctOption: '& (and)',
      answerMidis: [60, 64, 67],
      playbackMode: 'chord',
      explanation: '腳踩下去是 1，腳抬起來的正中間就是 &（八分反拍）；e 與 a 分別是正拍後 1/4 與下一拍前 1/4！',
    },
    {
      id: 'rhy-reggae-skank',
      topic: 'rhythm',
      interaction: 'choice',
      badge: '雷鬼招牌律動',
      prompt: '雷鬼（Reggae）鋼琴／吉他最標誌性的「Skank」切法，右手和弦全部短促地落在哪些拍點上？',
      options: ['只在八分反拍（1&、2&、3&、4&），正拍全空', '只在第 1、3 正拍', '16 格全部填滿', '只落在第 4 拍'],
      correctOption: ['只在八分反拍（1&、2&、3&、4&），正拍全空'][0],
      answerMidis: [60, 64, 67, 70],
      playbackMode: 'chord',
      explanation: '雷鬼把正拍留空，右手全部短促俐落切在反拍 &，搭配第 3 拍的 One-Drop 大鼓，立刻聽出陽光搖擺感！',
    },
    {
      id: 'rhy-tresillo',
      topic: 'rhythm',
      interaction: 'choice',
      badge: '全球流行黃金切分',
      prompt: '《Shape of You》、《Despacito》與無數流行／拉丁神曲共用的「3 + 3 + 2（Tresillo）」重音，落在哪三個八分拍點？',
      options: ['1、2&、4', '1、2、3', '1&、2&、3&', '2、3、4'],
      correctOption: '1、2&、4',
      answerMidis: [60, 64, 67, 71],
      playbackMode: 'chord',
      explanation: '8 個八分音符依 3 + 3 + 2 切分剛好落在 1、2&、4，是全人類最容易跟著點頭的黃金切分骨架！',
    },
    {
      id: 'rhy-jazz-swing',
      topic: 'rhythm',
      interaction: 'choice',
      badge: '爵士搖擺律動',
      prompt: '爵士搖擺（Jazz Swing）除了八分音符呈「前長後短 2:1」外，鋼琴右手最經典的 Charleston 伴奏拍點是？',
      options: ['拍 1 ＋ 拍 2&（拍 3、4 留白呼吸）', '每拍重敲 4 下', '只在 1e 與 3e', '只在第 4 拍'],
      correctOption: '拍 1 ＋ 拍 2&（拍 3、4 留白呼吸）',
      answerMidis: [62, 65, 69, 72],
      playbackMode: 'chord',
      explanation: 'Charleston（拍 1 長音＋拍 2& 輕點）留下大量空間給貝斯與即興旋律呼吸，是爵士 Comping 必學第一招！',
    },
    {
      id: 'rhy-bossa-bass',
      topic: 'rhythm',
      interaction: 'choice',
      badge: 'Bossa Nova 低音心跳',
      prompt: '巴薩諾瓦（Bossa Nova）左手低音最具代表性的「根音 ↔ 五音」心跳律動落在哪幾個拍點？',
      options: ['1（根）→ 2&（五）→ 3（根）→ 4&（五）', '只在拍 1 彈一次', '全部彈在 e 與 a', '只在拍 2 與拍 4'],
      correctOption: '1（根）→ 2&（五）→ 3（根）→ 4&（五）',
      answerMidis: [48, 55, 60, 64, 67, 71],
      playbackMode: 'arpeggio',
      explanation: '左手穩穩以 1(根) → 2&(五) → 3(根) → 4&(五) 交替推進，搭配右手 Bossa Clave 切分就是純正巴西咖啡廳味！',
    },
  );

  return cards;
}

export const ALL_CARDS: QuizCard[] = buildDeck();

export function getCardsByTopic(topic: TopicId): QuizCard[] {
  return ALL_CARDS.filter((c) => c.topic === topic);
}

export function getTopicMeta(topic: TopicId): TopicMeta {
  const found = TOPICS.find((t) => t.id === topic);
  if (!found) throw new Error(`Unknown topic: ${topic}`);
  return found;
}
