import React, { useMemo, useState } from 'react';
import { ArrowUpDown, BookOpen, CheckCircle2, Play, Sparkles } from 'lucide-react';
import {
  SCALES,
  TWELVE_KEYS,
  buildScale,
  formatNoteDisplay,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface ChurchModesGuideProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
  onJumpToChord?: (recipeId: string) => void;
}

interface ModeLessonMeta {
  id: string;
  label: string;
  zhName: string;
  brightnessLabel: string;
  char: string;
  deltaFromPrev: string;
  family: 'major' | 'minor';
  parentDegree: string;
  whenToUse: string;
  companionCue: string;
  avoidCue: string;
}

const MODE_SPECTRUM: ModeLessonMeta[] = [
  {
    id: 'lydian',
    label: 'Lydian',
    zhName: '利底亞',
    brightnessLabel: '☀️ 最亮・夢幻',
    char: '♯4',
    deltaFromPrev: '基準 (+1♯)',
    family: 'major',
    parentDegree: '大調第 4 級',
    whenToUse: '遇到 IVmaj7、maj9♯11、maj13♯11，或想寫飄浮夢幻電影配樂',
    companionCue: '伴奏出現 I ↔ II（例：C ↔ D）或升四音和弦',
    avoidCue: '若伴奏有自然 4 音和弦（如 F），改回一般大調 Ionian',
  },
  {
    id: 'ionian',
    label: 'Ionian',
    zhName: '伊奧尼亞（大調）',
    brightnessLabel: '🌤️ 明亮・標準大調',
    char: '♮4',
    deltaFromPrev: '♯4 → ♮4',
    family: 'major',
    parentDegree: '大調第 1 級',
    whenToUse: '標準陽光大調歌曲、Imaj7 主和弦、傳統 T→SD→D→T 流行進行',
    companionCue: '伴奏有 I、IV、V7 順階和弦',
    avoidCue: '長時間停在自然 4 音（F）容易跟大 3 音打架，當經過音最順',
  },
  {
    id: 'mixolydian',
    label: 'Mixolydian',
    zhName: '混合利底亞',
    brightnessLabel: '⛅ 暖酷・搖滾藍調',
    char: '♭7',
    deltaFromPrev: '7 → ♭7',
    family: 'major',
    parentDegree: '大調第 5 級',
    whenToUse: '遇到屬和弦（V7、9、13），或搖滾／藍調／Funk 單一屬七律動',
    companionCue: '伴奏出現 I ↔ ♭VII（例：G ↔ F 或 C ↔ B♭）',
    avoidCue: '伴奏有大七和弦（Imaj7）時勿用 ♭7，會和大 7 音撞車',
  },
  {
    id: 'dorian',
    label: 'Dorian',
    zhName: '多利安',
    brightnessLabel: '🌥️ 最亮小調・都會酷',
    char: '♮6',
    deltaFromPrev: '3 → ♭3',
    family: 'minor',
    parentDegree: '大調第 2 級',
    whenToUse: '遇到大調 ii7（例 C 大調的 Dm7）、Dm6 / Dm13，或都會爵士／Lo-Fi／City Pop',
    companionCue: '以小和弦當家且伴奏出現「大四級 IV / IV7」或「小二級 ii」（例：Dm7 ↔ G7 / Em7）',
    avoidCue: '若伴奏出現小四級 iv 或 ♭VI（例：Dm 搭 Gm / B♭），改用自然小調！',
  },
  {
    id: 'aeolian',
    label: 'Aeolian',
    zhName: '愛奧尼亞（自然小調）',
    brightnessLabel: '🌧️ 標準小調・深情哀傷',
    char: '♭6',
    deltaFromPrev: '6 → ♭6',
    family: 'minor',
    parentDegree: '大調第 6 級',
    whenToUse: '標準悲傷抒情小調歌、史詩進行 i - ♭VI - ♭III - ♭VII、大調 vi7',
    companionCue: '伴奏出現小四級 iv、♭VI、♭VII（例：Am → F → G → Am）',
    avoidCue: '遇到和聲小調大屬七 V7（如 E7）時，第 7 音記得升半音配合導音',
  },
  {
    id: 'phrygian',
    label: 'Phrygian',
    zhName: '弗里吉安',
    brightnessLabel: '🌑 暗黑・西班牙異國',
    char: '♭2',
    deltaFromPrev: '2 → ♭2',
    family: 'minor',
    parentDegree: '大調第 3 級',
    whenToUse: '大調 iii7、佛朗明哥、中東神秘氛圍、金屬樂與電影反派配樂',
    companionCue: '伴奏出現半音壓迫 i ↔ ♭II（例：Em ↔ F 或 Cm ↔ D♭）',
    avoidCue: '一般柔和抒情小調慎用 ♭2，半音張力非常強烈',
  },
  {
    id: 'locrian',
    label: 'Locrian',
    zhName: '洛克里安',
    brightnessLabel: '🕳️ 極暗・極端懸疑',
    char: '♭5',
    deltaFromPrev: '5 → ♭5',
    family: 'minor',
    parentDegree: '大調第 7 級',
    whenToUse: '半減七和弦（m7♭5 / ø7），如小調二五一的 iiø7（Bm7♭5）那一小節',
    companionCue: '遇到 viiø7 或小調 iiø7 和弦',
    avoidCue: '因缺少穩定純五度，很少拿來當整首歌的主調中心',
  },
];

