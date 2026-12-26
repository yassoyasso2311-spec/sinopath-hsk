'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type {
  CustomDeckState,
  ExamAttemptState,
  LearningStoreData,
} from '@/types/learning';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { rateSrsCard, type SrsRating } from '@/lib/srs';

const STORAGE_KEY = 'sinopath_hsk_store_v1';

const DEFAULT_STORE: LearningStoreData = {
  profile: {
    displayName: 'متعلم سينو',
    nativeLang: 'ar',
    currentHskLevel: 1,
    dailyGoalXp: 50,
    totalXp: 0,
    todayXp: 0,
    currentStreak: 1,
    longestStreak: 1,
    lastStudyDate: null,
  },
  lessonProgress: {},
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
};

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

interface LearningContextValue {
  data: LearningStoreData;
  hydrated: boolean;
  user: User | null;
  supabaseReady: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  completeLesson: (lessonId: string, score: number, xpReward: number) => void;
  reviewSrsWord: (wordId: string, rating: SrsRating) => void;
  toggleSavedWord: (wordId: string) => void;
  recordStrokePractice: (hanzi: string, perfect: boolean) => void;
  addXp: (amount: number) => void;
  createCustomDeck: (title: string, description: string, wordIds: string[]) => void;
  deleteCustomDeck: (deckId: string) => void;
  recordExamAttempt: (attempt: Omit<ExamAttemptState, 'id' | 'createdAt'>) => void;
  updateProfileName: (name: string) => void;
  updateDailyGoal: (goalXp: number) => void;
  resetLocalProgress: () => void;
  refreshCloudData: () => Promise<void>;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<LearningStoreData>(DEFAULT_STORE);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');

  const persistLocal = useCallback((next: LearningStoreData) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const loadCloudData = useCallback(async (authUser: User) => {
    const supabase = createClient();
    if (!supabase) return;
    setSyncStatus('syncing');
    try {
      const [profileRes, lessonsRes, srsRes, decksRes, masteryRes, examsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
        supabase.from('lesson_progress').select('*').eq('user_id', authUser.id),
        supabase.from('srs_cards').select('*').eq('user_id', authUser.id),
        supabase.from('custom_decks').select('*').eq('user_id', authUser.id),
        supabase.from('character_mastery').select('*').eq('user_id', authUser.id),
        supabase.from('exam_attempts').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }),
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
          customDecks: decksRes.data && decksRes.data.length > 0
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
          examAttempts: examsRes.data && examsRes.data.length > 0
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
        };
        persistLocal(next);
        return next;
      });
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, [persistLocal]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<LearningStoreData>;
          const today = getTodayDateString();
          setData({
            ...DEFAULT_STORE,
            ...parsed,
            profile: {
              ...DEFAULT_STORE.profile,
              ...parsed.profile,
              todayXp: parsed.profile?.lastStudyDate === today ? (parsed.profile?.todayXp ?? 0) : 0,
            },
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

  const applyXpUpdate = useCallback((prev: LearningStoreData, amount: number): LearningStoreData['profile'] => {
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
  }, []);

  const addXp = useCallback((amount: number) => {
    setData((prev) => {
      const nextProfile = applyXpUpdate(prev, amount);
      const next = { ...prev, profile: nextProfile };
      persistLocal(next);
      if (user) {
        const supabase = createClient();
        supabase?.from('profiles').update({
          total_xp: nextProfile.totalXp,
          current_streak: nextProfile.currentStreak,
          longest_streak: nextProfile.longestStreak,
          last_study_date: nextProfile.lastStudyDate,
        }).eq('id', user.id).then(() => {});
      }
      return next;
    });
  }, [applyXpUpdate, persistLocal, user]);

  const completeLesson = useCallback((lessonId: string, score: number, xpReward: number) => {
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
      const next: LearningStoreData = {
        ...prev,
        profile: nextProfile,
        lessonProgress: {
          ...prev.lessonProgress,
          [lessonId]: record,
        },
      };
      persistLocal(next);
      if (user) {
        const supabase = createClient();
        if (supabase) {
          supabase.from('lesson_progress').upsert({
            user_id: user.id,
            lesson_id: lessonId,
            completed: true,
            best_score: record.bestScore,
            xp_earned: record.xpEarned,
            completed_at: record.completedAt,
          }, { onConflict: 'user_id,lesson_id' }).then(() => {});
          supabase.from('profiles').update({
            total_xp: nextProfile.totalXp,
            current_streak: nextProfile.currentStreak,
            longest_streak: nextProfile.longestStreak,
            last_study_date: nextProfile.lastStudyDate,
          }).eq('id', user.id).then(() => {});
        }
      }
      return next;
    });
  }, [applyXpUpdate, persistLocal, user]);

