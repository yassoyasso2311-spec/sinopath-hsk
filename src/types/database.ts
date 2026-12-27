export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          native_lang: string;
          current_hsk_level: number;
          daily_goal_xp: number;
          total_xp: number;
          current_streak: number;
          longest_streak: number;
          last_study_date: string | null;
          target_hsk1_hours: number;
          target_course_hours: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          native_lang?: string;
          current_hsk_level?: number;
          daily_goal_xp?: number;
          total_xp?: number;
          current_streak?: number;
          longest_streak?: number;
          last_study_date?: string | null;
          target_hsk1_hours?: number;
          target_course_hours?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          native_lang?: string;
          current_hsk_level?: number;
          daily_goal_xp?: number;
          total_xp?: number;
          current_streak?: number;
          longest_streak?: number;
          last_study_date?: string | null;
          target_hsk1_hours?: number;
          target_course_hours?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      lesson_progress: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          completed: boolean;
          best_score: number;
          xp_earned: number;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          completed?: boolean;
          best_score?: number;
          xp_earned?: number;
          completed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          completed?: boolean;
          best_score?: number;
          xp_earned?: number;
          completed_at?: string;
        };
        Relationships: [];
      };
      srs_cards: {
        Row: {
          id: string;
          user_id: string;
          word_id: string;
          ease_factor: number;
          interval_days: number;
          repetitions: number;
          due_at: string;
          last_reviewed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          word_id: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          due_at?: string;
          last_reviewed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          word_id?: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          due_at?: string;
          last_reviewed_at?: string | null;
        };
        Relationships: [];
      };
      custom_decks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          word_ids: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          word_ids?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          word_ids?: string[];
          created_at?: string;
        };
        Relationships: [];
      };
      character_mastery: {
        Row: {
          id: string;
          user_id: string;
          hanzi: string;
          stroke_attempts: number;
          stroke_perfect: number;
          mastery_level: number;
          last_practiced_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          hanzi: string;
          stroke_attempts?: number;
          stroke_perfect?: number;
          mastery_level?: number;
          last_practiced_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          hanzi?: string;
          stroke_attempts?: number;
          stroke_perfect?: number;
          mastery_level?: number;
          last_practiced_at?: string;
        };
        Relationships: [];
      };
      exam_attempts: {
        Row: {
          id: string;
          user_id: string;
          hsk_level: number;
          listening_score: number;
          reading_score: number;
          writing_score: number;
          total_score: number;
          passed: boolean;
          duration_seconds: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          hsk_level?: number;
          listening_score: number;
          reading_score: number;
          writing_score: number;
          total_score: number;
          passed: boolean;
          duration_seconds?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          hsk_level?: number;
          listening_score?: number;
          reading_score?: number;
          writing_score?: number;
          total_score?: number;
          passed?: boolean;
          duration_seconds?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      study_sessions: {
        Row: {
          id: string;
          user_id: string;
          study_date: string;
          duration_minutes: number;
          session_type: 'pomodoro' | 'manual' | 'lesson';
          distractions_count: number;
          hsk_level: number;
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          study_date?: string;
          duration_minutes: number;
          session_type?: 'pomodoro' | 'manual' | 'lesson';
          distractions_count?: number;
          hsk_level?: number;
          notes?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          study_date?: string;
          duration_minutes?: number;
          session_type?: 'pomodoro' | 'manual' | 'lesson';
          distractions_count?: number;
          hsk_level?: number;
          notes?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      daily_notes: {
        Row: {
          id: string;
          user_id: string;
          note_date: string;
          title: string;
          content: string;
          mood: 'focused' | 'good' | 'distracted';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          note_date?: string;
          title: string;
          content?: string;
          mood?: 'focused' | 'good' | 'distracted';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          note_date?: string;
          title?: string;
          content?: string;
          mood?: 'focused' | 'good' | 'distracted';
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      speaking_scores: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          sentence_text: string;
          score: number;
          mode: 'audio' | 'video';
          transcript: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          sentence_text: string;
          score: number;
          mode?: 'audio' | 'video';
          transcript?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          sentence_text?: string;
          score?: number;
          mode?: 'audio' | 'video';
          transcript?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
