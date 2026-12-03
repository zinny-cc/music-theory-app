import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  CIRCLE_OF_FIFTHS,
  HARMONIC_FUNCTION_META,
  describeKeySignature,
  formatNoteDisplay,
  formatSymbolDisplay,
  getDiatonicChords,
  type CircleKeyEntry,
} from '../theory';
import { audioEngine } from '../audio/synth';
import { PianoKeyboard, type KeyRole } from './PianoKeyboard';
import { StaffPreview } from './StaffPreview';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

export const CircleOfFifths: React.FC = () => {
  const [selectedPos, setSelectedPos] = useState(0);
  const [mode, setMode] = useState<'major' | 'minor'>('major');
  const [activeChordIdx, setActiveChordIdx] = useState<number | null>(0);
  const [useSeventh, setUseSeventh] = useState(false);

  const entry: CircleKeyEntry = CIRCLE_OF_FIFTHS[selectedPos];
  const tonic = mode === 'major' ? entry.majorKey : entry.minorKey;

  const diatonic = useMemo(() => getDiatonicChords(tonic, mode, 4), [tonic, mode]);

  const pianoHighlights = useMemo(() => {
    const map: Record<number, KeyRole> = {};
    if (activeChordIdx !== null && diatonic[activeChordIdx]) {
      const chord = diatonic[activeChordIdx];
      const midis = useSeventh ? chord.seventhMidis : chord.triadMidis;
      midis.forEach((m, i) => {
        map[m] = i === 0 ? 'root' : 'lower';
      });
    } else {
      diatonic.forEach((d, i) => {
        map[d.noteMidi] = i === 0 ? 'root' : 'scale';
      });
    }
    return map;
  }, [diatonic, activeChordIdx, useSeventh]);

  const handleSelectKey = (pos: number, targetMode: 'major' | 'minor') => {
    setSelectedPos(pos);
    setMode(targetMode);
    setActiveChordIdx(0);
    const nextEntry = CIRCLE_OF_FIFTHS[pos];
    const nextTonic = targetMode === 'major' ? nextEntry.majorKey : nextEntry.minorKey;
    const nextChords = getDiatonicChords(nextTonic, targetMode, 4);
    audioEngine.playChord(useSeventh ? nextChords[0].seventhMidis : nextChords[0].triadMidis);
  };

  const handlePlayScale = () => {
    setActiveChordIdx(null);
    const midis = [...diatonic.map((d) => d.noteMidi), diatonic[0].noteMidi + 12];
    audioEngine.playArpeggio(midis, 175, 0.55);
  };

  const handlePlayDegreeChord = (idx: number) => {
    setActiveChordIdx(idx);
    const chord = diatonic[idx];
    audioEngine.playChord(useSeventh ? chord.seventhMidis : chord.triadMidis);
  };

  const preferFlats = entry.accidentalType === 'flat';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Thermal-Ring SVG Circle of Fifths */}
        <div className="lg:col-span-5 aura-card grain-overlay rounded-3xl p-5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#cbef6c]/80 font-semibold">
                Circle of Fifths
              </p>
              <h3 className="font-display text-lg font-bold text-[#cbef6c]">互動五度圈</h3>
            </div>
            <div className="flex items-center gap-1.5 bg-black/50 p-1 rounded-full border border-white/10">
              <button
                type="button"
                onClick={() => handleSelectKey(selectedPos, 'major')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  mode === 'major' ? 'bg-white text-black' : 'text-white/65 hover:text-white'
                }`}
              >
                外圈大調
              </button>
              <button
                type="button"
                onClick={() => handleSelectKey(selectedPos, 'minor')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  mode === 'minor' ? 'bg-white text-black' : 'text-white/65 hover:text-white'
                }`}
              >
                內圈小調
              </button>
            </div>
          </div>

          <svg viewBox="0 0 360 360" className="w-full max-w-[350px] h-auto select-none">
            <defs>
              <radialGradient id="thermalGlowBg" cx="50%" cy="50%" r="52%">
                <stop offset="56%" stopColor="#141416" />
                <stop offset="76%" stopColor="rgba(76, 138, 42, 0.35)" />
                <stop offset="88%" stopColor="rgba(255, 92, 62, 0.4)" />
                <stop offset="100%" stopColor="rgba(161, 168, 255, 0.08)" />
              </radialGradient>
            </defs>

            <circle cx={180} cy={180} r={172} fill="url(#thermalGlowBg)" />

            {CIRCLE_OF_FIFTHS.map((item) => {
              const centerAngle = item.position * 30;
              const startDeg = centerAngle - 15;
              const endDeg = centerAngle + 15;
              const isMajorSelected = selectedPos === item.position && mode === 'major';
              const isMinorSelected = selectedPos === item.position && mode === 'minor';
              const isSameKeySig = selectedPos === item.position;

              const outerLabelPos = polarToCartesian(180, 180, 140, centerAngle);
              const innerLabelPos = polarToCartesian(180, 180, 96, centerAngle);

              const accBadge =
                item.accidentalsCount === 0
                  ? '0'
                  : item.accidentalsCount > 0
                    ? `${item.accidentalsCount}♯`
                    : `${Math.abs(item.accidentalsCount)}♭`;

              return (
                <g key={item.position}>
                  {/* Outer Major Sector */}
                  <path
                    d={describeSectorPath(180, 180, 114, 166, startDeg, endDeg)}
                    fill={
                      isMajorSelected
                        ? '#cbef6c'
                        : isSameKeySig
                          ? 'rgba(203, 239, 108, 0.22)'
                          : 'rgba(20, 20, 24, 0.84)'
                    }
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth={1.2}
                    onClick={() => handleSelectKey(item.position, 'major')}
                    className="cursor-pointer transition-colors hover:fill-white/15"
                  />
                  <text
                    x={outerLabelPos.x}
                    y={outerLabelPos.y - 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={item.enharmonicMajor ? '11.5' : '14'}
                    fontWeight="800"
                    fill={isMajorSelected ? '#0a0a0c' : '#f5f5f7'}
                    className="pointer-events-none"
                  >
                    {formatNoteDisplay(item.majorKey)}
                  </text>
                  <text
                    x={outerLabelPos.x}
                    y={outerLabelPos.y + 13}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="8.5"
                    fontWeight="700"
                    fill={isMajorSelected ? '#1c1c1e' : 'rgba(255,255,255,0.5)'}
                    className="pointer-events-none"
                  >
                    {accBadge}
                  </text>

                  {/* Inner Relative Minor Sector */}
                  <path
                    d={describeSectorPath(180, 180, 74, 113, startDeg, endDeg)}
                    fill={
                      isMinorSelected
                        ? '#a1a8ff'
                        : isSameKeySig
                          ? 'rgba(161, 168, 255, 0.22)'
                          : 'rgba(16, 16, 20, 0.92)'
                    }
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={1.1}
                    onClick={() => handleSelectKey(item.position, 'minor')}
                    className="cursor-pointer transition-colors hover:fill-white/15"
                  />
                  <text
                    x={innerLabelPos.x}
                    y={innerLabelPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={isMinorSelected ? '#0a0a0c' : 'rgba(255,255,255,0.78)'}
                    className="pointer-events-none"
                  >
                    {formatNoteDisplay(item.minorKey)}m
                  </text>
                </g>
              );
            })}

            {/* Center hub */}
            <circle cx={180} cy={180} r={70} fill="#111114" stroke="rgba(255,255,255,0.16)" strokeWidth={1.5} />
            <text
              x={180}
              y={166}
              textAnchor="middle"
              fontSize="24"
              fontWeight="800"
              fill={mode === 'major' ? '#cbef6c' : '#a1a8ff'}
            >
              {formatNoteDisplay(tonic)}
              {mode === 'minor' ? 'm' : ''}
            </text>
            <text x={180} y={188} textAnchor="middle" fontSize="11" fontWeight="700" fill="rgba(255,255,255,0.75)">
              {mode === 'major' ? '大調 Major' : '自然小調 Minor'}
            </text>
            <text x={180} y={206} textAnchor="middle" fontSize="9.5" fill="rgba(255,255,255,0.48)">
              關係調：{mode === 'major' ? `${formatNoteDisplay(entry.minorKey)}m` : `${formatNoteDisplay(entry.majorKey)} 大調`}
            </text>
          </svg>

          {/* Key signature staff */}
          <div className="w-full mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-white/50">調號資訊</p>
              <p className="text-sm font-bold text-white/90">{describeKeySignature(entry)}</p>
            </div>
            <StaffPreview
              accidentalsCount={entry.accidentalsCount}
              accentColor={mode === 'major' ? '#cbef6c' : '#a1a8ff'}
            />
          </div>
        </div>

        {/* Right panel: 7 Scale Degrees (主音～導音/下主音) + Harmonic Functions + Diatonic Chords */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aura-card grain-overlay aura-emerald rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-white/55">
                  Scale Degrees &amp; Harmonic Functions
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#cbef6c]">
                  {formatNoteDisplay(tonic)} {mode === 'major' ? '大調' : '自然小調'}・七大音級與順階和弦
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUseSeventh((v) => !v)}
                  className="px-3.5 py-2 rounded-full text-xs font-bold border border-white/15 bg-black/45 text-white hover:bg-white/10 transition"
                >
                  {useSeventh ? '切換：順階三和弦' : '切換：順階七和弦'}
                </button>
                <button
                  type="button"
                  onClick={handlePlayScale}
                  className="btn-pill-white px-4 py-2 text-xs flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  試聽音階
                </button>
              </div>
            </div>

            {/* 3 Harmonic Function Legend Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
              {(['T', 'SD', 'D'] as const).map((fn) => {
                const meta = HARMONIC_FUNCTION_META[fn];
                return (
                  <div
                    key={fn}
                    className="rounded-2xl bg-black/45 border border-white/10 px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-white" style={{ color: meta.color }}>
                      {meta.zh}
                    </span>
                    <p className="text-white/60 mt-0.5 leading-snug">{meta.summary}</p>
                  </div>
                );
              })}
            </div>

            {/* 7 Degrees Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {diatonic.map((slot, idx) => {
                const isSelected = activeChordIdx === idx;
                const fnMeta = HARMONIC_FUNCTION_META[slot.degreeInfo.harmonicFunction];
                const chordSymbol = useSeventh ? slot.seventhSymbol : slot.triadSymbol;
                const roman = useSeventh ? slot.degreeInfo.romanSeventh : slot.degreeInfo.romanTriad;

                return (
                  <button
                    key={slot.degreeInfo.degree}
                    type="button"
                    onClick={() => handlePlayDegreeChord(idx)}
                    className={`text-left rounded-2xl p-3 border transition cursor-pointer ${
                      isSelected
                        ? 'bg-white text-black border-white shadow-[0_0_24px_rgba(203,239,108,0.28)]'
                        : 'bg-black/55 text-white border-white/10 hover:border-white/30 hover:bg-black/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                          isSelected ? 'bg-black/15 text-black' : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {slot.degreeInfo.degree} 級・{roman}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          isSelected
                            ? 'bg-black text-white border-black'
                            : fnMeta.badgeClass
                        }`}
                      >
                        {slot.degreeInfo.harmonicFunction}
                      </span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between">
                      <div>
                        <span className="text-lg font-extrabold tracking-tight">
                          {formatSymbolDisplay(chordSymbol)}
                        </span>
                        <span
                          className={`ml-2 text-xs font-semibold ${
                            isSelected ? 'text-black/70' : 'text-white/55'
                          }`}
                        >
                          音：{formatNoteDisplay(slot.noteName)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-1">
                      <p
                        className={`text-xs font-bold ${
                          isSelected ? 'text-black' : 'text-[#cbef6c]'
                        }`}
                      >
                        {slot.degreeInfo.zhName}{' '}
                        <span className={isSelected ? 'text-black/60 font-medium' : 'text-white/45 font-medium'}>
                          {slot.degreeInfo.enName}
                        </span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active degree detailed note */}
            {activeChordIdx !== null && diatonic[activeChordIdx] && (
              <div className="mt-4 rounded-2xl bg-black/55 border border-white/10 px-4 py-3 text-xs text-white/80 leading-relaxed">
                <span className="font-bold text-[#cbef6c]">
                  第 {diatonic[activeChordIdx].degreeInfo.degree} 級・
                  {diatonic[activeChordIdx].degreeInfo.zhName}（
                  {diatonic[activeChordIdx].degreeInfo.enName}）：
                </span>
                {diatonic[activeChordIdx].degreeInfo.description}
              </div>
            )}
          </div>

          {/* Piano keyboard preview */}
          <PianoKeyboard
            startMidi={48}
            endMidi={84}
            highlights={pianoHighlights}
            preferFlats={preferFlats}
            compact
          />
        </div>
      </div>
    </div>
  );
};
