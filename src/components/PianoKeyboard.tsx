import React, { useMemo } from 'react';
import { isBlackKey, midiToNoteLabel, mod12 } from '../theory/notes';
import { audioEngine } from '../audio/synth';

export type KeyRole =
  | 'default'
  | 'selected'
  | 'lower'
  | 'upper'
  | 'overlap'
  | 'root'
  | 'characteristic'
  | 'scale'
  | 'correct'
  | 'wrong';

export interface PianoKeyboardProps {
  startMidi?: number; // default 48 (C3)
  endMidi?: number; // default 84 (C6)
  /** Map MIDI -> role for rich color-coded visualization */
  highlights?: Record<number, KeyRole>;
  /** Optional custom short label per MIDI (e.g. '1', '3', '5', 'b7', '9') */
  keyBadges?: Record<number, string>;
  /** Currently selected MIDIs in quiz input mode */
  selectedMidis?: number[];
  /** Interactive click handler */
  onKeyClick?: (midi: number) => void;
  /** Whether clicking plays sound immediately */
  playSoundOnClick?: boolean;
  /** Show note labels (C3, D, E...) on white keys */
  showNoteNames?: boolean;
  /** Prefer flat spelling on black keys */
  preferFlats?: boolean;
  compact?: boolean;
}

const WHITE_KEY_WIDTH = 36;
const BLACK_KEY_WIDTH = 22;

function getRoleFill(role: KeyRole, black: boolean): string {
  switch (role) {
    case 'selected':
      return black ? '#b4db4c' : '#cbef6c';
    case 'lower':
      return black ? '#7680ff' : '#9fa8ff';
    case 'upper':
      return black ? '#ef6858' : '#f2887b';
    case 'overlap':
      return 'url(#overlapGradient)';
    case 'root':
      return black ? '#b8e34d' : '#cbef6c';
    case 'characteristic':
      return black ? '#f26b5b' : '#ff8c7a';
    case 'scale':
      return black ? '#7a84f5' : '#a8b0ff';
    case 'correct':
      return black ? '#22d99a' : '#48f0c8';
    case 'wrong':
      return black ? '#e11d48' : '#fb7185';
    default:
      return black ? '#17171b' : '#f4f4f7';
  }
}

