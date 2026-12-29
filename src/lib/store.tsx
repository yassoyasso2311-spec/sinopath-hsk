'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type {
  CustomDeckState,
  DailyNoteState,
  ExamAttemptState,
  LearningStoreData,
  LessonStageKey,
  SavedSentenceCard,
  SpeakingScoreState,
  StudySessionState,
} from '@/types/learning';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { rateSrsCard, type SrsRating } from '@/lib/srs';

const STORAGE_KEY = 'daosino_hsk_store_v4';

const DEFAULT_STORE: LearningStoreData = {
  profile: {
    displayName: 'متعلم داو سينو',
    nativeLang: 'ar',
    currentHskLevel: 1,
    dailyGoalXp: 50,
    totalXp: 0,
    todayXp: 0,
    currentStreak: 1,
    longestStreak: 1,
    lastStudyDate: null,
    targetHsk1Hours: 60,
    targetCourseHours: 600,
  },
  lessonProgress: {},
  lessonStages: {},
  srsCards: {},
  customDecks: [
    {
      id: 'deck-essentials',
      title: 'أهم عبارات البداية',
      description: 'مجموعة جاهزة للمراجعة السريعة في أول أسبوع.',
      wordIds: ['w-nihao', 'w-xiexie', 'w-bukeqi', 'w-duibuqi', 'w-qingwen', 'w-shui-water', 'w-cha'],
      createdAt: '2026-12-26T00:00:00.000Z',
    },
  ],
  characterMastery: {},
  examAttempts: [],
  savedWords: ['w-nihao', 'w-shui-water', 'w-hao'],
  savedSentences: [],
  studySessions: [],
  dailyNotes: [],
  speakingScores: [],
  completedChapters: [],
  manualObjectives: {},
  grammarDrillsDone: {},
};

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

interface LogSessionInput {
  durationMinutes: number;
  sessionType: 'pomodoro' | 'manual' | 'lesson';
  distractionsCount?: number;
  hskLevel?: number;
  notes?: string;
  studyDate?: string;
}

interface AddDailyNoteInput {
  noteDate: string;
  title: string;
  content: string;
  mood: 'focused' | 'good' | 'distracted';
}

interface SpeakingScoreInput {
  lessonId: string;
  sentenceText: string;
  score: number;
  mode: 'audio' | 'video';
  transcript?: string;
}

