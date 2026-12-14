import { describe, expect, it } from 'vitest';
import {
  TWELVE_KEYS,
  areEnharmonic,
  noteToMidi,
  transposeNoteName,
} from './notes';
import { buildIntervalNotes } from './intervals';
import {
  MAJOR_SCALE_DEGREES,
  NATURAL_MINOR_SCALE_DEGREES,
  SCALES,
  buildScale,
} from './scales';
import {
  EXTENDED_CHORD_RECIPES,
  buildBasicChord,
  pitchClassSet,
  resolveExtendedChord,
} from './chords';
import { CIRCLE_OF_FIFTHS, getDiatonicChords } from './circleOfFifths';
import {
  BORROWED_CHORDS,
  MODAL_INTERCHANGE_PROGRESSIONS,
  resolveBorrowedChord,
  resolveModalProgression,
} from './modalInterchange';
import { GENRE_GROOVES, GROOVE_CHORD_LOOPS } from './grooves';
import {
  MODAL_IMPROV_WORLDS,
  resolveModalImprov,
} from './modalImprov';
import {
  SECONDARY_DOMINANTS,
  SECONDARY_DOMINANT_PROGRESSIONS,
  resolveSecondaryDomProgression,
  resolveSecondaryDominant,
  resolveTritoneSub,
} from './secondaryDominants';
import { resolveProgression } from './progressions';

describe('notes & enharmonic transposition', () => {
  it('spells diatonic intervals accurately', () => {
    expect(transposeNoteName('C', 2, 3)).toBe('Eb');
    expect(transposeNoteName('F#', 6, 11)).toBe('E#');
    expect(transposeNoteName('Db', 3, 5)).toBe('Gb');
    expect(transposeNoteName('G', 6, 11)).toBe('F#');
  });

  it('computes MIDI numbers accurately', () => {
    expect(noteToMidi('C', 4)).toBe(60);
    expect(noteToMidi('A', 4)).toBe(69);
    expect(noteToMidi('F#', 3)).toBe(54);
    expect(noteToMidi('Gb', 3)).toBe(54);
    expect(areEnharmonic('F#', 'Gb')).toBe(true);
  });
});

describe('intervals', () => {
  it('builds intervals accurately from any root', () => {
    const m6 = buildIntervalNotes('Eb', 'M6', 4);
    expect(m6.targetName).toBe('C');
    expect(m6.targetMidi - m6.rootMidi).toBe(9);
  });
});

describe('scales & scale degrees', () => {
  it('includes all 7 scale degree names for major and natural minor', () => {
    expect(MAJOR_SCALE_DEGREES.map((d) => d.zhName)).toEqual([
      '主音',
      '上主音',
      '中音',
      '下屬音',
      '屬音',
      '下中音',
      '導音',
    ]);
    expect(NATURAL_MINOR_SCALE_DEGREES[6].zhName).toBe('下主音');
    expect(NATURAL_MINOR_SCALE_DEGREES[6].enName).toBe('Subtonic');
  });

  it('builds C major, C harmonic minor, and C melodic minor accurately', () => {
    expect(buildScale('C', 'major').notes).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(buildScale('C', 'natural-minor').notes).toEqual(['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb']);
    expect(buildScale('C', 'harmonic-minor').notes).toEqual(['C', 'D', 'Eb', 'F', 'G', 'Ab', 'B']);
    expect(buildScale('C', 'melodic-minor').notes).toEqual(['C', 'D', 'Eb', 'F', 'G', 'A', 'B']);
    expect(buildScale('D', 'dorian').notes).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
    expect(buildScale('F', 'lydian').notes).toEqual(['F', 'G', 'A', 'B', 'C', 'D', 'E']);
  });

  it('builds every defined scale across all 12 keys without error', () => {
    for (const root of TWELVE_KEYS) {
      for (const scale of SCALES) {
        const built = buildScale(root, scale.id);
        expect(built.notes.length).toBe(scale.semitones.length);
      }
    }
  });
});

