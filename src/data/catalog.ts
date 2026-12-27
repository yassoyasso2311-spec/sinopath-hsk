import type { Lesson, VocabWord } from '@/types/learning';
import { HSK1_VOCAB } from './hsk1-vocab';
import { HSK1_LESSONS } from './lessons';
import { HSK2_LESSONS, HSK2_VOCAB } from './hsk2';

// Enrich HSK 1 lessons cleanly with sequential Day numbers (1..18) and estimated minutes
export const HSK1_DAILY_LESSONS: Lesson[] = HSK1_LESSONS.map((lesson, index) => ({
  ...lesson,
  hskLevel: 1,
  dayNumber: index + 1,
  estimatedMinutes: 30 + (lesson.wordIds.length >= 10 ? 10 : 5),
}));

export const ALL_VOCAB: VocabWord[] = [...HSK1_VOCAB, ...HSK2_VOCAB];

export const ALL_VOCAB_BY_ID: Record<string, VocabWord> = Object.fromEntries(
  ALL_VOCAB.map((word) => [word.id, word])
);

export const ALL_VOCAB_BY_HANZI: Record<string, VocabWord> = Object.fromEntries(
  ALL_VOCAB.map((word) => [word.hanzi, word])
);

export const ALL_LESSONS: Lesson[] = [...HSK1_DAILY_LESSONS, ...HSK2_LESSONS];

export const ALL_LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);