interface LearningContextValue {
  data: LearningStoreData;
  hydrated: boolean;
  user: User | null;
  supabaseReady: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  completeLesson: (lessonId: string, score: number, xpReward: number, studyMinutes?: number) => void;
  markLessonStageComplete: (lessonId: string, stage: LessonStageKey) => void;
  reviewSrsWord: (wordId: string, rating: SrsRating) => void;
  toggleSavedWord: (wordId: string) => void;
  toggleSavedSentence: (input: Omit<SavedSentenceCard, 'createdAt'>) => void;
  recordStrokePractice: (hanzi: string, perfect: boolean) => void;
  addXp: (amount: number) => void;
  createCustomDeck: (title: string, description: string, wordIds: string[]) => void;
  deleteCustomDeck: (deckId: string) => void;
  recordExamAttempt: (attempt: Omit<ExamAttemptState, 'id' | 'createdAt'>) => void;
  logStudySession: (input: LogSessionInput) => void;
  addDailyNote: (input: AddDailyNoteInput) => void;
  updateDailyNote: (id: string, patch: Partial<Pick<DailyNoteState, 'title' | 'content' | 'mood'>>) => void;
  deleteDailyNote: (id: string) => void;
  recordSpeakingScore: (input: SpeakingScoreInput) => void;
  toggleChapterComplete: (chapterId: string) => void;
  toggleManualObjective: (objectiveKey: string) => void;
  recordGrammarDrills: (lessonId: string, passedCount: number) => void;
  updateProfileName: (name: string) => void;
  updateDailyGoal: (goalXp: number) => void;
  updateHourTargets: (hsk1Hours: number, courseHours: number) => void;
  resetLocalProgress: () => void;
  refreshCloudData: () => Promise<void>;
  pushLocalProgressToCloud: () => Promise<boolean>;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<LearningStoreData>(DEFAULT_STORE);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const dataRef = useRef<LearningStoreData>(DEFAULT_STORE);
  const autoSyncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const persistLocal = useCallback((next: LearningStoreData) => {
    dataRef.current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const loadCloudData = useCallback(
    async (authUser: User) => {
      const supabase = createClient();
      if (!supabase) return;
      setSyncStatus('syncing');
      try {
        const [
          profileRes,
          lessonsRes,
          srsRes,
          decksRes,
          masteryRes,
          examsRes,
          sessionsRes,
          notesRes,
          speakingRes,
        ] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
          supabase.from('lesson_progress').select('*').eq('user_id', authUser.id),
          supabase.from('srs_cards').select('*').eq('user_id', authUser.id),
          supabase.from('custom_decks').select('*').eq('user_id', authUser.id),
          supabase.from('character_mastery').select('*').eq('user_id', authUser.id),
          supabase
            .from('exam_attempts')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('study_sessions')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('daily_notes')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('speaking_scores')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
        ]);

        setData((prev) => {
          const next: LearningStoreData = {
            ...prev,
            profile: profileRes.data
              ? {
                  displayName: profileRes.data.display_name ?? prev.profile.displayName,
                  nativeLang: profileRes.data.native_lang,
                  currentHskLevel: profileRes.data.current_hsk_level,
                  dailyGoalXp: profileRes.data.daily_goal_xp,
                  totalXp: Math.max(prev.profile.totalXp, profileRes.data.total_xp),
                  todayXp: prev.profile.todayXp,
                  currentStreak: Math.max(prev.profile.currentStreak, profileRes.data.current_streak),
                  longestStreak: Math.max(prev.profile.longestStreak, profileRes.data.longest_streak),
                  lastStudyDate: profileRes.data.last_study_date,
                  targetHsk1Hours: profileRes.data.target_hsk1_hours ?? prev.profile.targetHsk1Hours,
                  targetCourseHours:
                    profileRes.data.target_course_hours ?? prev.profile.targetCourseHours,
                }
              : prev.profile,
            lessonProgress: lessonsRes.data
              ? {
                  ...prev.lessonProgress,
                  ...Object.fromEntries(
                    lessonsRes.data.map((row) => [
                      row.lesson_id,
                      {
                        lessonId: row.lesson_id,
                        completed: row.completed,
                        bestScore: row.best_score,
                        xpEarned: row.xp_earned,
                        completedAt: row.completed_at,
                      },
                    ])
                  ),
                }
              : prev.lessonProgress,
            srsCards: srsRes.data
              ? {
                  ...prev.srsCards,
                  ...Object.fromEntries(
                    srsRes.data.map((row) => [
                      row.word_id,
                      {
                        wordId: row.word_id,
                        easeFactor: Number(row.ease_factor),
                        intervalDays: row.interval_days,
                        repetitions: row.repetitions,
                        dueAt: row.due_at,
                        lastReviewedAt: row.last_reviewed_at ?? undefined,
                      },
                    ])
                  ),
                }
              : prev.srsCards,
            customDecks:
              decksRes.data && decksRes.data.length > 0
                ? decksRes.data.map((row) => ({
                    id: row.id,
                    title: row.title,
                    description: row.description,
                    wordIds: row.word_ids,
                    createdAt: row.created_at,
                  }))
                : prev.customDecks,
            characterMastery: masteryRes.data
              ? {
                  ...prev.characterMastery,
                  ...Object.fromEntries(
                    masteryRes.data.map((row) => [
                      row.hanzi,
                      {
                        hanzi: row.hanzi,
                        strokeAttempts: row.stroke_attempts,
                        strokePerfect: row.stroke_perfect,
                        masteryLevel: row.mastery_level,
                        lastPracticedAt: row.last_practiced_at,
                      },
                    ])
                  ),
                }
              : prev.characterMastery,
            examAttempts:
              examsRes.data && examsRes.data.length > 0
                ? examsRes.data.map((row) => ({
                    id: row.id,
                    hskLevel: row.hsk_level,
                    listeningScore: row.listening_score,
                    readingScore: row.reading_score,
                    writingScore: row.writing_score,
                    totalScore: row.total_score,
                    passed: row.passed,
                    durationSeconds: row.duration_seconds,
                    createdAt: row.created_at,
                  }))
                : prev.examAttempts,
            studySessions:
              !sessionsRes.error && sessionsRes.data && sessionsRes.data.length > 0
                ? sessionsRes.data.map((row) => ({
                    id: row.id,
                    studyDate: row.study_date,
                    durationMinutes: row.duration_minutes,
                    sessionType: row.session_type,
                    distractionsCount: row.distractions_count,
                    hskLevel: row.hsk_level,
                    notes: row.notes,
                    createdAt: row.created_at,
                  }))
                : prev.studySessions,
            dailyNotes:
              !notesRes.error && notesRes.data && notesRes.data.length > 0
                ? notesRes.data.map((row) => ({
                    id: row.id,
                    noteDate: row.note_date,
                    title: row.title,
                    content: row.content,
                    mood: row.mood,
                    createdAt: row.created_at,
                    updatedAt: row.updated_at,
                  }))
                : prev.dailyNotes,
            speakingScores:
              !speakingRes.error && speakingRes.data && speakingRes.data.length > 0
                ? speakingRes.data.map((row) => ({
                    id: row.id,
                    lessonId: row.lesson_id,
                    sentenceText: row.sentence_text,
                    score: row.score,
                    mode: row.mode,
                    transcript: row.transcript,
                    createdAt: row.created_at,
                  }))
                : prev.speakingScores,
          };
          persistLocal(next);
          return next;
        });

        // Auto-push any unsynced guest items once per login so zero local hours/notes/progress are lost
        if (autoSyncedUserRef.current !== authUser.id) {
          autoSyncedUserRef.current = authUser.id;
          const local = dataRef.current;
          const uid = authUser.id;
          const isUuid = (val: string) =>
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

          const cloudLessonIds = new Set((lessonsRes.data ?? []).map((r) => r.lesson_id));
          const missingLessons = Object.values(local.lessonProgress)
            .filter((lp) => !cloudLessonIds.has(lp.lessonId))
            .map((lp) => ({
              user_id: uid,
              lesson_id: lp.lessonId,
              completed: lp.completed,
              best_score: lp.bestScore,
              xp_earned: lp.xpEarned,
              completed_at: lp.completedAt,
            }));

          const cloudSrsIds = new Set((srsRes.data ?? []).map((r) => r.word_id));
          const missingSrs = Object.values(local.srsCards)
            .filter((c) => !cloudSrsIds.has(c.wordId))
            .map((c) => ({
              user_id: uid,
              word_id: c.wordId,
              ease_factor: c.easeFactor,
              interval_days: c.intervalDays,
              repetitions: c.repetitions,
              due_at: c.dueAt,
              last_reviewed_at: c.lastReviewedAt ?? null,
            }));

          const cloudMasteryChars = new Set((masteryRes.data ?? []).map((r) => r.hanzi));
          const missingMastery = Object.values(local.characterMastery)
            .filter((m) => !cloudMasteryChars.has(m.hanzi))
            .map((m) => ({
              user_id: uid,
              hanzi: m.hanzi,
              stroke_attempts: m.strokeAttempts,
              stroke_perfect: m.strokePerfect,
              mastery_level: m.masteryLevel,
              last_practiced_at: m.lastPracticedAt,
            }));

          const cloudSessionSigs = new Set(
            (sessionsRes.data ?? []).map((r) => `${r.study_date}|${r.duration_minutes}|${r.notes}`)
          );
          const missingSessions = local.studySessions
            .filter((s) => !isUuid(s.id) && !cloudSessionSigs.has(`${s.studyDate}|${s.durationMinutes}|${s.notes}`))
            .map((s) => ({
              user_id: uid,
              study_date: s.studyDate,
              duration_minutes: s.durationMinutes,
              session_type: s.sessionType,
              distractions_count: s.distractionsCount,
              hsk_level: s.hskLevel,
              notes: s.notes,
            }));

          const cloudNoteSigs = new Set(
            (notesRes.data ?? []).map((r) => `${r.note_date}|${r.title}|${r.content}`)
          );
          const missingNotes = local.dailyNotes
            .filter((n) => !isUuid(n.id) && !cloudNoteSigs.has(`${n.noteDate}|${n.title}|${n.content}`))
            .map((n) => ({
              user_id: uid,
              note_date: n.noteDate,
              title: n.title,
              content: n.content,
              mood: n.mood,
            }));

          const tasks: PromiseLike<unknown>[] = [];
          if (missingLessons.length > 0) {
            tasks.push(supabase.from('lesson_progress').upsert(missingLessons, { onConflict: 'user_id,lesson_id' }));
          }
          if (missingSrs.length > 0) {
            tasks.push(supabase.from('srs_cards').upsert(missingSrs, { onConflict: 'user_id,word_id' }));
          }
          if (missingMastery.length > 0) {
            tasks.push(supabase.from('character_mastery').upsert(missingMastery, { onConflict: 'user_id,hanzi' }));
          }
          if (missingSessions.length > 0) {
            tasks.push(supabase.from('study_sessions').insert(missingSessions));
          }
          if (missingNotes.length > 0) {
            tasks.push(supabase.from('daily_notes').insert(missingNotes));
          }
          if (tasks.length > 0) {
            await Promise.allSettled(tasks);
          }
        }

        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    },
    [persistLocal]
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw =
          window.localStorage.getItem(STORAGE_KEY) ??
          window.localStorage.getItem('daoming_hsk_store_v3') ??
          window.localStorage.getItem('daomeng_hsk_store_v3') ??
          window.localStorage.getItem('sino_hsk_store_v3') ??
          window.localStorage.getItem('sinopath_hsk_store_v2') ??
          window.localStorage.getItem('sinopath_hsk_store_v1');
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<LearningStoreData>;
          const today = getTodayDateString();
          const rawName = parsed.profile?.displayName?.trim();
          const cleanDisplayName =
            !rawName || /^متعلم (داو|سينو|Sino)/.test(rawName)
              ? DEFAULT_STORE.profile.displayName
              : rawName;
          setData({
            ...DEFAULT_STORE,
            ...parsed,
            profile: {
              ...DEFAULT_STORE.profile,
              ...parsed.profile,
              displayName: cleanDisplayName,
              todayXp: parsed.profile?.lastStudyDate === today ? (parsed.profile?.todayXp ?? 0) : 0,
              targetHsk1Hours: parsed.profile?.targetHsk1Hours ?? 60,
              targetCourseHours: parsed.profile?.targetCourseHours ?? 600,
            },
            lessonStages: parsed.lessonStages ?? {},
            savedSentences: Array.isArray(parsed.savedSentences) ? parsed.savedSentences : [],
            studySessions: parsed.studySessions ?? [],
            dailyNotes: parsed.dailyNotes ?? [],
            speakingScores: parsed.speakingScores ?? [],
            completedChapters: parsed.completedChapters ?? [],
            manualObjectives: parsed.manualObjectives ?? {},
            grammarDrillsDone: parsed.grammarDrillsDone ?? {},
          });
        }
      } catch {
        // Ignore invalid localStorage payload
      }
      setHydrated(true);
    });

    const supabase = createClient();
    if (!supabase) {
      return () => {
        active = false;
      };
    }

    supabase.auth.getUser().then(({ data: authData }) => {
      if (authData.user) {
        setUser(authData.user);
        loadCloudData(authData.user);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        loadCloudData(nextUser);
      } else {
        setSyncStatus('local');
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadCloudData]);

  const applyXpUpdate = useCallback(
    (prev: LearningStoreData, amount: number): LearningStoreData['profile'] => {
      const today = getTodayDateString();
      const lastDate = prev.profile.lastStudyDate;
      let streak = prev.profile.currentStreak;
      if (lastDate !== today) {
        if (lastDate) {
          const diffDays = Math.round(
            (new Date(today).getTime() - new Date(lastDate).getTime()) / (24 * 60 * 60 * 1000)
          );
          streak = diffDays === 1 ? streak + 1 : 1;
        } else {
          streak = Math.max(1, streak);
        }
      }
      return {
        ...prev.profile,
        totalXp: prev.profile.totalXp + amount,
        todayXp: (lastDate === today ? prev.profile.todayXp : 0) + amount,
        currentStreak: streak,
        longestStreak: Math.max(prev.profile.longestStreak, streak),
        lastStudyDate: today,
      };
    },
    []
  );

  const addXp = useCallback(
    (amount: number) => {
      setData((prev) => {
        const nextProfile = applyXpUpdate(prev, amount);
        const next = { ...prev, profile: nextProfile };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          supabase
            ?.from('profiles')
            .update({
              total_xp: nextProfile.totalXp,
              current_streak: nextProfile.currentStreak,
              longest_streak: nextProfile.longestStreak,
              last_study_date: nextProfile.lastStudyDate,
            })
            .eq('id', user.id)
            .then(() => {});
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const markLessonStageComplete = useCallback(
    (lessonId: string, stage: LessonStageKey) => {
      setData((prev) => {
        const existing = prev.lessonStages[lessonId] ?? [];
        if (existing.includes(stage)) return prev;
        const next: LearningStoreData = {
          ...prev,
          lessonStages: {
            ...prev.lessonStages,
            [lessonId]: [...existing, stage],
          },
        };
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const logStudySession = useCallback(
    (input: LogSessionInput) => {
      const minutes = Math.max(1, Math.min(720, Math.round(input.durationMinutes)));
      const studyDate = input.studyDate ?? getTodayDateString();
      const record: StudySessionState = {
        id: `ses-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        studyDate,
        durationMinutes: minutes,
        sessionType: input.sessionType,
        distractionsCount: input.distractionsCount ?? 0,
        hskLevel: input.hskLevel ?? 1,
        notes: (input.notes ?? '').trim(),
        createdAt: new Date().toISOString(),
      };

      setData((prev) => {
        const bonusXp = input.sessionType === 'pomodoro' ? Math.max(5, Math.round(minutes / 2)) : 0;
        const nextProfile = bonusXp > 0 ? applyXpUpdate(prev, bonusXp) : prev.profile;
        const next: LearningStoreData = {
          ...prev,
          profile: nextProfile,
          studySessions: [record, ...prev.studySessions],
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          if (supabase) {
            supabase
              .from('study_sessions')
              .insert({
                user_id: user.id,
                study_date: record.studyDate,
                duration_minutes: record.durationMinutes,
                session_type: record.sessionType,
                distractions_count: record.distractionsCount,
                hsk_level: record.hskLevel,
                notes: record.notes,
              })
              .then(() => {});
          }
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const completeLesson = useCallback(
    (lessonId: string, score: number, xpReward: number, studyMinutes = 15) => {
      setData((prev) => {
        const existing = prev.lessonProgress[lessonId];
        const earned = existing?.completed ? Math.round(xpReward * 0.4) : xpReward;
        const nextProfile = applyXpUpdate(prev, earned);
        const record = {
          lessonId,
          completed: true,
          bestScore: Math.max(existing?.bestScore ?? 0, score),
          xpEarned: (existing?.xpEarned ?? 0) + earned,
          completedAt: new Date().toISOString(),
        };
        const existingStages = prev.lessonStages[lessonId] ?? [];
        const stagesWithExam = existingStages.includes('exam')
          ? existingStages
          : ([...existingStages, 'exam'] as LessonStageKey[]);
        const lessonSession: StudySessionState = {
          id: `ses-lesson-${Date.now()}`,
          studyDate: getTodayDateString(),
          durationMinutes: Math.max(5, studyMinutes),
          sessionType: 'lesson',
          distractionsCount: 0,
          hskLevel: lessonId.startsWith('hsk2-') ? 2 : 1,
          notes: `إتمام درس ${lessonId}`,
          createdAt: new Date().toISOString(),
        };
        const next: LearningStoreData = {
          ...prev,
          profile: nextProfile,
          lessonProgress: {
            ...prev.lessonProgress,
            [lessonId]: record,
          },
          lessonStages: {
            ...prev.lessonStages,
            [lessonId]: stagesWithExam,
          },
          studySessions: [lessonSession, ...prev.studySessions],
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          if (supabase) {
            supabase
              .from('lesson_progress')
              .upsert(
                {
                  user_id: user.id,
                  lesson_id: lessonId,
                  completed: true,
                  best_score: record.bestScore,
                  xp_earned: record.xpEarned,
                  completed_at: record.completedAt,
                },
                { onConflict: 'user_id,lesson_id' }
              )
              .then(() => {});
            supabase
              .from('profiles')
              .update({
                total_xp: nextProfile.totalXp,
                current_streak: nextProfile.currentStreak,
                longest_streak: nextProfile.longestStreak,
                last_study_date: nextProfile.lastStudyDate,
              })
              .eq('id', user.id)
              .then(() => {});
            supabase
              .from('study_sessions')
              .insert({
                user_id: user.id,
                study_date: lessonSession.studyDate,
                duration_minutes: lessonSession.durationMinutes,
                session_type: 'lesson',
                distractions_count: 0,
                hsk_level: lessonSession.hskLevel,
                notes: lessonSession.notes,
              })
              .then(() => {});
          }
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const reviewSrsWord = useCallback(
    (wordId: string, rating: SrsRating) => {
      setData((prev) => {
        const nextCard = rateSrsCard(prev.srsCards[wordId], wordId, rating);
        const nextProfile = applyXpUpdate(prev, rating === 'again' ? 2 : 5);
        const next: LearningStoreData = {
          ...prev,
          profile: nextProfile,
          srsCards: {
            ...prev.srsCards,
            [wordId]: nextCard,
          },
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          if (supabase) {
            supabase
              .from('srs_cards')
              .upsert(
                {
                  user_id: user.id,
                  word_id: wordId,
                  ease_factor: nextCard.easeFactor,
                  interval_days: nextCard.intervalDays,
                  repetitions: nextCard.repetitions,
                  due_at: nextCard.dueAt,
                  last_reviewed_at: nextCard.lastReviewedAt,
                },
                { onConflict: 'user_id,word_id' }
              )
              .then(() => {});
          }
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const toggleSavedWord = useCallback(
    (wordId: string) => {
      setData((prev) => {
        const exists = prev.savedWords.includes(wordId);
        const next: LearningStoreData = {
          ...prev,
          savedWords: exists
            ? prev.savedWords.filter((id) => id !== wordId)
            : [...prev.savedWords, wordId],
        };
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const toggleSavedSentence = useCallback(
    (input: Omit<SavedSentenceCard, 'createdAt'>) => {
      setData((prev) => {
        const exists = prev.savedSentences.some((s) => s.id === input.id);
        const next: LearningStoreData = {
          ...prev,
          savedSentences: exists
            ? prev.savedSentences.filter((s) => s.id !== input.id)
            : [{ ...input, createdAt: new Date().toISOString() }, ...prev.savedSentences],
        };
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const recordStrokePractice = useCallback(
    (hanzi: string, perfect: boolean) => {
      setData((prev) => {
        const existing = prev.characterMastery[hanzi];
        const strokeAttempts = (existing?.strokeAttempts ?? 0) + 1;
        const strokePerfect = (existing?.strokePerfect ?? 0) + (perfect ? 1 : 0);
        const masteryLevel = Math.min(5, Math.floor(strokePerfect / 1) + (strokeAttempts >= 3 ? 1 : 0));
        const record = {
          hanzi,
          strokeAttempts,
          strokePerfect,
          masteryLevel,
          lastPracticedAt: new Date().toISOString(),
        };
        const nextProfile = applyXpUpdate(prev, perfect ? 10 : 5);
        const next: LearningStoreData = {
          ...prev,
          profile: nextProfile,
          characterMastery: {
            ...prev.characterMastery,
            [hanzi]: record,
          },
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          supabase
            ?.from('character_mastery')
            .upsert(
              {
                user_id: user.id,
                hanzi,
                stroke_attempts: strokeAttempts,
                stroke_perfect: strokePerfect,
                mastery_level: masteryLevel,
                last_practiced_at: record.lastPracticedAt,
              },
              { onConflict: 'user_id,hanzi' }
            )
            .then(() => {});
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const createCustomDeck = useCallback(
    (title: string, description: string, wordIds: string[]) => {
      const newDeck: CustomDeckState = {
        id: `deck-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        wordIds,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const next: LearningStoreData = {
          ...prev,
          customDecks: [newDeck, ...prev.customDecks],
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          supabase
            ?.from('custom_decks')
            .insert({
              user_id: user.id,
              title: newDeck.title,
              description: newDeck.description,
              word_ids: newDeck.wordIds,
            })
            .then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const deleteCustomDeck = useCallback(
    (deckId: string) => {
      setData((prev) => {
        const next: LearningStoreData = {
          ...prev,
          customDecks: prev.customDecks.filter((d) => d.id !== deckId),
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          supabase?.from('custom_decks').delete().eq('id', deckId).eq('user_id', user.id).then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const recordExamAttempt = useCallback(
    (attempt: Omit<ExamAttemptState, 'id' | 'createdAt'>) => {
      const record: ExamAttemptState = {
        ...attempt,
        id: `exam-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const nextProfile = applyXpUpdate(prev, attempt.passed ? 60 : 25);
        const next: LearningStoreData = {
          ...prev,
          profile: nextProfile,
          examAttempts: [record, ...prev.examAttempts],
        };
        persistLocal(next);
        if (user) {
          const supabase = createClient();
          supabase
            ?.from('exam_attempts')
            .insert({
              user_id: user.id,
              hsk_level: record.hskLevel,
              listening_score: record.listeningScore,
              reading_score: record.readingScore,
              writing_score: record.writingScore,
              total_score: record.totalScore,
              passed: record.passed,
              duration_seconds: record.durationSeconds,
            })
            .then(() => {});
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const addDailyNote = useCallback(
    (input: AddDailyNoteInput) => {
      const nowIso = new Date().toISOString();
      const note: DailyNoteState = {
        id: `note-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        noteDate: input.noteDate,
        title: input.title.trim(),
        content: input.content.trim(),
        mood: input.mood,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setData((prev) => {
        const next: LearningStoreData = {
          ...prev,
          dailyNotes: [note, ...prev.dailyNotes],
        };
        persistLocal(next);
        if (user) {
          createClient()
            ?.from('daily_notes')
            .insert({
              user_id: user.id,
              note_date: note.noteDate,
              title: note.title,
              content: note.content,
              mood: note.mood,
            })
            .then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const updateDailyNote = useCallback(
    (id: string, patch: Partial<Pick<DailyNoteState, 'title' | 'content' | 'mood'>>) => {
      const nowIso = new Date().toISOString();
      setData((prev) => {
        const next: LearningStoreData = {
          ...prev,
          dailyNotes: prev.dailyNotes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: nowIso } : n
          ),
        };
        persistLocal(next);
        if (user && !id.startsWith('note-')) {
          createClient()
            ?.from('daily_notes')
            .update({ ...patch, updated_at: nowIso })
            .eq('id', id)
            .eq('user_id', user.id)
            .then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const deleteDailyNote = useCallback(
    (id: string) => {
      setData((prev) => {
        const next: LearningStoreData = {
          ...prev,
          dailyNotes: prev.dailyNotes.filter((n) => n.id !== id),
        };
        persistLocal(next);
        if (user && !id.startsWith('note-')) {
          createClient()
            ?.from('daily_notes')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id)
            .then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const recordSpeakingScore = useCallback(
    (input: SpeakingScoreInput) => {
      const record: SpeakingScoreState = {
        id: `spk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        lessonId: input.lessonId,
        sentenceText: input.sentenceText,
        score: Math.max(0, Math.min(100, Math.round(input.score))),
        mode: input.mode,
        transcript: (input.transcript ?? '').trim(),
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const nextProfile = applyXpUpdate(prev, record.score >= 70 ? 8 : 4);
        const existingStages = prev.lessonStages[input.lessonId] ?? [];
        const stagesWithSpeaking = existingStages.includes('speaking')
          ? existingStages
          : ([...existingStages, 'speaking'] as LessonStageKey[]);
        const next: LearningStoreData = {
          ...prev,
          profile: nextProfile,
          speakingScores: [record, ...prev.speakingScores],
          lessonStages: {
            ...prev.lessonStages,
            [input.lessonId]: stagesWithSpeaking,
          },
        };
        persistLocal(next);
        if (user) {
          createClient()
            ?.from('speaking_scores')
            .insert({
              user_id: user.id,
              lesson_id: record.lessonId,
              sentence_text: record.sentenceText,
              score: record.score,
              mode: record.mode,
              transcript: record.transcript,
            })
            .then(() => {});
        }
        return next;
      });
    },
    [applyXpUpdate, persistLocal, user]
  );

  const updateProfileName = useCallback(
    (name: string) => {
      setData((prev) => {
        const next = { ...prev, profile: { ...prev.profile, displayName: name } };
        persistLocal(next);
        if (user) {
          createClient()?.from('profiles').update({ display_name: name }).eq('id', user.id).then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const updateDailyGoal = useCallback(
    (goalXp: number) => {
      setData((prev) => {
        const next = { ...prev, profile: { ...prev.profile, dailyGoalXp: goalXp } };
        persistLocal(next);
        if (user) {
          createClient()?.from('profiles').update({ daily_goal_xp: goalXp }).eq('id', user.id).then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const updateHourTargets = useCallback(
    (hsk1Hours: number, courseHours: number) => {
      setData((prev) => {
        const safeHsk1 = Math.max(10, Math.min(500, Math.round(hsk1Hours)));
        const safeCourse = Math.max(safeHsk1, Math.min(3000, Math.round(courseHours)));
        const next = {
          ...prev,
          profile: {
            ...prev.profile,
            targetHsk1Hours: safeHsk1,
            targetCourseHours: safeCourse,
          },
        };
        persistLocal(next);
        if (user) {
          createClient()
            ?.from('profiles')
            .update({
              target_hsk1_hours: safeHsk1,
              target_course_hours: safeCourse,
            })
            .eq('id', user.id)
            .then(() => {});
        }
        return next;
      });
    },
    [persistLocal, user]
  );

  const toggleChapterComplete = useCallback(
    (chapterId: string) => {
      setData((prev) => {
        const exists = prev.completedChapters.includes(chapterId);
        const completedChapters = exists
          ? prev.completedChapters.filter((id) => id !== chapterId)
          : [...prev.completedChapters, chapterId];
        const next = { ...prev, completedChapters };
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const toggleManualObjective = useCallback(
    (objectiveKey: string) => {
      setData((prev) => {
        const current = Boolean(prev.manualObjectives[objectiveKey]);
        const next = {
          ...prev,
          manualObjectives: {
            ...prev.manualObjectives,
            [objectiveKey]: !current,
          },
        };
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const recordGrammarDrills = useCallback(
    (lessonId: string, passedCount: number) => {
      setData((prev) => {
        const best = Math.max(prev.grammarDrillsDone[lessonId] ?? 0, passedCount);
        const next = {
          ...prev,
          grammarDrillsDone: {
            ...prev.grammarDrillsDone,
            [lessonId]: best,
          },
        };
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const resetLocalProgress = useCallback(() => {
    setData(DEFAULT_STORE);
    persistLocal(DEFAULT_STORE);
  }, [persistLocal]);

  const refreshCloudData = useCallback(async () => {
    if (user) {
      await loadCloudData(user);
    }
  }, [loadCloudData, user]);

  const pushLocalProgressToCloud = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    const supabase = createClient();
    if (!supabase) return false;
    setSyncStatus('syncing');
    try {
      const uid = user.id;
      const snapshot = data;
      const isUuid = (val: string) =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

      // 1. Profile upsert
      await supabase.from('profiles').upsert({
        id: uid,
        display_name: snapshot.profile.displayName,
        native_lang: snapshot.profile.nativeLang,
        current_hsk_level: snapshot.profile.currentHskLevel,
        daily_goal_xp: snapshot.profile.dailyGoalXp,
        total_xp: snapshot.profile.totalXp,
        current_streak: snapshot.profile.currentStreak,
        longest_streak: snapshot.profile.longestStreak,
        last_study_date: snapshot.profile.lastStudyDate,
        target_hsk1_hours: snapshot.profile.targetHsk1Hours,
        target_course_hours: snapshot.profile.targetCourseHours,
      });

      // 2. Lesson progress upsert
      const lessonRows = Object.values(snapshot.lessonProgress).map((lp) => ({
        user_id: uid,
        lesson_id: lp.lessonId,
        completed: lp.completed,
        best_score: lp.bestScore,
        xp_earned: lp.xpEarned,
        completed_at: lp.completedAt,
      }));
      if (lessonRows.length > 0) {
        await supabase
          .from('lesson_progress')
          .upsert(lessonRows, { onConflict: 'user_id,lesson_id' });
      }

      // 3. SRS cards upsert
      const srsRows = Object.values(snapshot.srsCards).map((c) => ({
        user_id: uid,
        word_id: c.wordId,
        ease_factor: c.easeFactor,
        interval_days: c.intervalDays,
        repetitions: c.repetitions,
        due_at: c.dueAt,
        last_reviewed_at: c.lastReviewedAt ?? null,
      }));
      if (srsRows.length > 0) {
        await supabase.from('srs_cards').upsert(srsRows, { onConflict: 'user_id,word_id' });
      }

      // 4. Character mastery upsert
      const masteryRows = Object.values(snapshot.characterMastery).map((m) => ({
        user_id: uid,
        hanzi: m.hanzi,
        stroke_attempts: m.strokeAttempts,
        stroke_perfect: m.strokePerfect,
        mastery_level: m.masteryLevel,
        last_practiced_at: m.lastPracticedAt,
      }));
      if (masteryRows.length > 0) {
        await supabase
          .from('character_mastery')
          .upsert(masteryRows, { onConflict: 'user_id,hanzi' });
      }

      // 5. Append-only tables: only insert local items not yet saved with UUIDs
      const existingSessions = await supabase
        .from('study_sessions')
        .select('study_date,duration_minutes,notes')
        .eq('user_id', uid);
      const sessionSigSet = new Set(
        (existingSessions.data ?? []).map((r) => `${r.study_date}|${r.duration_minutes}|${r.notes}`)
      );
      const newSessions = snapshot.studySessions
        .filter((s) => !isUuid(s.id) && !sessionSigSet.has(`${s.studyDate}|${s.durationMinutes}|${s.notes}`))
        .map((s) => ({
          user_id: uid,
          study_date: s.studyDate,
          duration_minutes: s.durationMinutes,
          session_type: s.sessionType,
          distractions_count: s.distractionsCount,
          hsk_level: s.hskLevel,
          notes: s.notes,
        }));
      if (newSessions.length > 0) {
        await supabase.from('study_sessions').insert(newSessions);
      }

      const existingNotes = await supabase
        .from('daily_notes')
        .select('note_date,title,content')
        .eq('user_id', uid);
      const noteSigSet = new Set(
        (existingNotes.data ?? []).map((r) => `${r.note_date}|${r.title}|${r.content}`)
      );
      const newNotes = snapshot.dailyNotes
        .filter((n) => !isUuid(n.id) && !noteSigSet.has(`${n.noteDate}|${n.title}|${n.content}`))
        .map((n) => ({
          user_id: uid,
          note_date: n.noteDate,
          title: n.title,
          content: n.content,
          mood: n.mood,
        }));
      if (newNotes.length > 0) {
        await supabase.from('daily_notes').insert(newNotes);
      }

      const existingDecks = await supabase
        .from('custom_decks')
        .select('title')
        .eq('user_id', uid);
      const deckTitles = new Set((existingDecks.data ?? []).map((r) => r.title));
      const newDecks = snapshot.customDecks
        .filter((d) => d.id !== 'deck-essentials' && !isUuid(d.id) && !deckTitles.has(d.title))
        .map((d) => ({
          user_id: uid,
          title: d.title,
          description: d.description,
          word_ids: d.wordIds,
        }));
      if (newDecks.length > 0) {
        await supabase.from('custom_decks').insert(newDecks);
      }

      await loadCloudData(user);
      setSyncStatus('synced');
      return true;
    } catch {
      setSyncStatus('error');
      return false;
    }
  }, [data, loadCloudData, user]);

  return (
    <LearningContext.Provider
      value={{
        data,
        hydrated,
        user,
        supabaseReady: isSupabaseConfigured,
        syncStatus,
        completeLesson,
        markLessonStageComplete,
        reviewSrsWord,
        toggleSavedWord,
        toggleSavedSentence,
        recordStrokePractice,
        addXp,
        createCustomDeck,
        deleteCustomDeck,
        recordExamAttempt,
        logStudySession,
        addDailyNote,
        updateDailyNote,
        deleteDailyNote,
        recordSpeakingScore,
        toggleChapterComplete,
        toggleManualObjective,
        recordGrammarDrills,
        updateProfileName,
        updateDailyGoal,
        updateHourTargets,
        resetLocalProgress,
        refreshCloudData,
        pushLocalProgressToCloud,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
