import type { Lesson, VocabWord } from '@/types/learning';
import { COMPAT_SUPPLEMENT_VOCAB, HSK1_VOCAB } from './hsk1-vocab';
import { HSK1_LESSONS } from './lessons';
import { HSK2_LESSONS, HSK2_VOCAB } from './hsk2';
import { enrichLesson } from './lessons-enrichment';

// Official active catalog: 500 GF0025-2021 HSK 1 words + 60 curated HSK 2 words
export const ALL_VOCAB: VocabWord[] = [...HSK1_VOCAB, ...HSK2_VOCAB];

// Include legacy compatibility words in lookup maps so old decks/savedWords always resolve
export const ALL_VOCAB_BY_ID: Record<string, VocabWord> = Object.fromEntries(
  [...COMPAT_SUPPLEMENT_VOCAB, ...ALL_VOCAB].map((word) => [word.id, word])
);

export const ALL_VOCAB_BY_HANZI: Record<string, VocabWord> = Object.fromEntries(
  [...COMPAT_SUPPLEMENT_VOCAB, ...ALL_VOCAB].map((word) => [word.hanzi, word])
);

// Enrich all 25 HSK 1 daily lessons (500 words, 48 official grammar points, Arabic videos, drills, dialogues, 10+Q exams)
export const HSK1_DAILY_LESSONS: Lesson[] = HSK1_LESSONS.map((lesson, index) =>
  enrichLesson(
    {
      ...lesson,
      hskLevel: 1,
      dayNumber: index + 1,
      estimatedMinutes: 40,
    },
    ALL_VOCAB_BY_ID
  )
);

// Enrich all 12 HSK 2 daily lessons (60 curated words, Arabic videos, drills, dialogues, 10+Q exams)
export const HSK2_DAILY_LESSONS: Lesson[] = HSK2_LESSONS.map((lesson, index) =>
  enrichLesson(
    {
      ...lesson,
      hskLevel: 2,
      dayNumber: lesson.dayNumber ?? index + 1,
      estimatedMinutes: lesson.estimatedMinutes ?? 40,
    },
    ALL_VOCAB_BY_ID
  )
);

export const ALL_LESSONS: Lesson[] = [...HSK1_DAILY_LESSONS, ...HSK2_DAILY_LESSONS];

export const ALL_LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);
