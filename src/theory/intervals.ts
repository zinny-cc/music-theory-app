import { noteToMidi, transposeNoteName } from './notes';

export interface IntervalDef {
  id: string;
  shortName: string;
  zhName: string;
  enName: string;
  semitones: number;
  diatonicSteps: number;
  quality: 'perfect' | 'major' | 'minor' | 'tritone' | 'compound';
  mnemonic: string;
}

export const INTERVALS: IntervalDef[] = [
  {
    id: 'P1',
    shortName: 'P1',
    zhName: '完全一度（同度）',
    enName: 'Perfect Unison',
    semitones: 0,
    diatonicSteps: 0,
    quality: 'perfect',
    mnemonic: '同一個音高，零半音距離',
  },
  {
    id: 'm2',
    shortName: 'm2',
    zhName: '小二度',
    enName: 'Minor 2nd',
    semitones: 1,
    diatonicSteps: 1,
    quality: 'minor',
    mnemonic: '1 個半音（大白鯊主題曲 Jaws 的張力感）',
  },
  {
    id: 'M2',
    shortName: 'M2',
    zhName: '大二度',
    enName: 'Major 2nd',
    semitones: 2,
    diatonicSteps: 1,
    quality: 'major',
    mnemonic: '2 個半音＝1 全音（生日快樂開頭）',
  },
  {
    id: 'm3',
    shortName: 'm3',
    zhName: '小三度',
    enName: 'Minor 3rd',
    semitones: 3,
    diatonicSteps: 2,
    quality: 'minor',
    mnemonic: '3 個半音（決定小三和弦憂鬱色彩的關鍵）',
  },
  {
    id: 'M3',
    shortName: 'M3',
    zhName: '大三度',
    enName: 'Major 3rd',
    semitones: 4,
    diatonicSteps: 2,
    quality: 'major',
    mnemonic: '4 個半音（決定大三和弦明亮色彩的關鍵）',
  },
  {
    id: 'P4',
    shortName: 'P4',
    zhName: '完全四度',
    enName: 'Perfect 4th',
    semitones: 5,
    diatonicSteps: 3,
    quality: 'perfect',
    mnemonic: '5 個半音（婚禮進行曲「Here Comes the Bride」）',
  },
  {
    id: 'TT',
    shortName: 'A4/d5',
    zhName: '增四度／減五度（三全音）',
    enName: 'Tritone',
    semitones: 6,
    diatonicSteps: 3,
    quality: 'tritone',
    mnemonic: '6 個半音（剛好半個八度，屬七和弦中 3 音與 b7 音的張力來源）',
  },
  {
    id: 'P5',
    shortName: 'P5',
    zhName: '完全五度',
    enName: 'Perfect 5th',
    semitones: 7,
    diatonicSteps: 4,
    quality: 'perfect',
    mnemonic: '7 個半音（星際大戰主題、五度圈的基礎跨度）',
  },
  {
    id: 'm6',
    shortName: 'm6',
    zhName: '小六度',
    enName: 'Minor 6th',
    semitones: 8,
    diatonicSteps: 5,
    quality: 'minor',
    mnemonic: '8 個半音（等於大三度的轉位）',
  },
  {
    id: 'M6',
    shortName: 'M6',
    zhName: '大六度',
    enName: 'Major 6th',
    semitones: 9,
    diatonicSteps: 5,
    quality: 'major',
    mnemonic: '9 個半音（等於小三度的轉位，溫暖開闊）',
  },
  {
    id: 'm7',
    shortName: 'm7',
    zhName: '小七度',
    enName: 'Minor 7th',
    semitones: 10,
    diatonicSteps: 6,
    quality: 'minor',
    mnemonic: '10 個半音（主音往下退 1 全音，屬七與小七和弦靈魂）',
  },
  {
    id: 'M7',
    shortName: 'M7',
    zhName: '大七度',
    enName: 'Major 7th',
    semitones: 11,
    diatonicSteps: 6,
    quality: 'major',
    mnemonic: '11 個半音（主音往下退 1 半音，夢幻爵士大七色彩）',
  },
  {
    id: 'P8',
    shortName: 'P8',
    zhName: '完全八度',
    enName: 'Perfect Octave',
    semitones: 12,
    diatonicSteps: 7,
    quality: 'perfect',
    mnemonic: '12 個半音（頻率為 2 倍，同名高八度）',
  },
];

export const SIMPLE_INTERVALS = INTERVALS.filter((i) => i.semitones > 0 && i.semitones <= 12);

export function getIntervalById(id: string): IntervalDef {
  const found = INTERVALS.find((i) => i.id === id);
  if (!found) throw new Error(`Unknown interval id: ${id}`);
  return found;
}

export function getIntervalBySemitones(semitones: number): IntervalDef | undefined {
  return INTERVALS.find((i) => i.semitones === semitones);
}

export function buildIntervalNotes(
  rootName: string,
  intervalId: string,
  octave = 4,
): {
  rootName: string;
  targetName: string;
  rootMidi: number;
  targetMidi: number;
  interval: IntervalDef;
} {
  const interval = getIntervalById(intervalId);
  const rootMidi = noteToMidi(rootName, octave);
  const targetMidi = rootMidi + interval.semitones;
  const targetName = transposeNoteName(rootName, interval.diatonicSteps, interval.semitones, true);
  return {
    rootName,
    targetName,
    rootMidi,
    targetMidi,
    interval,
  };
}
