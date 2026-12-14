import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Layers, Music, Play, Sparkles, Square, Volume2 } from 'lucide-react';
import {
  MODAL_IMPROV_WORLDS,
  TWELVE_KEYS,
  formatNoteDisplay,
  formatSymbolDisplay,
  resolveModalImprov,
  type ImprovModeId,
  type StandardKey,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';

interface ModalImprovLabProps {
  rootKey: StandardKey;
  onRootKeyChange: (key: StandardKey) => void;
}

type OverlayMode = 'pentatonic' | 'triadPair';
type VoicingStyle = 'standard' | 'quartal';

export const ModalImprovLab: React.FC<ModalImprovLabProps> = ({
  rootKey,
  onRootKeyChange,
}) => {
  const [modeId, setModeId] = useState<ImprovModeId>('dorian');
  const [overlay, setOverlay] = useState<OverlayMode>('pentatonic');
  const [voicingStyle, setVoicingStyle] = useState<VoicingStyle>('standard');
  const [bpm, setBpm] = useState<number>(86);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [activeChordSlot, setActiveChordSlot] = useState<0 | 1 | null>(null);
  const [activeBeat, setActiveBeat] = useState<number>(0);
  const [demoMidi, setDemoMidi] = useState<number | null>(null);

  const resolved = useMemo(
    () => resolveModalImprov(rootKey, modeId),
    [rootKey, modeId],
  );

  // Stop background vamp cleanly on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopVampLoop();
      audioEngine.stopAllScheduled();
    };
  }, []);

  // Restart loop seamlessly if rootKey, modeId, bpm, or voicingStyle changes while looping
  useEffect(() => {
    if (!isLooping) return;
    const chordA = voicingStyle === 'quartal' ? resolved.vampA.quartalMidis : resolved.vampA.midis;
    const chordB = voicingStyle === 'quartal' ? resolved.vampB.quartalMidis : resolved.vampB.midis;
    audioEngine.startVampLoop(chordA, chordB, bpm, (idx, beat) => {
      setActiveChordSlot(idx);
      setActiveBeat(beat);
    });
  }, [isLooping, resolved, bpm, voicingStyle]);

  const toggleLoop = () => {
    if (isLooping) {
      audioEngine.stopVampLoop();
      setIsLooping(false);
      setActiveChordSlot(null);
    } else {
      setIsLooping(true);
    }
  };

  const handleSelectMode = (nextMode: ImprovModeId) => {
    setModeId(nextMode);
    setDemoMidi(null);
  };

  const handlePlayDemoLick = () => {
    audioEngine.playTimedLick(resolved.demoLickEvents, (m) => setDemoMidi(m));
  };

  const pianoHighlights = useMemo(() => {
    const h: Record<number, KeyRole> = {};
    if (overlay === 'pentatonic') {
      resolved.pentatonicMidis.forEach((m) => {
        h[m] = 'lower'; // Lavender = safe pentatonic
      });
      resolved.secondaryToneMidis.forEach((m) => {
        h[m] = 'scale';
      });
      resolved.primaryColorMidis.forEach((m) => {
        h[m] = 'upper'; // Coral = primary characteristic color tone!
      });
      resolved.rootMidis.forEach((m) => {
        h[m] = 'root'; // Acid lime = tonic anchor
      });
    } else {
      resolved.triadA.midisInRange.forEach((m) => {
        h[m] = 'lower'; // Lavender = Triad A
      });
      resolved.triadB.midisInRange.forEach((m) => {
        h[m] = 'upper'; // Coral = Triad B (zero overlap!)
      });
    }

    if (demoMidi !== null) {
      h[demoMidi] = 'correct'; // Electric cyan flash when demo lick hits a note
    }
    return h;
  }, [resolved, overlay, demoMidi]);

  const preferFlats =
    rootKey.includes('b') ||
    rootKey === 'F' ||
    modeId === 'phrygian' ||
    modeId === 'mixolydian';

  return (
    <div className="space-y-6">
      {/* Section 1: Tonal vs Modal Thinking + 3 Improv Weapons */}
      <section className="aura-card grain-overlay aura-hero rounded-[30px] p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-xs font-extrabold text-[#cbef6c]">
            <BookOpen className="w-3.5 h-3.5" />
            STEP 09・Modal Thinking &amp; Improvisation
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            調式思維與即興實戰工作台
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-3xl">
            傳統<strong className="text-white">調性思維（Tonal）</strong>靠 <code className="text-[#f2887b]">V7 → I</code> 推進故事；
            <strong className="text-[#cbef6c]">調式思維（Modal）</strong>則刻意關掉導音引力，在 1～2 個和弦上停留呼吸，讓你不用追著和弦跑，專心玩<strong>節奏、留白與特徵音色彩</strong>！
          </p>
        </div>

        {/* 3 Improv Weapons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1">
            <p className="font-extrabold text-[#a1a8ff]">🛡️ 武器 1：五聲音階安全網</p>
            <p className="text-white/75 leading-relaxed">
              用藍紫色的五聲音階流暢造句（怎麼彈都不踩雷），在句尾或強拍輕點<strong>珊瑚紅特徵音</strong>，味道瞬間高級！
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1">
            <p className="font-extrabold text-[#f2887b]">🔺 武器 2：Triad Pairs 三和弦對</p>
            <p className="text-white/75 leading-relaxed">
              戒掉上下爬音階！交替拆彈調式內<strong>相鄰且零重疊的兩組三和弦</strong>（如 Dorian 的 Dm ↔ Em、Lydian 的 C ↔ D），立刻有爵士線條。
            </p>
          </div>
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1">
            <p className="font-extrabold text-[#cbef6c]">🌬️ 武器 3：動機重複＋留白</p>
            <p className="text-white/75 leading-relaxed">
              彈 3～4 顆音的短句 → <strong>刻意空 2 拍呼吸</strong> → 用相同節奏微調音高再回聲一次，把尾音停在特徵音上！
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Mode World & 12-Key Selector */}
      <section className="aura-card grain-overlay rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#a1a8ff] font-bold">
              Choose Your Modal World
            </p>
            <h3 className="font-display text-lg font-extrabold text-white">
              選擇即興調式世界與主音
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onRootKeyChange(resolved.spec.recommendedKey)}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#cbef6c]/15 text-[#cbef6c] border border-[#cbef6c]/35 hover:bg-[#cbef6c] hover:text-black transition cursor-pointer"
          >
            切到新手全白鍵／推薦主音 ({resolved.spec.recommendedKey})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {MODAL_IMPROV_WORLDS.map((w) => {
            const active = w.id === modeId;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSelectMode(w.id)}
                className={`rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                  active
                    ? 'bg-white text-black border-white shadow-[0_0_24px_rgba(255,255,255,0.2)]'
                    : 'bg-black/50 text-white border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                      active ? 'bg-black text-white' : 'bg-white/10'
                    }`}
                    style={!active ? { color: w.accentHex } : undefined}
                  >
                    特徵音 {w.primaryColorDegree}
                  </span>
                  <span className={`text-[10px] font-mono ${active ? 'text-black/60' : 'text-white/45'}`}>
                    {w.vamp.chordA.roman} ↔ {w.vamp.chordB.roman}
                  </span>
                </div>
                <p className="font-display text-sm font-extrabold mt-2">{w.zhName}</p>
                <p className={`text-[11px] mt-0.5 ${active ? 'text-black/70' : 'text-white/55'}`}>
                  {w.vibeTag}
                </p>
              </button>
            );
          })}
        </div>

        {/* 12-Key Bar */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 pt-1">
          {TWELVE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onRootKeyChange(k)}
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
      </section>

      {/* Section 3: LIVE MODAL VAMP LOOPER + IMPROV PIANO WORKBENCH */}
      <section className="aura-card grain-overlay aura-lavender rounded-3xl p-5 sm:p-6 space-y-5">
        {/* Backing Track Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/12">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-black/55 border border-white/15 text-[#cbef6c]">
                Modal Vamp 自動伴奏機
              </span>
              <span className="text-xs text-white/65">
                {formatNoteDisplay(rootKey)} {resolved.spec.zhName}
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {formatSymbolDisplay(resolved.vampA.symbol)} ↔{' '}
              {formatSymbolDisplay(resolved.vampB.symbol)}
            </h3>
            <p className="text-xs text-white/70">{resolved.spec.vamp.vampDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleLoop}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
                isLooping
                  ? 'bg-[#f2887b] text-black shadow-[0_0_24px_rgba(242,136,123,0.45)]'
                  : 'btn-pill-white'
              }`}
            >
              {isLooping ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  停止循環伴奏
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  開始循環伴奏
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePlayDemoLick}
              className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-black/55 border border-[#cbef6c]/45 text-[#cbef6c] hover:bg-[#cbef6c] hover:text-black transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Music className="w-4 h-4" />
              聽一句示範樂句
            </button>
          </div>
        </div>

        {/* Live 2-Chord Vamp Indicator + Tempo / Voicing Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 grid grid-cols-2 gap-2.5">
            {[
              { slot: 0 as const, vamp: resolved.vampA },
              { slot: 1 as const, vamp: resolved.vampB },
            ].map(({ slot, vamp }) => {
              const activeNow = isLooping && activeChordSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() =>
                    audioEngine.playChord(
                      voicingStyle === 'quartal' ? vamp.quartalMidis : vamp.midis,
                      1.3,
                    )
                  }
                  className={`rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                    activeNow
                      ? 'bg-white text-black border-white scale-[1.02]'
                      : 'bg-black/55 text-white border-white/12 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-mono font-bold ${activeNow ? 'text-black/65' : 'text-white/50'}`}>
                      Bar {slot + 1} · {vamp.roman}
                    </span>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3].map((b) => (
                        <span
                          key={b}
                          className={`w-1.5 h-1.5 rounded-full ${
                            activeNow && activeBeat === b
                              ? 'bg-black scale-125'
                              : activeNow
                                ? 'bg-black/25'
                                : 'bg-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="font-display text-xl font-extrabold mt-1">
                    {formatSymbolDisplay(vamp.symbol)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center justify-end gap-2">
            {/* BPM selector */}
            <div className="flex items-center gap-1 bg-black/55 p-1 rounded-full border border-white/12">
              {[
                { label: '72 慢', val: 72 },
                { label: '86 適中', val: 86 },
                { label: '108 輕快', val: 108 },
              ].map((sp) => (
                <button
                  key={sp.val}
                  type="button"
                  onClick={() => setBpm(sp.val)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                    bpm === sp.val ? 'bg-white text-black' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>

            {/* Standard vs Quartal Voicing toggle */}
            <button
              type="button"
              onClick={() => setVoicingStyle((v) => (v === 'standard' ? 'quartal' : 'standard'))}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                voicingStyle === 'quartal'
                  ? 'bg-[#48f0c8]/20 text-[#48f0c8] border-[#48f0c8]/50'
                  : 'bg-black/55 text-white/75 border-white/15 hover:text-white'
              }`}
              title="四度堆疊和弦（Quartal Voicing）是 Miles Davis 調式爵士招牌伴奏！"
            >
              伴奏：{voicingStyle === 'quartal' ? '四度堆疊 Quartal' : '標準七和弦'}
            </button>
          </div>
        </div>

        {/* Piano Overlay Mode Switcher + Live Playable 3-Octave Piano */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-black/55 p-1 rounded-full border border-white/12">
              <button
                type="button"
                onClick={() => setOverlay('pentatonic')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  overlay === 'pentatonic' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                }`}
              >
                塗層 A：五聲安全網 ＋ 特徵音
              </button>
              <button
                type="button"
                onClick={() => setOverlay('triadPair')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  overlay === 'triadPair' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                }`}
              >
                塗層 B：Triad Pairs 三和弦對
              </button>
            </div>

            {overlay === 'pentatonic' ? (
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/75">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#cbef6c] inline-block" />
                  主音 ({formatNoteDisplay(rootKey)})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9fa8ff] inline-block" />
                  安全五聲音
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f2887b] inline-block" />
                  靈魂特徵音 ({resolved.spec.primaryColorDegree})
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => audioEngine.playArpeggio(resolved.triadA.sampleMidis, 160, 0.55)}
                  className="px-3 py-1 rounded-full font-extrabold bg-[#9fa8ff]/20 text-[#b8bfff] border border-[#9fa8ff]/45 hover:bg-[#9fa8ff] hover:text-black transition inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  {formatSymbolDisplay(resolved.triadA.symbol)} ({resolved.triadA.notes.map(formatNoteDisplay).join('-')})
                </button>
                <span className="text-white/45 font-bold">↔</span>
                <button
                  type="button"
                  onClick={() => audioEngine.playArpeggio(resolved.triadB.sampleMidis, 160, 0.55)}
                  className="px-3 py-1 rounded-full font-extrabold bg-[#f2887b]/20 text-[#ffb0a6] border border-[#f2887b]/45 hover:bg-[#f2887b] hover:text-black transition inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  {formatSymbolDisplay(resolved.triadB.symbol)} ({resolved.triadB.notes.map(formatNoteDisplay).join('-')})
                </button>
              </div>
            )}
          </div>

          <PianoKeyboard
            startMidi={48}
            endMidi={84}
            highlights={pianoHighlights}
            preferFlats={preferFlats}
          />

          <p className="text-[11px] text-white/55 text-center">
            💡 伴奏播放時，直接用滑鼠或手指點上方發亮的琴鍵就能即時跟著即興！建議在高八度（C4–C6）彈奏旋律。
          </p>
        </div>

        {/* Triad Pair Tip + 3-Step Practice Recipe */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1.5 text-white/80 leading-relaxed">
            <p className="font-extrabold text-[#48f0c8] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Triad Pairs 三和弦對密技（零重疊 6 音）
            </p>
            <p>{resolved.spec.triadPair.tip}</p>
            <p className="text-white/60">
              本調音階全部 7 音：
              <strong className="text-[#cbef6c] ml-1">
                {resolved.scaleNotes.map(formatNoteDisplay).join(' · ')}
              </strong>
            </p>
          </div>

          <div className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-1.5 text-white/80 leading-relaxed">
            <p className="font-extrabold text-[#cbef6c] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 3 步馬上彈出第一段 {resolved.spec.id.toUpperCase()} 即興
            </p>
            <ol className="list-decimal list-inside space-y-1 text-white/75">
              {resolved.spec.practiceSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
};
