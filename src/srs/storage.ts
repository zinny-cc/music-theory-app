import { ALL_CARDS, type TopicId } from './deck';
import {
  createInitialCardState,
  isDue,
  isMastered,
  reviewCard,
  type ReviewRating,
  type SrsCardState,
} from './sm2';

const STORAGE_KEY = 'harmonia_srs_store_v1';

export interface UserProgressStore {
  version: 1;
  cards: Record<string, SrsCardState>;
  totalReviews: number;
  streakDays: number;
  lastStudyDate: string | null; // YYYY-MM-DD
  dailyLog: Record<string, number>; // YYYY-MM-DD -> review count
}

function getTodayStr(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayStr(now = new Date()): string {
  const prev = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  return getTodayStr(prev);
}

export function createEmptyStore(): UserProgressStore {
  return {
    version: 1,
    cards: {},
    totalReviews: 0,
    streakDays: 0,
    lastStudyDate: null,
    dailyLog: {},
  };
}

export function loadProgressStore(): UserProgressStore {
  if (typeof window === 'undefined') return createEmptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw) as UserProgressStore;
    if (parsed && parsed.version === 1 && parsed.cards) {
      return parsed;
    }
    return createEmptyStore();
  } catch {
    return createEmptyStore();
  }
}

export function saveProgressStore(store: UserProgressStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function getCardState(store: UserProgressStore, cardId: string): SrsCardState {
  return store.cards[cardId] ?? createInitialCardState(cardId);
}

export function recordCardReview(
  store: UserProgressStore,
  cardId: string,
  rating: ReviewRating,
  now = Date.now(),
): UserProgressStore {
  const prevState = getCardState(store, cardId);
  const nextState = reviewCard(prevState, rating, now);

  const today = getTodayStr(new Date(now));
  const yesterday = getYesterdayStr(new Date(now));

  let streakDays = store.streakDays;
  if (store.lastStudyDate !== today) {
    streakDays = store.lastStudyDate === yesterday ? store.streakDays + 1 : 1;
  }

  const nextStore: UserProgressStore = {
    ...store,
    cards: {
      ...store.cards,
      [cardId]: nextState,
    },
    totalReviews: store.totalReviews + 1,
    streakDays,
    lastStudyDate: today,
    dailyLog: {
      ...store.dailyLog,
      [today]: (store.dailyLog[today] ?? 0) + 1,
    },
  };

  saveProgressStore(nextStore);
  return nextStore;
}

export interface TopicStats {
  topic: TopicId;
  total: number;
  due: number;
  mastered: number;
  mistakes: number;
  reviewed: number;
}

export function computeTopicStats(store: UserProgressStore, topic: TopicId, now = Date.now()): TopicStats {
  const cards = ALL_CARDS.filter((c) => c.topic === topic);
  let due = 0;
  let mastered = 0;
  let mistakes = 0;
  let reviewed = 0;

  for (const card of cards) {
    const state = store.cards[card.id];
    if (!state) {
      due += 1;
    } else {
      reviewed += 1;
      if (isDue(state, now)) due += 1;
      if (isMastered(state)) mastered += 1;
      if (state.lapses > 0 && !isMastered(state)) mistakes += 1;
    }
  }

  return {
    topic,
    total: cards.length,
    due,
    mastered,
    mistakes,
    reviewed,
  };
}

export function getMistakeCardIds(store: UserProgressStore): string[] {
  return ALL_CARDS.filter((c) => {
    const st = store.cards[c.id];
    return st && st.lapses > 0 && !isMastered(st);
  }).map((c) => c.id);
}

export function getDueCards(store: UserProgressStore, topic?: TopicId, now = Date.now()): string[] {
  const pool = topic ? ALL_CARDS.filter((c) => c.topic === topic) : ALL_CARDS;
  return pool
    .filter((c) => {
      const st = store.cards[c.id];
      return !st || isDue(st, now);
    })
    .sort((a, b) => {
      const sa = store.cards[a.id];
      const sb = store.cards[b.id];
      // Prioritize lapsed / previously reviewed cards before unseen cards
      const scoreA = sa ? (sa.lapses > 0 ? 0 : 1) : 2;
      const scoreB = sb ? (sb.lapses > 0 ? 0 : 1) : 2;
      return scoreA - scoreB;
    })
    .map((c) => c.id);
}

export function exportProgressJson(store: UserProgressStore): string {
  return JSON.stringify(store, null, 2);
}

export function importProgressJson(raw: string): UserProgressStore {
  const parsed = JSON.parse(raw) as UserProgressStore;
  if (!parsed || parsed.version !== 1 || typeof parsed.cards !== 'object') {
    throw new Error('備份檔格式不正確');
  }
  saveProgressStore(parsed);
  return parsed;
}
