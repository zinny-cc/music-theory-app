export type ReviewRating = 1 | 2 | 3 | 4; // 1=忘記 Again, 2=困難 Hard, 3=良好 Good, 4=簡單 Easy

export interface SrsCardState {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number; // Unix timestamp ms
  lastReviewedAt: number | null;
  lapses: number; // Number of times rated "Again"
  lastRating: ReviewRating | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialCardState(cardId: string, now = Date.now()): SrsCardState {
  return {
    cardId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: now,
    lastReviewedAt: null,
    lapses: 0,
    lastRating: null,
  };
}

/**
 * SM-2 adapted spaced repetition update.
 * Rating: 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
 */
export function reviewCard(
  state: SrsCardState,
  rating: ReviewRating,
  now = Date.now(),
): SrsCardState {
  let { repetitions, intervalDays, easeFactor, lapses } = state;

  if (rating === 1) {
    // Forgot -> reset repetitions, record lapse, review again soon (next day or within session)
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    lapses += 1;
    return {
      ...state,
      repetitions,
      intervalDays,
      easeFactor: Number(easeFactor.toFixed(2)),
      lapses,
      lastReviewedAt: now,
      nextReviewAt: now + 10 * 60 * 1000, // Due again in 10 minutes
      lastRating: rating,
    };
  }

  // Quality mapped to SM-2 scale (Hard=3, Good=4, Easy=5)
  const q = rating === 2 ? 3 : rating === 3 ? 4 : 5;
  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  easeFactor = Math.max(1.3, Number(easeFactor.toFixed(2)));

  if (repetitions === 0) {
    intervalDays = rating === 4 ? 4 : rating === 3 ? 1 : 1;
  } else if (repetitions === 1) {
    intervalDays = rating === 4 ? 8 : rating === 3 ? 6 : 3;
  } else {
    const multiplier = rating === 2 ? 1.2 : rating === 4 ? easeFactor * 1.3 : easeFactor;
    intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
  }

  repetitions += 1;

  return {
    ...state,
    repetitions,
    intervalDays,
    easeFactor,
    lapses,
    lastReviewedAt: now,
    nextReviewAt: now + intervalDays * DAY_MS,
    lastRating: rating,
  };
}

export function isDue(state: SrsCardState, now = Date.now()): boolean {
  return state.nextReviewAt <= now;
}

export function isMastered(state: SrsCardState): boolean {
  return state.repetitions >= 2 && state.intervalDays >= 6;
}

export function formatNextIntervalPreview(state: SrsCardState, rating: ReviewRating): string {
  const next = reviewCard(state, rating, 0);
  if (rating === 1) return '10 分鐘後';
  if (next.intervalDays === 1) return '1 天後';
  if (next.intervalDays < 30) return `${next.intervalDays} 天後`;
  const months = (next.intervalDays / 30).toFixed(1).replace(/\.0$/, '');
  return `${months} 個月後`;
}
