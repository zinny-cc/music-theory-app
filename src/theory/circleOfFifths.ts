import { buildBasicChord, type BasicChordQuality } from './chords';
import {
  MAJOR_SCALE_DEGREES,
  NATURAL_MINOR_SCALE_DEGREES,
  type ScaleDegreeInfo,
} from './scales';
import { noteToMidi, transposeNoteName } from './notes';

export interface CircleKeyEntry {
  position: number; // 0 (12 o'clock) .. 11
  majorKey: string;
  enharmonicMajor?: string;
  minorKey: string;
  enharmonicMinor?: string;
  accidentalsCount: number; // positive = sharps, negative = flats
  accidentalType: 'none' | 'sharp' | 'flat';
  accidentals: string[]; // e.g. ['F#', 'C#', 'G#']
}

const SHARP_ORDER = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'];
const FLAT_ORDER = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb'];

export const CIRCLE_OF_FIFTHS: CircleKeyEntry[] = [
  { position: 0, majorKey: 'C', minorKey: 'A', accidentalsCount: 0, accidentalType: 'none', accidentals: [] },
  { position: 1, majorKey: 'G', minorKey: 'E', accidentalsCount: 1, accidentalType: 'sharp', accidentals: SHARP_ORDER.slice(0, 1) },
  { position: 2, majorKey: 'D', minorKey: 'B', accidentalsCount: 2, accidentalType: 'sharp', accidentals: SHARP_ORDER.slice(0, 2) },
  { position: 3, majorKey: 'A', minorKey: 'F#', accidentalsCount: 3, accidentalType: 'sharp', accidentals: SHARP_ORDER.slice(0, 3) },
  { position: 4, majorKey: 'E', minorKey: 'C#', accidentalsCount: 4, accidentalType: 'sharp', accidentals: SHARP_ORDER.slice(0, 4) },
  { position: 5, majorKey: 'B', enharmonicMajor: 'Cb', minorKey: 'G#', enharmonicMinor: 'Ab', accidentalsCount: 5, accidentalType: 'sharp', accidentals: SHARP_ORDER.slice(0, 5) },
  { position: 6, majorKey: 'F#', enharmonicMajor: 'Gb', minorKey: 'D#', enharmonicMinor: 'Eb', accidentalsCount: 6, accidentalType: 'sharp', accidentals: SHARP_ORDER.slice(0, 6) },
  { position: 7, majorKey: 'Db', enharmonicMajor: 'C#', minorKey: 'Bb', accidentalsCount: -5, accidentalType: 'flat', accidentals: FLAT_ORDER.slice(0, 5) },
  { position: 8, majorKey: 'Ab', minorKey: 'F', accidentalsCount: -4, accidentalType: 'flat', accidentals: FLAT_ORDER.slice(0, 4) },
  { position: 9, majorKey: 'Eb', minorKey: 'C', accidentalsCount: -3, accidentalType: 'flat', accidentals: FLAT_ORDER.slice(0, 3) },
  { position: 10, majorKey: 'Bb', minorKey: 'G', accidentalsCount: -2, accidentalType: 'flat', accidentals: FLAT_ORDER.slice(0, 2) },
  { position: 11, majorKey: 'F', minorKey: 'D', accidentalsCount: -1, accidentalType: 'flat', accidentals: FLAT_ORDER.slice(0, 1) },
];

export interface DiatonicDegreeChord {
  degreeInfo: ScaleDegreeInfo;
  noteName: string;
  noteMidi: number;
  triadSymbol: string;
  triadQuality: BasicChordQuality;
  triadMidis: number[];
  seventhSymbol: string;
  seventhQuality: BasicChordQuality;
  seventhMidis: number[];
}

const MAJOR_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const MAJOR_TRIAD_QUALITIES: BasicChordQuality[] = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'];
const MAJOR_SEVENTH_QUALITIES: BasicChordQuality[] = ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'];

const MINOR_SEMITONES = [0, 2, 3, 5, 7, 8, 10];
const MINOR_TRIAD_QUALITIES: BasicChordQuality[] = ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'];
const MINOR_SEVENTH_QUALITIES: BasicChordQuality[] = ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'];

export function getDiatonicChords(
  tonic: string,
  mode: 'major' | 'minor' = 'major',
  octave = 4,
): DiatonicDegreeChord[] {
  const semitones = mode === 'major' ? MAJOR_SEMITONES : MINOR_SEMITONES;
  const triadQualities = mode === 'major' ? MAJOR_TRIAD_QUALITIES : MINOR_TRIAD_QUALITIES;
  const seventhQualities = mode === 'major' ? MAJOR_SEVENTH_QUALITIES : MINOR_SEVENTH_QUALITIES;
  const degrees = mode === 'major' ? MAJOR_SCALE_DEGREES : NATURAL_MINOR_SCALE_DEGREES;
  const tonicMidi = noteToMidi(tonic, octave);

  return degrees.map((degreeInfo, idx) => {
    const noteName = transposeNoteName(tonic, idx, semitones[idx], false);
    const noteMidi = tonicMidi + semitones[idx];
    const chordOctave = noteMidi >= 72 ? octave - 1 : octave;
    const triad = buildBasicChord(noteName, triadQualities[idx], 0, chordOctave);
    const seventh = buildBasicChord(noteName, seventhQualities[idx], 0, chordOctave);
    return {
      degreeInfo,
      noteName,
      noteMidi,
      triadSymbol: triad.symbol,
      triadQuality: triadQualities[idx],
      triadMidis: triad.midis,
      seventhSymbol: seventh.symbol,
      seventhQuality: seventhQualities[idx],
      seventhMidis: seventh.midis,
    };
  });
}

export function describeKeySignature(entry: CircleKeyEntry): string {
  if (entry.accidentalsCount === 0) return '無升降記號';
  if (entry.accidentalsCount > 0) {
    return `${entry.accidentalsCount} 個升記號 (${entry.accidentals.join(', ')})`;
  }
  return `${Math.abs(entry.accidentalsCount)} 個降記號 (${entry.accidentals.join(', ')})`;
}