export const ChurchModesGuide: React.FC<ChurchModesGuideProps> = ({
  rootKey,
  onRootKeyChange,
  onJumpToChord,
}) => {
  const [selectedModeId, setSelectedModeId] = useState<string>('dorian');
  const [playingMidi, setPlayingMidi] = useState<number | null>(null);
  const [showAdvancedJazz, setShowAdvancedJazz] = useState(false);

  const activeScale = useMemo(
    () => buildScale(rootKey, selectedModeId, 4),
    [rootKey, selectedModeId],
  );

  const activeLesson = useMemo(
    () => MODE_SPECTRUM.find((m) => m.id === selectedModeId),
    [selectedModeId],
  );

  const advancedScales = useMemo(
    () => SCALES.filter((s) => s.category === 'advanced').map((s) => buildScale(rootKey, s.id, 4)),
    [rootKey],
  );

  const { highlights, keyBadges } = useMemo(() => {
    const h: Record<number, KeyRole> = {};
    const b: Record<number, string> = {};
    const charSet = new Set(activeScale.characteristicMidis);

    activeScale.midis.forEach((m, idx) => {
      const isRoot = idx === 0 || idx === activeScale.midis.length - 1;
      h[m] = isRoot ? 'root' : charSet.has(m) ? 'characteristic' : 'scale';
      b[m] = idx === activeScale.midis.length - 1 ? '8' : activeScale.scale.degrees[idx];
    });
    if (playingMidi !== null) h[playingMidi] = 'correct';
    return { highlights: h, keyBadges: b };
  }, [activeScale, playingMidi]);

  const preferFlats =
    rootKey.includes('b') ||
    rootKey === 'F' ||
    activeScale.scale.degrees.some((d) => d.startsWith('b'));

  const playMode = (id = selectedModeId) => {
    const built = buildScale(rootKey, id, 4);
    audioEngine.playArpeggio(
      built.midis,
      190,
      0.55,
      (m) => setPlayingMidi(m),
      () => setPlayingMidi(null),
    );
  };

  const playUpAndDown = () => {
    const seq = [...activeScale.midis, ...activeScale.descendingMidis.slice(1)];
    audioEngine.playArpeggio(
      seq,
      175,
      0.48,
      (m) => setPlayingMidi(m),
      () => setPlayingMidi(null),
    );
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Beginner-Friendly Primer — How to Read "D Dorian" + Mnemonic + 3-Second Formula */}
      <section className="aura-card grain-overlay aura-lavender rounded-[30px] p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-xs font-extrabold text-[#a1a8ff]">
            <BookOpen className="w-3.5 h-3.5" />
            STEP 07・Church Modes 教會調式完整導讀
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            先搞懂兩件事，7 個調式 5 分鐘徹底打通！
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-[#cbef6c]/30 p-4 space-y-1.5">
            <p className="font-extrabold text-[#cbef6c]">① 怎麼讀「D Dorian」？</p>
            <p className="text-white/80 leading-relaxed">
              <strong>前面音名（D）＝「家（主音）」</strong>，決定音高中心；<br />
              <strong>後面單字（Dorian）＝「情緒濾鏡（公式）」</strong>。<br />
              所以 D Dorian ＝「以 D 當家，套上 Dorian 公式（全白鍵！）」；C Dorian 則是把家搬到 C，情緒一模一樣。
            </p>
          </div>

          <div className="rounded-2xl bg-black/55 border border-[#a1a8ff]/30 p-4 space-y-1.5">
            <p className="font-extrabold text-[#a1a8ff]">② 順序口訣（7 級白鍵順序）</p>
            <p className="text-white/80 leading-relaxed">
              <strong className="text-white">I Don&apos;t Punch Like Muhammad A-Li</strong>
              <br />
              Ionian(1) · Dorian(2) · Phrygian(3) · Lydian(4) · Mixolydian(5) · Aeolian(6) · Locrian(7)。
            </p>
          </div>

          <div className="rounded-2xl bg-black/55 border border-[#f2887b]/30 p-4 space-y-1.5">
            <p className="font-extrabold text-[#f2887b]">③ 3 秒推算法（只改 1 顆音！）</p>
            <p className="text-white/80 leading-relaxed">
              <strong>大調系</strong>：Lydian = 大調 <strong>♯4</strong>｜Mixolydian = 大調 <strong>♭7</strong><br />
              <strong>小調系</strong>：Dorian = 自然小調 <strong>♮6</strong>｜Phrygian = 自然小調 <strong>♭2</strong>｜Locrian 再 <strong>♭5</strong>！
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: 12-Key Selector + Brightness Spectrum */}
      <section className="aura-card grain-overlay rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#cbef6c]/85 font-bold">
              Brightness Spectrum · Lydian → Locrian
            </p>
            <h3 className="font-display text-lg font-extrabold text-white">
              選擇「家（主音）」・點聽 ☀️ 最亮 → 🕳️ 最暗 7 階情緒光譜
            </h3>
            <p className="text-xs text-white/60 mt-0.5">
              把主音固定在 <strong className="text-white">{formatNoteDisplay(rootKey)}</strong>，每往右一格就沿五度圈多降 1 顆音！
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-0.5 rounded-full bg-[#cbef6c]/20 text-[#cbef6c]">大調系 (含 3)</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#a1a8ff]/20 text-[#a1a8ff]">小調系 (含 ♭3)</span>
          </div>
        </div>

        {/* 12-Key bar */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TWELVE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                onRootKeyChange(k);
                const built = buildScale(k, selectedModeId, 4);
                audioEngine.playArpeggio(built.midis, 165, 0.45);
              }}
              className={`py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                rootKey === k
                  ? 'bg-[#a1a8ff] text-black shadow-[0_0_18px_rgba(161,168,255,0.45)]'
                  : 'bg-black/45 text-white/75 border border-white/10 hover:text-white'
              }`}
            >
              {formatNoteDisplay(k)}
            </button>
          ))}
        </div>

        {/* Thermal brightness gradient bar */}
        <div className="h-1.5 rounded-full bg-gradient-to-r from-[#cbef6c] via-[#48f0c8] via-50% to-[#7c3aed]" />

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {MODE_SPECTRUM.map((item, idx) => {
            const isSel = selectedModeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedModeId(item.id);
                  playMode(item.id);
                }}
                className={`rounded-2xl p-2.5 border text-left transition cursor-pointer ${
                  isSel
                    ? 'bg-white text-black border-white scale-[1.02]'
                    : item.family === 'major'
                      ? 'bg-black/50 text-white border-[#cbef6c]/25 hover:border-[#cbef6c]/60'
                      : 'bg-black/50 text-white border-[#a1a8ff]/25 hover:border-[#a1a8ff]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] font-black ${isSel ? 'text-black/60' : 'text-white/45'}`}>
                    #{idx + 1}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                      isSel ? 'bg-black text-[#cbef6c]' : 'bg-[#f2887b]/20 text-[#ffb0a6]'
                    }`}
                  >
                    {item.char}
                  </span>
                </div>
                <p className="font-display text-xs font-extrabold mt-1 truncate">{item.label}</p>
                <p
                  className={`text-[11px] font-bold mt-0.5 ${
                    isSel ? 'text-black/80' : item.family === 'major' ? 'text-[#cbef6c]' : 'text-[#a1a8ff]'
                  }`}
                >
                  {item.brightnessLabel.replace(/^[^\s]+\s/, '')}
                </p>
                <p className={`text-[10px] font-mono mt-0.5 ${isSel ? 'text-black/60' : 'text-white/45'}`}>
                  {item.deltaFromPrev}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Active Mode Interactive Piano + When-To-Use Card */}
      <section className="aura-card grain-overlay aura-lavender rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {activeLesson && (
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 border border-white/15 text-[#cbef6c]">
                  {activeLesson.brightnessLabel} · {activeLesson.parentDegree}
                </span>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-black/45 text-white/80">
                {activeScale.scale.stepPattern}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                {formatNoteDisplay(rootKey)} {activeLesson?.label ?? activeScale.scale.zhName}
              </h2>
              <span className="text-sm font-bold text-[#a1a8ff]">
                {activeScale.scale.zhName}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeScale.notes.map((n, idx) => {
                const deg = activeScale.scale.degrees[idx];
                const isChar = activeScale.scale.characteristicDegrees.includes(deg);
                return (
                  <span
                    key={`${n}-${idx}`}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                      idx === 0
                        ? 'bg-[#cbef6c] text-black border-[#cbef6c]'
                        : isChar
                          ? 'bg-[#f2887b]/25 text-[#ffb0a6] border-[#f2887b]/55'
                          : 'bg-black/50 text-white border-white/15'
                    }`}
                  >
                    {formatNoteDisplay(n)}{' '}
                    <span className="opacity-70 font-mono text-[10px]">({deg})</span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => playMode()}
              className="btn-pill-white px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              上行試聽
            </button>
            <button
              type="button"
              onClick={playUpAndDown}
              className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-black/55 border border-white/20 text-white hover:bg-white/15 transition flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4" />
              上＋下行試聽
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2 text-xs text-white/75">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#cbef6c] inline-block" />
              家／主音 ({formatNoteDisplay(rootKey)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#f2887b] inline-block" />
              決定情緒的特徵音 ({activeScale.scale.characteristicDegrees.join(', ')})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#a8b0ff] inline-block" />
              其他調式組成音
            </span>
          </div>
          <PianoKeyboard
            startMidi={48}
            endMidi={84}
            highlights={highlights}
            keyBadges={keyBadges}
            preferFlats={preferFlats}
          />
        </div>

        {/* When to use + Chord Matches */}
        {activeLesson && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-2 text-white/80 leading-relaxed">
              <p className="font-extrabold text-[#cbef6c] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> 什麼時候可以用 {formatNoteDisplay(rootKey)} {activeLesson.label}？
              </p>
              <p>{activeLesson.whenToUse}</p>
              <p className="text-[#48f0c8]">🔍 伴奏線索：{activeLesson.companionCue}</p>
              <p className="text-amber-300/90">⚠️ 避開時機：{activeLesson.avoidCue}</p>
            </div>

            <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-2.5 text-white/80">
              <p className="font-extrabold text-[#a1a8ff] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> 記憶口訣與搭配延伸和弦
              </p>
              <p className="leading-relaxed">{activeScale.scale.memoryTip}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {activeScale.scale.chordMatches.map((chordId) => {
                  const displaySuffix = chordId
                    .replace('sharp11', '#11')
                    .replace('sharp9', '#9')
                    .replace('mMaj7', 'm(maj7)')
                    .replace('mMaj9', 'm(maj9)');
                  return (
                    <button
                      key={chordId}
                      type="button"
                      onClick={() => onJumpToChord?.(chordId)}
                      className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/40 hover:bg-[#f2887b] hover:text-black transition cursor-pointer"
                    >
                      {formatNoteDisplay(rootKey)}
                      {displaySuffix} 拆解 →
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Section 4: 1-Second Decision Table ("什麼時候該用哪個調式？") */}
      <section className="aura-card grain-overlay rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
            實戰 1 秒判斷表：看到什麼和弦，就用哪個調式？（主音：{formatNoteDisplay(rootKey)}）
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-black/45 text-[11px] uppercase tracking-wider text-white/55 border-b border-white/10">
                <th className="py-3 px-4">調式</th>
                <th className="py-3 px-3">特徵音</th>
                <th className="py-3 px-3">組成音</th>
                <th className="py-3 px-3">什麼時候用？</th>
                <th className="py-3 px-4 text-right">試聽</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {MODE_SPECTRUM.map((m) => {
                const built = buildScale(rootKey, m.id, 4);
                const isSel = selectedModeId === m.id;
                return (
                  <tr
                    key={m.id}
                    onClick={() => {
                      setSelectedModeId(m.id);
                      playMode(m.id);
                    }}
                    className={`cursor-pointer transition ${
                      isSel ? 'bg-[#a1a8ff]/15' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-white">{m.label}</div>
                      <div className="text-xs text-white/50">{m.brightnessLabel}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/40">
                        {m.char}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-semibold text-xs text-[#cbef6c]">
                      {built.notes.map(formatNoteDisplay).join(' · ')}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-white/75 min-w-[230px]">
                      {m.whenToUse}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedModeId(m.id);
                          playMode(m.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        試聽
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Optional Collapsible: Advanced Jazz / Derived Modes */}
      <section className="aura-card grain-overlay rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#a1a8ff] font-bold">進階補充（選讀）</p>
            <h3 className="font-display text-base font-extrabold text-white">
              爵士與衍生調式（Lydian Dominant · Phrygian Dominant · 全音階 · Altered）
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvancedJazz((v) => !v)}
            className="px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 hover:bg-white hover:text-black transition cursor-pointer"
          >
            {showAdvancedJazz ? '收合' : '展開查看 (4)'}
          </button>
        </div>

        {showAdvancedJazz && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
            {advancedScales.map((row) => (
              <button
                key={row.scale.id}
                type="button"
                onClick={() => {
                  setSelectedModeId(row.scale.id);
                  playMode(row.scale.id);
                }}
                className={`rounded-2xl p-4 border text-left transition cursor-pointer ${
                  selectedModeId === row.scale.id
                    ? 'bg-[#a1a8ff]/20 border-[#a1a8ff]'
                    : 'bg-black/45 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-white">{row.scale.zhName}</span>
                  <span className="text-[11px] font-mono text-[#f2887b]">
                    {row.scale.degrees.join('-')}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#cbef6c] mt-1">
                  {row.notes.map(formatNoteDisplay).join(' · ')}
                </p>
                <p className="text-[11px] text-white/65 mt-1.5 leading-relaxed">
                  {row.scale.memoryTip}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
