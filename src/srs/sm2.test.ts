import { describe, expect, it } from 'vitest';
import { createInitialCardState, isDue, isMastered, reviewCard } from './sm2';

describe('SM-2 spaced repetition algorithm', () => {
  it('schedules progressive intervals for Good ratings and resets on Again', () => {
    const t0 = 1_700_000_000_000;
    const init = createInitialCardState('card-1', t0);
    expect(isDue(init, t0)).toBe(true);
    expect(isMastered(init)).toBe(false);

    const r1 = reviewCard(init, 3, t0);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);

    const r2 = reviewCard(r1, 3, t0);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);
    expect(isMastered(r2)).toBe(true);

    const r3 = reviewCard(r2, 3, t0);
    expect(r3.intervalDays).toBeGreaterThan(10);

    const lapsed = reviewCard(r3, 1, t0);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect(isMastered(lapsed)).toBe(false);
  });
});