describe('basic chords & inversions', () => {
  it('computes inversions and slash notation correctly', () => {
    const c1st = buildBasicChord('C', 'maj', 1, 4);
    expect(c1st.slashSymbol).toBe('C/E');
    expect(c1st.bassNote).toBe('E');
    expect(c1st.midis[0] < c1st.midis[1] && c1st.midis[1] < c1st.midis[2]).toBe(true);

    const g7Third = buildBasicChord('G', '7', 3, 4);
    expect(g7Third.slashSymbol).toBe('G7/F');
    expect(g7Third.bassNote).toBe('F');
  });
});

describe('extended chords (7/9/11/13) & unified zero-overlap decompositions', () => {
  it('verifies unified Root + Core Triad + Extensions across 7th, 9th, 11th, and 13th chords', () => {
    expect(resolveExtendedChord('C', 'maj7').decompositionText).toBe('C + Em');
    expect(resolveExtendedChord('G', 'm7').decompositionText).toBe('G + Bb');
    expect(resolveExtendedChord('C', 'maj9').decompositionText).toBe('C + Em (+D)');
    expect(resolveExtendedChord('C', '9').decompositionText).toBe('C + E° (+D)');
    expect(resolveExtendedChord('C', 'm9').decompositionText).toBe('C + Eb (+D)');
    expect(resolveExtendedChord('C', '7b9').decompositionText).toBe('C + E° (+Db)');
    expect(resolveExtendedChord('C', 'm11').decompositionText).toBe('C + Eb (+D·F)');
    expect(resolveExtendedChord('C', 'maj9sharp11').decompositionText).toBe('C + Em (+D·F#)');
    expect(resolveExtendedChord('C', 'maj13').decompositionText).toBe('C + Em + Dm');
    expect(resolveExtendedChord('C', 'maj13sharp11').decompositionText).toBe('C + Em + D');
    expect(resolveExtendedChord('C', '13').decompositionText).toBe('C + E° + Dm');
    expect(resolveExtendedChord('C', 'm13').decompositionText).toBe('C + Eb + Dm');
  });

  it('guarantees ZERO overlap and exact pitch-class equality across ALL 22 recipes and ALL 12 roots', () => {
    for (const root of TWELVE_KEYS) {
      for (const recipe of EXTENDED_CHORD_RECIPES) {
        const resolved = resolveExtendedChord(root, recipe.id);
        expect(resolved.overlapMidis).toHaveLength(0);
        const fullSet = pitchClassSet(resolved.midis);
        const unionSet = pitchClassSet([
          ...resolved.lower.midis,
          ...resolved.upper.midis,
          ...(resolved.extra ? resolved.extra.midis : []),
        ]);
        expect(unionSet).toEqual(fullSet);
      }
    }
  });
});

describe('circle of fifths & progressions', () => {
  it('has 12 unique positions with accurate key signatures and diatonic chords', () => {
    expect(CIRCLE_OF_FIFTHS).toHaveLength(12);
    const dMajor = getDiatonicChords('D', 'major');
    expect(dMajor.map((c) => c.triadSymbol)).toEqual(['D', 'Em', 'F#m', 'G', 'A', 'Bm', 'C#°']);
    expect(dMajor[4].degreeInfo.zhName).toBe('屬音');
    expect(dMajor[4].degreeInfo.harmonicFunction).toBe('D');
  });

  it('transposes Jazz ii7-V7-Imaj7 in G major accurately', () => {
    const jazzG = resolveProgression('G', 'jazz-251');
    expect(jazzG.chords.map((c) => c.symbol)).toEqual(['Am7', 'D7', 'Gmaj7']);
  });
});

