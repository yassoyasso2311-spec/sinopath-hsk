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
  officialId?: string;
  officialForm?: string;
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
  writingRequired?: boolean;
  examples?: string;
}

export interface GrammarNote {
  titleAr: string;
  pattern: string;
  explanationAr: string;
  examples: SentenceExample[];
  officialNos?: number[];
  mistakeWrong?: string;
  mistakeRight?: string;
  mistakeNoteAr?: string;
}

export interface GrammarVideoSlide {
  titleAr: string;
  formula?: string;
  explanationAr: string;
  exampleZh?: string;
  examplePinyin?: string;
  exampleAr?: string;
}

export interface GrammarVideoConfig {
  youtubeId: string;
  titleAr: string;
  channelAr: string;
  durationAr: string;
  noteAr?: string;
  slides: GrammarVideoSlide[];
}

export type GrammarDrillKind =
  | 'multiple_choice'
  | 'spot_error'
  | 'fill_blank'
  | 'transform'
  | 'order_build';

export interface GrammarDrill {
  id: string;
  kind: GrammarDrillKind;
  promptAr: string;
  wrongSentenceZh?: string;
  contextZh?: string;
  options?: { id: string; label: string; sub?: string }[];
  correctOptionId?: string;
  tiles?: string[];
  correctOrder?: string[];
  explanationAr: string;
}

export interface LessonDialogueLine {
  speakerZh: string;
  speakerAr: string;
  role: 'a' | 'b';
  hanzi: string;
  pinyin: string;
  arabic: string;
}

export interface LessonDialogue {
  titleAr: string;
  titleZh: string;
  settingAr: string;
  culturalTipAr: string;
  lines: LessonDialogueLine[];
}

export interface OfficialGrammarPoint {
  officialNo: number;
  level: number;
  groupAr: string;
  categoryAr: string;
  titleAr: string;
  titleZh: string;
  pattern: string;
  explanationAr: string;
  mistakeWrong: string;
  mistakeRight: string;
  mistakeNoteAr: string;
  examples: SentenceExample[];
  lessonId: string;
}

export interface StorybookLine {
  speakerAr?: string;
  hanzi: string;
  pinyin: string;
  arabic: string;
}

export interface StorybookQuestion {
  id: string;
  promptAr: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanationAr: string;
}

export interface StorybookChapter {
  id: string;
  level: number;
  number: number;
  titleAr: string;
  titleZh: string;
  summaryAr: string;
  newFocusAr: string;
  lines: StorybookLine[];
  questions: StorybookQuestion[];
}

export type ExerciseType =
  | 'listen_choice'
  | 'meaning_match'
  | 'sentence_builder'
  | 'tone_pick'
  | 'stroke_check'
  | 'grammar_choice'
  | 'reading_choice';

export type LessonStageKey =
  | 'words'
  | 'sentences'
  | 'grammar'
  | 'writing'
  | 'speaking'
  | 'dialogue'
  | 'exam';

export interface LessonExercise {
  id: string;
  type: ExerciseType;
  promptAr: string;
  audioText?: string;
  passageZh?: string;
  pinyinHint?: string;
  options?: { id: string; label: string; sub?: string }[];
  correctOptionId?: string;
  tiles?: string[];
  correctOrder?: string[];
  translationAr?: string;
  targetChar?: string;
  explanationAr: string;
}

export interface SyllabusGrammarItem {
  no: string;
  group: string;
  category: string;
  details: string;
  content: string;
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
  levelKey?: string;
  grammarVideo?: GrammarVideoConfig;
  grammarDrills?: GrammarDrill[];
  dialogue?: LessonDialogue;
  officialSyllabusGrammar?: SyllabusGrammarItem[];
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

export interface HskOfficialLevelSummary {
  key: string;
  band: string;
  stage: 'elementary' | 'intermediate' | 'advanced';
  stageAr: string;
  titleAr: string;
  cefr: string;
  newWords: number;
  cumWords: number;
  newChars: number;
  cumChars: number;
  newGrammar: number;
  cumGrammar: number;
  syllables: number;
  targetHours: number;
  ctiCumWords: number;
  ctiCumChars: number;
  ctiCumGrammar: number;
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

export interface SavedSentenceCard {
  id: string;
  hanzi: string;
  pinyin: string;
  arabic: string;
  sourceAr: string;
  hskLevel: number;
  createdAt: string;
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
  savedSentences: SavedSentenceCard[];
  studySessions: StudySessionState[];
  dailyNotes: DailyNoteState[];
  speakingScores: SpeakingScoreState[];
  completedChapters: string[];
  manualObjectives: Record<string, boolean>;
  grammarDrillsDone: Record<string, number>;
}
