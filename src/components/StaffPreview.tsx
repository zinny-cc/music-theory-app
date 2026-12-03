import React from 'react';

interface StaffPreviewProps {
  accidentalsCount: number; // +1..+6 sharps, -1..-6 flats, 0 none
  accentColor?: string;
}

// Y positions on a 5-line treble staff where lines are at y = 24, 34, 44, 54, 64 (spacing = 10)
const SHARP_Y = [24, 39, 19, 34, 49, 29, 44]; // F5, C5, G5, D5, A4, E5, B4
const FLAT_Y = [44, 29, 49, 34, 54, 39, 59]; // B4, E5, A4, D5, G4, C5, F4

export const StaffPreview: React.FC<StaffPreviewProps> = ({
  accidentalsCount,
  accentColor = '#cbef6c',
}) => {
  const count = Math.min(7, Math.abs(accidentalsCount));
  const isSharp = accidentalsCount > 0;
  const positions = isSharp ? SHARP_Y.slice(0, count) : FLAT_Y.slice(0, count);

  return (
    <svg viewBox="0 0 185 84" className="w-full max-w-[185px] h-auto" aria-label="五線譜調號預覽">
      {/* 5 staff lines */}
      {[24, 34, 44, 54, 64].map((y) => (
        <line
          key={y}
          x1={8}
          y1={y}
          x2={177}
          y2={y}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1.1}
        />
      ))}

      {/* Treble clef glyph */}
      <text
        x={14}
        y={62}
        fontSize="54"
        fill="rgba(255,255,255,0.85)"
        fontFamily="serif"
      >
        𝄞
      </text>

      {/* Accidentals */}
      {count === 0 ? (
        <text
          x={68}
          y={48}
          fontSize="11.5"
          fill="rgba(255,255,255,0.48)"
          fontWeight="600"
        >
          無升降記號
        </text>
      ) : (
        positions.map((y, idx) => (
          <text
            key={idx}
            x={58 + idx * 16}
            y={y + 6}
            fontSize="20"
            fontWeight="700"
            fill={accentColor}
          >
            {isSharp ? '♯' : '♭'}
          </text>
        ))
      )}
    </svg>
  );
};
