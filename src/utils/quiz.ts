import { RawQuestion, SessionQuestion, TopicStat } from '../types';

export function fisherYatesShuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles options and option_explanations together so each rationale remains
 * strictly paired with its corresponding option text.
 */
export function prepareQuestionForSession(q: RawQuestion): SessionQuestion {
  const indices = fisherYatesShuffle([0, 1, 2, 3]);
  const newOptions = indices.map((idx) => q.options[idx]) as [string, string, string, string];
  const newExplanations = indices.map((idx) => q.option_explanations[idx]) as [
    string,
    string,
    string,
    string,
  ];
  const newAnswerIndex = indices.indexOf(q.answer_index);

  return {
    ...q,
    options: newOptions,
    option_explanations: newExplanations,
    answer_index: newAnswerIndex,
  };
}

export function getSeenIds(storageKey: string): number[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is number => typeof item === 'number');
    }
    return [];
  } catch {
    return [];
  }
}

export function markSeenIds(storageKey: string, ids: number[]): number[] {
  const merged = Array.from(new Set([...getSeenIds(storageKey), ...ids]));
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return merged;
}

export function resetSeenIds(storageKey: string): void {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage errors gracefully
  }
}

/**
 * Selects questions prioritizing unseen items when Smart Non-Repeat is enabled.
 * Falls back gracefully to shuffled seen items if unseen pool is smaller than requested count.
 */
export function selectQuestionsForSession(
  pool: RawQuestion[],
  requestedCount: number | 'all',
  smartNonRepeat: boolean,
  seenIds: number[],
): SessionQuestion[] {
  const targetCount =
    requestedCount === 'all' ? pool.length : Math.min(requestedCount, pool.length);

  let chosen: RawQuestion[];

  if (!smartNonRepeat) {
    chosen = fisherYatesShuffle(pool).slice(0, targetCount);
  } else {
    const seenSet = new Set(seenIds);
    const unseen = fisherYatesShuffle(pool.filter((q) => !seenSet.has(q.id)));
    const seen = fisherYatesShuffle(pool.filter((q) => seenSet.has(q.id)));

    if (unseen.length >= targetCount) {
      chosen = unseen.slice(0, targetCount);
    } else {
      chosen = [...unseen, ...seen.slice(0, targetCount - unseen.length)];
      chosen = fisherYatesShuffle(chosen);
    }
  }

  return chosen.map(prepareQuestionForSession);
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function computeTopicStats(
  questions: SessionQuestion[],
  answers: Record<number, number | null>,
): TopicStat[] {
  const map = new Map<string, { total: number; correct: number }>();

  for (const q of questions) {
    const entry = map.get(q.topic) ?? { total: 0, correct: 0 };
    entry.total += 1;
    if (answers[q.id] === q.answer_index) {
      entry.correct += 1;
    }
    map.set(q.topic, entry);
  }

  return Array.from(map.entries()).map(([topic, { total, correct }]) => ({
    topic,
    total,
    correct,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
  }));
}

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