function getRoleTextColor(role: KeyRole, black: boolean): string {
  if (role === 'default') return black ? '#9ca3af' : '#52525b';
  return '#0a0a0c';
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  startMidi = 48,
  endMidi = 84,
  highlights = {},
  keyBadges = {},
  selectedMidis = [],
  onKeyClick,
  playSoundOnClick = true,
  showNoteNames = true,
  preferFlats = false,
  compact = false,
}) => {
  const { whiteKeys, blackKeys, totalWidth } = useMemo(() => {
    const whites: Array<{ midi: number; x: number }> = [];
    const blacks: Array<{ midi: number; x: number }> = [];
    let whiteIdx = 0;

    for (let midi = startMidi; midi <= endMidi; midi++) {
      if (!isBlackKey(midi)) {
        whites.push({ midi, x: whiteIdx * WHITE_KEY_WIDTH });
        whiteIdx += 1;
      } else {
        // Place black key straddling the boundary between previous and next white key
        const prevWhiteX = Math.max(0, (whiteIdx - 1) * WHITE_KEY_WIDTH);
        blacks.push({
          midi,
          x: prevWhiteX + WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2,
        });
      }
    }

    return {
      whiteKeys: whites,
      blackKeys: blacks,
      totalWidth: whiteIdx * WHITE_KEY_WIDTH,
    };
  }, [startMidi, endMidi]);

  const selectedSet = useMemo(() => new Set(selectedMidis), [selectedMidis]);
  const whiteHeight = compact ? 116 : 142;
  const blackHeight = compact ? 70 : 88;

  const handlePress = (midi: number) => {
    if (playSoundOnClick) {
      audioEngine.playNote(midi, 0.75, 0.24);
    }
    onKeyClick?.(midi);
  };

  return (
    <div className="w-full overflow-x-auto pb-1 select-none">
      <div className="min-w-[560px] mx-auto rounded-2xl bg-[#111114] p-2.5 border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.55)]">
        <svg
          viewBox={`0 0 ${totalWidth} ${whiteHeight}`}
          className="w-full h-auto block"
          role="group"
          aria-label="互動鋼琴鍵盤"
        >
          <defs>
            <linearGradient id="overlapGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9fa8ff" />
              <stop offset="50%" stopColor="#48f0c8" />
              <stop offset="100%" stopColor="#f2887b" />
            </linearGradient>
          </defs>

          {/* White keys */}
          {whiteKeys.map(({ midi, x }) => {
            const role: KeyRole = highlights[midi] ?? (selectedSet.has(midi) ? 'selected' : 'default');
            const isHighlighted = role !== 'default';
            const label = midiToNoteLabel(midi, preferFlats);
            const isC = mod12(midi) === 0;
            const badge = keyBadges[midi];

            return (
              <g
                key={midi}
                onClick={() => handlePress(midi)}
                className="cursor-pointer group"
                data-midi={midi}
              >
                <rect
                  x={x + 1}
                  y={1}
                  width={WHITE_KEY_WIDTH - 2}
                  height={whiteHeight - 2}
                  rx={6}
                  fill={getRoleFill(role, false)}
                  stroke={isHighlighted ? '#ffffff' : '#27272c'}
                  strokeWidth={isHighlighted ? 1.5 : 1}
                  className="transition-colors duration-150"
                />
                {badge && (
                  <g>
                    <circle
                      cx={x + WHITE_KEY_WIDTH / 2}
                      cy={whiteHeight - 36}
                      r={10}
                      fill="#0a0a0c"
                      fillOpacity={0.85}
                    />
                    <text
                      x={x + WHITE_KEY_WIDTH / 2}
                      y={whiteHeight - 32.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {badge}
                    </text>
                  </g>
                )}
                {showNoteNames && (
                  <text
                    x={x + WHITE_KEY_WIDTH / 2}
                    y={whiteHeight - 10}
                    textAnchor="middle"
                    fontSize={isC ? '10.5' : '9.5'}
                    fontWeight={isC || isHighlighted ? '800' : '600'}
                    fill={getRoleTextColor(role, false)}
                  >
                    {isC ? label : label.replace(/\d+$/, '')}
                  </text>
                )}
              </g>
            );
          })}

          {/* Black keys */}
          {blackKeys.map(({ midi, x }) => {
            const role: KeyRole = highlights[midi] ?? (selectedSet.has(midi) ? 'selected' : 'default');
            const isHighlighted = role !== 'default';
            const badge = keyBadges[midi];
            const rawLabel = midiToNoteLabel(midi, preferFlats).replace(/\d+$/, '');

            return (
              <g
                key={midi}
                onClick={() => handlePress(midi)}
                className="cursor-pointer"
                data-midi={midi}
              >
                <rect
                  x={x}
                  y={1}
                  width={BLACK_KEY_WIDTH}
                  height={blackHeight}
                  rx={4.5}
                  fill={getRoleFill(role, true)}
                  stroke={isHighlighted ? '#ffffff' : '#09090b'}
                  strokeWidth={isHighlighted ? 1.4 : 1}
                  className="transition-colors duration-150"
                />
                {badge ? (
                  <text
                    x={x + BLACK_KEY_WIDTH / 2}
                    y={blackHeight - 12}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="800"
                    fill="#0a0a0c"
                  >
                    {badge}
                  </text>
                ) : isHighlighted ? (
                  <text
                    x={x + BLACK_KEY_WIDTH / 2}
                    y={blackHeight - 12}
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="800"
                    fill="#0a0a0c"
                  >
                    {rawLabel}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
