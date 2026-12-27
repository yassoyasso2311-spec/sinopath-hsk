-- SinoPath HSK Migration 002: Focus Sessions, Anti-Distraction Metrics,
-- Daily Achievement Journal Notes, Speaking Scores, and Hour Targets

alter table public.profiles
  add column if not exists target_hsk1_hours int not null default 60 check (target_hsk1_hours between 10 and 500),
  add column if not exists target_course_hours int not null default 600 check (target_course_hours between 50 and 3000);

-- 1. Study Sessions (Pomodoro & Manual Time Tracking)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null default current_date,
  duration_minutes int not null check (duration_minutes between 1 and 720),
  session_type text not null default 'pomodoro' check (session_type in ('pomodoro', 'manual', 'lesson')),
  distractions_count int not null default 0 check (distractions_count >= 0),
  hsk_level int not null default 1 check (hsk_level between 1 and 9),
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Daily Achievement Journal Notes (Interactive Monthly Calendar)
create table if not exists public.daily_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  note_date date not null default current_date,
  title text not null,
  content text not null default '',
  mood text not null default 'focused' check (mood in ('focused', 'good', 'distracted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Speaking Evaluation Scores (Audio / Video Studio)
create table if not exists public.speaking_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  sentence_text text not null,
  score int not null check (score between 0 and 100),
  mode text not null default 'audio' check (mode in ('audio', 'video')),
  transcript text not null default '',
  created_at timestamptz not null default now()
);

-- Performance indexes
create index if not exists idx_study_sessions_user_date
  on public.study_sessions (user_id, study_date desc);

create index if not exists idx_daily_notes_user_date
  on public.daily_notes (user_id, note_date desc);

create index if not exists idx_speaking_scores_user_lesson
  on public.speaking_scores (user_id, lesson_id, created_at desc);

-- Updated-at trigger for daily_notes
drop trigger if exists trg_daily_notes_updated_at on public.daily_notes;
create trigger trg_daily_notes_updated_at
  before update on public.daily_notes
  for each row execute function public.set_updated_at();

-- Enable Row Level Security on ALL new tables
alter table public.study_sessions enable row level security;
alter table public.daily_notes enable row level security;
alter table public.speaking_scores enable row level security;

-- Policies: public.study_sessions
drop policy if exists "study_sessions_select_own" on public.study_sessions;
create policy "study_sessions_select_own" on public.study_sessions
  for select using (auth.uid() = user_id);

drop policy if exists "study_sessions_insert_own" on public.study_sessions;
create policy "study_sessions_insert_own" on public.study_sessions
  for insert with check (auth.uid() = user_id);

drop policy if exists "study_sessions_update_own" on public.study_sessions;
create policy "study_sessions_update_own" on public.study_sessions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "study_sessions_delete_own" on public.study_sessions;
create policy "study_sessions_delete_own" on public.study_sessions
  for delete using (auth.uid() = user_id);

-- Policies: public.daily_notes
drop policy if exists "daily_notes_select_own" on public.daily_notes;
create policy "daily_notes_select_own" on public.daily_notes
  for select using (auth.uid() = user_id);

drop policy if exists "daily_notes_insert_own" on public.daily_notes;
create policy "daily_notes_insert_own" on public.daily_notes
  for insert with check (auth.uid() = user_id);

drop policy if exists "daily_notes_update_own" on public.daily_notes;
create policy "daily_notes_update_own" on public.daily_notes
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "daily_notes_delete_own" on public.daily_notes;
create policy "daily_notes_delete_own" on public.daily_notes
  for delete using (auth.uid() = user_id);

-- Policies: public.speaking_scores
drop policy if exists "speaking_scores_select_own" on public.speaking_scores;
create policy "speaking_scores_select_own" on public.speaking_scores
  for select using (auth.uid() = user_id);

drop policy if exists "speaking_scores_insert_own" on public.speaking_scores;
create policy "speaking_scores_insert_own" on public.speaking_scores
  for insert with check (auth.uid() = user_id);

drop policy if exists "speaking_scores_update_own" on public.speaking_scores;
create policy "speaking_scores_update_own" on public.speaking_scores
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "speaking_scores_delete_own" on public.speaking_scores;
create policy "speaking_scores_delete_own" on public.speaking_scores
  for delete using (auth.uid() = user_id);
