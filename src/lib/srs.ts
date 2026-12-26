import type { SrsCardState } from '@/types/learning';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export function createInitialSrsCard(wordId: string): SrsCardState {
  return {
    wordId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueAt: new Date().toISOString(),
  };
}

export function rateSrsCard(card: SrsCardState | undefined, wordId: string, rating: SrsRating): SrsCardState {
  const base = card ?? createInitialSrsCard(wordId);
  const now = Date.now();
  let easeFactor = base.easeFactor;
  let repetitions = base.repetitions;
  let intervalDays = base.intervalDays;
  let dueMs = now;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    dueMs = now + 10 * 60 * 1000; // 10 minutes
  } else if (rating === 'hard') {
    repetitions = repetitions + 1;
    intervalDays = Math.max(1, intervalDays === 0 ? 1 : Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    dueMs = now + intervalDays * 24 * 60 * 60 * 1000;
  } else if (rating === 'good') {
    repetitions = repetitions + 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 6;
    else intervalDays = Math.max(2, Math.round(intervalDays * easeFactor));
    dueMs = now + intervalDays * 24 * 60 * 60 * 1000;
  } else {
    // easy
    repetitions = repetitions + 1;
    if (repetitions === 1) intervalDays = 4;
    else if (repetitions === 2) intervalDays = 10;
    else intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
    dueMs = now + intervalDays * 24 * 60 * 60 * 1000;
  }

  return {
    wordId,
    easeFactor,
    intervalDays,
    repetitions,
    dueAt: new Date(dueMs).toISOString(),
    lastReviewedAt: new Date(now).toISOString(),
  };
}

export function formatNextIntervalAr(card: SrsCardState | undefined, _wordId: string, rating: SrsRating): string {
  if (rating === 'again') return 'بعد 10 دقائق';
  const easeFactor = card?.easeFactor ?? 2.5;
  const repetitions = (card?.repetitions ?? 0) + 1;
  let intervalDays = card?.intervalDays ?? 0;

  if (rating === 'hard') {
    intervalDays = Math.max(1, intervalDays === 0 ? 1 : Math.round(intervalDays * 1.2));
  } else if (rating === 'good') {
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 6;
    else intervalDays = Math.max(2, Math.round(intervalDays * easeFactor));
  } else {
    if (repetitions === 1) intervalDays = 4;
    else if (repetitions === 2) intervalDays = 10;
    else intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
  }

  if (intervalDays === 1) return 'غداً';
  if (intervalDays === 2) return 'بعد يومين';
  if (intervalDays <= 10) return `بعد ${intervalDays} أيام`;
  return `بعد ${intervalDays} يوماً`;
}

export function isCardDue(card: SrsCardState | undefined, nowMs: number): boolean {
  if (!card) return true;
  return new Date(card.dueAt).getTime() <= nowMs;
}
