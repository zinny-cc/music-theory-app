export type NoteLetter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export interface ParsedNote {
  letter: NoteLetter;
  accidental: number; // -2 (bb), -1 (b), 0, +1 (#), +2 (##)
}

export interface Pitch extends ParsedNote {
  octave: number;
}

export const LETTERS: NoteLetter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const LETTER_PITCH_CLASS: Record<NoteLetter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** 12 standard tonic/root selector keys balancing sharp and flat keys */
export const TWELVE_KEYS = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

export type StandardKey = (typeof TWELVE_KEYS)[number];

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

export function parseNoteName(name: string): ParsedNote {
  const trimmed = name.trim();
  const letter = trimmed[0]?.toUpperCase() as NoteLetter;
  if (!LETTERS.includes(letter)) {
    throw new Error(`Invalid note name: "${name}"`);
  }
  const rest = trimmed.slice(1);
  let accidental = 0;
  for (const ch of rest) {
    if (ch === '#' || ch === '♯') accidental += 1;
    else if (ch === 'b' || ch === '♭') accidental -= 1;
    else if (ch === '𝄪') accidental += 2;
    else if (ch === '𝄫') accidental -= 2;
  }
  return { letter, accidental };
}

export function accidentalToAscii(accidental: number): string {
  if (accidental > 0) return '#'.repeat(accidental);
  if (accidental < 0) return 'b'.repeat(-accidental);
  return '';
}

export function accidentalToDisplay(accidental: number): string {
  if (accidental === 2) return '𝄪';
  if (accidental === 1) return '♯';
  if (accidental === -1) return '♭';
  if (accidental === -2) return '𝄫';
  return '';
}

export function noteToAscii(note: ParsedNote): string {
  return `${note.letter}${accidentalToAscii(note.accidental)}`;
}

/** Pretty musical symbol formatting (e.g. "F#" -> "F♯", "Bb" -> "B♭") */
export function formatNoteDisplay(name: string): string {
  const parsed = parseNoteName(name);
  return `${parsed.letter}${accidentalToDisplay(parsed.accidental)}`;
}

/** Format a chord symbol cleanly (e.g. "F#m7b5" -> "F♯m7♭5") */
export function formatSymbolDisplay(symbol: string): string {
  return symbol
    .replace(/##/g, '𝄪')
    .replace(/bb/g, '𝄫')
    .replace(/#/g, '♯')
    .replace(/(?<=[A-G7913])b/g, '♭')
    .replace(/\bb(?=[IViv2356791])/g, '♭');
}

export function noteNameToPitchClass(name: string): number {
  const { letter, accidental } = parseNoteName(name);
  return mod12(LETTER_PITCH_CLASS[letter] + accidental);
}

/**
 * Transpose a note name by a diatonic letter offset and exact semitone interval,
 * preserving accurate enharmonic spelling (e.g. C + minor 3rd => Eb, F# + major 7th => E#).
 * Falls back to clean enharmonic spelling if double-sharps/flats exceed ±2.
 */
export function transposeNoteName(
  rootName: string,
  diatonicSteps: number,
  semitones: number,
  simplifyExtreme = false,
): string {
  const root = parseNoteName(rootName);
  const rootLetterIdx = LETTERS.indexOf(root.letter);
  const rootPc = mod12(LETTER_PITCH_CLASS[root.letter] + root.accidental);

  const targetLetterIdx = ((rootLetterIdx + diatonicSteps) % 7 + 7) % 7;
  const targetLetter = LETTERS[targetLetterIdx];
  const targetPc = mod12(rootPc + semitones);

  // Shortest signed distance from natural letter pitch class to target pitch class
  let diff = targetPc - LETTER_PITCH_CLASS[targetLetter];
  if (diff > 6) diff -= 12;
  if (diff < -6) diff += 12;

  if (Math.abs(diff) > 2 || (simplifyExtreme && Math.abs(diff) > 1)) {
    const preferFlats = root.accidental < 0 || rootName === 'F';
    return preferFlats ? FLAT_NAMES[targetPc] : SHARP_NAMES[targetPc];
  }

  return `${targetLetter}${accidentalToAscii(diff)}`;
}

export function pitchClassToName(pc: number, preferFlats = false): string {
  const idx = mod12(pc);
  return preferFlats ? FLAT_NAMES[idx] : SHARP_NAMES[idx];
}

export function noteToMidi(name: string, octave: number): number {
  const { letter, accidental } = parseNoteName(name);
  return (octave + 1) * 12 + LETTER_PITCH_CLASS[letter] + accidental;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteLabel(midi: number, preferFlats = false): string {
  const pc = mod12(midi);
  const octave = Math.floor(midi / 12) - 1;
  return `${pitchClassToName(pc, preferFlats)}${octave}`;
}

export function isBlackKey(midi: number): boolean {
  const pc = mod12(midi);
  return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

/** Check whether two note names are enharmonically identical (e.g. F# and Gb) */
export function areEnharmonic(a: string, b: string): boolean {
  return noteNameToPitchClass(a) === noteNameToPitchClass(b);
}