  const reviewSrsWord = useCallback((wordId: string, rating: SrsRating) => {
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
          supabase.from('srs_cards').upsert({
            user_id: user.id,
            word_id: wordId,
            ease_factor: nextCard.easeFactor,
            interval_days: nextCard.intervalDays,
            repetitions: nextCard.repetitions,
            due_at: nextCard.dueAt,
            last_reviewed_at: nextCard.lastReviewedAt,
          }, { onConflict: 'user_id,word_id' }).then(() => {});
        }
      }
      return next;
    });
  }, [applyXpUpdate, persistLocal, user]);

  const toggleSavedWord = useCallback((wordId: string) => {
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
  }, [persistLocal]);

  const recordStrokePractice = useCallback((hanzi: string, perfect: boolean) => {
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
        supabase?.from('character_mastery').upsert({
          user_id: user.id,
          hanzi,
          stroke_attempts: strokeAttempts,
          stroke_perfect: strokePerfect,
          mastery_level: masteryLevel,
          last_practiced_at: record.lastPracticedAt,
        }, { onConflict: 'user_id,hanzi' }).then(() => {});
      }
      return next;
    });
  }, [applyXpUpdate, persistLocal, user]);

  const createCustomDeck = useCallback((title: string, description: string, wordIds: string[]) => {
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
        supabase?.from('custom_decks').insert({
          user_id: user.id,
          title: newDeck.title,
          description: newDeck.description,
          word_ids: newDeck.wordIds,
        }).then(() => {});
      }
      return next;
    });
  }, [persistLocal, user]);

  const deleteCustomDeck = useCallback((deckId: string) => {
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
  }, [persistLocal, user]);

  const recordExamAttempt = useCallback((attempt: Omit<ExamAttemptState, 'id' | 'createdAt'>) => {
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
        supabase?.from('exam_attempts').insert({
          user_id: user.id,
          hsk_level: record.hskLevel,
          listening_score: record.listeningScore,
          reading_score: record.readingScore,
          writing_score: record.writingScore,
          total_score: record.totalScore,
          passed: record.passed,
          duration_seconds: record.durationSeconds,
        }).then(() => {});
      }
      return next;
    });
  }, [applyXpUpdate, persistLocal, user]);

  const updateProfileName = useCallback((name: string) => {
    setData((prev) => {
      const next = { ...prev, profile: { ...prev.profile, displayName: name } };
      persistLocal(next);
      if (user) {
        createClient()?.from('profiles').update({ display_name: name }).eq('id', user.id).then(() => {});
      }
      return next;
    });
  }, [persistLocal, user]);

  const updateDailyGoal = useCallback((goalXp: number) => {
    setData((prev) => {
      const next = { ...prev, profile: { ...prev.profile, dailyGoalXp: goalXp } };
      persistLocal(next);
      if (user) {
        createClient()?.from('profiles').update({ daily_goal_xp: goalXp }).eq('id', user.id).then(() => {});
      }
      return next;
    });
  }, [persistLocal, user]);

  const resetLocalProgress = useCallback(() => {
    setData(DEFAULT_STORE);
    persistLocal(DEFAULT_STORE);
  }, [persistLocal]);

  const refreshCloudData = useCallback(async () => {
    if (user) {
      await loadCloudData(user);
    }
  }, [loadCloudData, user]);

  return (
    <LearningContext.Provider
      value={{
        data,
        hydrated,
        user,
        supabaseReady: isSupabaseConfigured,
        syncStatus,
        completeLesson,
        reviewSrsWord,
        toggleSavedWord,
        recordStrokePractice,
        addXp,
        createCustomDeck,
        deleteCustomDeck,
        recordExamAttempt,
        updateProfileName,
        updateDailyGoal,
        resetLocalProgress,
        refreshCloudData,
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