describe('modal interchange (borrowed chords & progressions)', () => {
  it('resolves C major borrowed chords and non-diatonic color tones accurately', () => {
    const fm = resolveBorrowedChord('C', 'iv');
    expect(fm.triadSymbol).toBe('Fm');
    expect(fm.triadNotes).toEqual(['F', 'Ab', 'C']);
    expect(fm.borrowedColorMidis).toHaveLength(1);

    const ab = resolveBorrowedChord('C', 'bVI');
    expect(ab.triadSymbol).toBe('Ab');
    expect(ab.borrowedColorMidis).toHaveLength(2);

    const gMario = resolveModalProgression('G', 'mi-mario');
    expect(gMario.chords.map((c) => c.symbol)).toEqual(['G', 'Eb', 'F', 'G']);
  });

  it('resolves all borrowed chords and modal progressions across all 12 keys', () => {
    for (const root of TWELVE_KEYS) {
      for (const b of BORROWED_CHORDS) {
        const res = resolveBorrowedChord(root, b.id);
        expect(res.borrowedColorMidis.length).toBeGreaterThan(0);
      }
      for (const p of MODAL_INTERCHANGE_PROGRESSIONS) {
        const res = resolveModalProgression(root, p.id);
        expect(res.chords.length).toBe(p.steps.length);
      }
    }
  });
});

describe('secondary dominants (V7/X)', () => {
  it('resolves all 5 C major secondary dominants accurately', () => {
    expect(resolveSecondaryDominant('C', 'V7-of-IV').domSymbol).toBe('C7');
    expect(resolveSecondaryDominant('C', 'V7-of-V').domSymbol).toBe('D7');
    expect(resolveSecondaryDominant('C', 'V7-of-vi').domSymbol).toBe('E7');
    expect(resolveSecondaryDominant('C', 'V7-of-ii').domSymbol).toBe('A7');
    expect(resolveSecondaryDominant('C', 'V7-of-iii').domSymbol).toBe('B7');
    expect(resolveSecondaryDominant('G', 'V7-of-V').domSymbol).toBe('A7');
  });

  it('resolves all secondary dominants and progressions across all 12 keys with chromatic pull notes', () => {
    for (const root of TWELVE_KEYS) {
      for (const sd of SECONDARY_DOMINANTS) {
        const res = resolveSecondaryDominant(root, sd.id);
        expect(res.chromaticMidis.length).toBeGreaterThan(0);
      }
      for (const prog of SECONDARY_DOMINANT_PROGRESSIONS) {
        const res = resolveSecondaryDomProgression(root, prog.id);
        expect(res.chords.length).toBe(prog.steps.length);
      }
      // Verify Tritone Substitution shares the EXACT same 3rd & b7 guide-tone pitch classes!
      const tt = resolveTritoneSub(root, 3);
      const v7Guides = new Set([tt.v7Midis[1] % 12, tt.v7Midis[3] % 12]);
      const subGuides = new Set([tt.subV7Midis[1] % 12, tt.subV7Midis[3] % 12]);
      expect(subGuides).toEqual(v7Guides);
    }
  });
});

describe('modal thinking & improvisation lab', () => {
  it('guarantees zero-overlap Triad Pairs strictly inside each mode across all 12 keys', () => {
    for (const root of TWELVE_KEYS) {
      for (const world of MODAL_IMPROV_WORLDS) {
        const res = resolveModalImprov(root, world.id);
        const pcsA = pitchClassSet(res.triadA.sampleMidis);
        const pcsB = pitchClassSet(res.triadB.sampleMidis);
        // Zero overlap between Triad A and Triad B!
        for (const pc of pcsA) {
          expect(pcsB.has(pc)).toBe(false);
        }
        // Every note of Triad A and Triad B belongs to the 7-note mode!
        const modePcs = new Set(
          world.scaleSemitones.map((s) => (noteToMidi(root, 4) + s) % 12),
        );
        for (const pc of [...pcsA, ...pcsB]) {
          expect(modePcs.has(pc)).toBe(true);
        }
      }
    }
  });
});

describe('rhythm & groove presets', () => {
  it('defines 7 genre grooves with exact 16-step patterns and 4 playable chord loops', () => {
    expect(GENRE_GROOVES).toHaveLength(7);
    expect(GROOVE_CHORD_LOOPS).toHaveLength(4);
    for (const g of GENRE_GROOVES) {
      expect(g.pattern.chord).toHaveLength(16);
      expect(g.pattern.bass).toHaveLength(16);
      expect(g.pattern.snare).toHaveLength(16);
      expect(g.pattern.kick).toHaveLength(16);
      expect(g.pattern.hat).toHaveLength(16);
    }
  });
});
