export type ToneNumber = 1 | 2 | 3 | 4 | 5;

export interface MeasureWordInfo {
  hanzi: string;
  pinyin: string;
  arabic: string;
}

export interface SentenceExample {
  hanzi: string;
  pinyin: string;
  arabic: string;
}

export interface VocabWord {
  id: string;
  hanzi: string;
  pinyin: string;
  pinyinPlain: string;
  tones: ToneNumber[];
  arabic: string;
  english: string;
  pos: string;
  measureWord?: MeasureWordInfo;
  unit: number;
  hskLevel: number;
  example: SentenceExample;
  radicalNote?: string;
}

export interface CharacterComponent {
  part: string;
  meaningAr: string;
}

export interface CharacterEntry {
  char: string;
  pinyin: string;
  tone: ToneNumber;
  arabic: string;
  radical: string;
  radicalNameAr: string;
  strokes: number;
  components: CharacterComponent[];
  mnemonicAr: string;
  pictographKey?: string;
  compoundIds: string[];
  unit: number;
}

export interface GrammarNote {
  titleAr: string;
  pattern: string;
  explanationAr: string;
  examples: SentenceExample[];
}

export type ExerciseType =
  | 'listen_choice'
  | 'meaning_match'
  | 'sentence_builder'
  | 'tone_pick'
  | 'stroke_check';

export type LessonStageKey =
  | 'words'
  | 'sentences'
  | 'speaking'
  | 'writing'
  | 'grammar'
  | 'exam';

export interface LessonExercise {
  id: string;
  type: ExerciseType;
  promptAr: string;
  audioText?: string;
  pinyinHint?: string;
  options?: { id: string; label: string; sub?: string }[];
  correctOptionId?: string;
  tiles?: string[];
  correctOrder?: string[];
  translationAr?: string;
  targetChar?: string;
  explanationAr: string;
}

export interface Lesson {
  id: string;
  unitId: number;
  order: number;
  titleAr: string;
  titleZh: string;
  subtitleAr: string;
  wordIds: string[];
  xpReward: number;
  grammarNote: GrammarNote;
  exercises: LessonExercise[];
  dayNumber?: number;
  estimatedMinutes?: number;
  hskLevel?: number;
}

export interface UnitMeta {
  id: number;
  titleAr: string;
  titleZh: string;
  descriptionAr: string;
  color: string;
  iconName: string;
  grammarTag: string;
}

export interface HskRoadmapLevel {
  level: number;
  band: string;
  titleAr: string;
  wordsCount: number;
  charsCount: number;
  syllablesCount: number;
  unlocked: boolean;
}

export interface ClickableToken {
  hanzi: string;
  pinyin: string;
  tone: ToneNumber;
  wordId?: string;
  isPunctuation?: boolean;
}

export interface ImmersionPack {
  id: string;
  unit: number;
  titleAr: string;
  subtitleAr: string;
  levelTag: string;
  sentences: {
    id: string;
    arabic: string;
    fullText: string;
    fullPinyin: string;
    tokens: ClickableToken[];
  }[];
}

export interface DialogueEntry {
  id: string;
  unit: number;
  titleAr: string;
  titleZh: string;
  settingAr: string;
  culturalTipAr: string;
  lines: {
    speaker: string;
    speakerAr: string;
    role: 'a' | 'b';
    arabic: string;
    fullText: string;
    fullPinyin: string;
    tokens: ClickableToken[];
  }[];
}

export type ExamSection = 'listening' | 'reading' | 'writing';

export interface ExamQuestion {
  id: string;
  section: ExamSection;
  promptAr: string;
  passageZh?: string;
  passagePinyin?: string;
  audioText?: string;
  options: { id: string; label: string; sub?: string }[];
  correctOptionId: string;
  explanationAr: string;
}

export interface DailyWisdomQuote {
  id: string;
  hanzi: string;
  pinyin: string;
  tones: ToneNumber[];
  arabic: string;
  literalAr: string;
  originAr: string;
}

export interface StudySessionState {
  id: string;
  studyDate: string;
  durationMinutes: number;
  sessionType: 'pomodoro' | 'manual' | 'lesson';
  distractionsCount: number;
  hskLevel: number;
  notes: string;
  createdAt: string;
}

export interface DailyNoteState {
  id: string;
  noteDate: string;
  title: string;
  content: string;
  mood: 'focused' | 'good' | 'distracted';
  createdAt: string;
  updatedAt: string;
}

export interface SpeakingScoreState {
  id: string;
  lessonId: string;
  sentenceText: string;
  score: number;
  mode: 'audio' | 'video';
  transcript: string;
  createdAt: string;
}

export interface SrsCardState {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt?: string;
}

export interface LessonProgressState {
  lessonId: string;
  completed: boolean;
  bestScore: number;
  xpEarned: number;
  completedAt: string;
}

export interface CharacterMasteryState {
  hanzi: string;
  strokeAttempts: number;
  strokePerfect: number;
  masteryLevel: number;
  lastPracticedAt: string;
}

export interface CustomDeckState {
  id: string;
  title: string;
  description: string;
  wordIds: string[];
  createdAt: string;
}

export interface ExamAttemptState {
  id: string;
  hskLevel: number;
  listeningScore: number;
  readingScore: number;
  writingScore: number;
  totalScore: number;
  passed: boolean;
  durationSeconds: number;
  createdAt: string;
}

export interface UserProfileState {
  displayName: string;
  nativeLang: string;
  currentHskLevel: number;
  dailyGoalXp: number;
  totalXp: number;
  todayXp: number;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  targetHsk1Hours: number;
  targetCourseHours: number;
}

export interface LearningStoreData {
  profile: UserProfileState;
  lessonProgress: Record<string, LessonProgressState>;
  lessonStages: Record<string, LessonStageKey[]>;
  srsCards: Record<string, SrsCardState>;
  customDecks: CustomDeckState[];
  characterMastery: Record<string, CharacterMasteryState>;
  examAttempts: ExamAttemptState[];
  savedWords: string[];
  studySessions: StudySessionState[];
  dailyNotes: DailyNoteState[];
  speakingScores: SpeakingScoreState[];
}
