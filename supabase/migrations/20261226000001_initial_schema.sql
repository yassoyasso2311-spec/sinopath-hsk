-- SinoPath HSK (New HSK 3.0) Initial Database Schema
-- Enables Row Level Security (RLS) on every public table

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  native_lang text not null default 'ar',
  current_hsk_level int not null default 1 check (current_hsk_level between 1 and 9),
  daily_goal_xp int not null default 50 check (daily_goal_xp between 10 and 500),
  total_xp int not null default 0 check (total_xp >= 0),
  current_streak int not null default 0 check (current_streak >= 0),
  longest_streak int not null default 0 check (longest_streak >= 0),
  last_study_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Lesson Progress (HelloChinese + Taleek + ChineseSkill + Chinesia)
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default false,
  best_score int not null default 0 check (best_score between 0 and 100),
  xp_earned int not null default 0 check (xp_earned >= 0),
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- 3. SRS Flashcards (Lexilize + trainchinese)
create table if not exists public.srs_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  word_id text not null,
  ease_factor numeric(4,2) not null default 2.50 check (ease_factor >= 1.30),
  interval_days int not null default 0 check (interval_days >= 0),
  repetitions int not null default 0 check (repetitions >= 0),
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  unique (user_id, word_id)
);

-- 4. Custom Flashcard Decks (Lexilize)
create table if not exists public.custom_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  word_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 5. Character Stroke Mastery (Skritter + Writer + Chinese Stroke Order)
create table if not exists public.character_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  hanzi text not null,
  stroke_attempts int not null default 0 check (stroke_attempts >= 0),
  stroke_perfect int not null default 0 check (stroke_perfect >= 0),
  mastery_level int not null default 0 check (mastery_level between 0 and 5),
  last_practiced_at timestamptz not null default now(),
  unique (user_id, hanzi)
);

-- 6. Mock Exam Attempts (Chinesimple HSK 3.0)
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  hsk_level int not null default 1 check (hsk_level between 1 and 9),
  listening_score int not null check (listening_score between 0 and 100),
  reading_score int not null check (reading_score between 0 and 100),
  writing_score int not null check (writing_score between 0 and 100),
  total_score int not null check (total_score between 0 and 300),
  passed boolean not null,
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  created_at timestamptz not null default now()
);

-- Performance indexes
create index if not exists idx_lesson_progress_user_lesson
  on public.lesson_progress (user_id, lesson_id);

create index if not exists idx_srs_cards_user_due
  on public.srs_cards (user_id, due_at);

create index if not exists idx_character_mastery_user_hanzi
  on public.character_mastery (user_id, hanzi);

create index if not exists idx_custom_decks_user
  on public.custom_decks (user_id, created_at desc);

create index if not exists idx_exam_attempts_user_created
  on public.exam_attempts (user_id, created_at desc);

-- Updated-at trigger for profiles
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, native_lang)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'native_lang', 'ar')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable Row Level Security on ALL tables
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.srs_cards enable row level security;
alter table public.custom_decks enable row level security;
alter table public.character_mastery enable row level security;
alter table public.exam_attempts enable row level security;

-- Policies: public.profiles (scoped to auth.uid() = id)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete using (auth.uid() = id);

-- Policies: public.lesson_progress
drop policy if exists "lesson_progress_select_own" on public.lesson_progress;
create policy "lesson_progress_select_own" on public.lesson_progress
  for select using (auth.uid() = user_id);

drop policy if exists "lesson_progress_insert_own" on public.lesson_progress;
create policy "lesson_progress_insert_own" on public.lesson_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "lesson_progress_update_own" on public.lesson_progress;
create policy "lesson_progress_update_own" on public.lesson_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "lesson_progress_delete_own" on public.lesson_progress;
create policy "lesson_progress_delete_own" on public.lesson_progress
  for delete using (auth.uid() = user_id);

-- Policies: public.srs_cards
drop policy if exists "srs_cards_select_own" on public.srs_cards;
create policy "srs_cards_select_own" on public.srs_cards
  for select using (auth.uid() = user_id);

drop policy if exists "srs_cards_insert_own" on public.srs_cards;
create policy "srs_cards_insert_own" on public.srs_cards
  for insert with check (auth.uid() = user_id);

drop policy if exists "srs_cards_update_own" on public.srs_cards;
create policy "srs_cards_update_own" on public.srs_cards
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "srs_cards_delete_own" on public.srs_cards;
create policy "srs_cards_delete_own" on public.srs_cards
  for delete using (auth.uid() = user_id);

-- Policies: public.custom_decks
drop policy if exists "custom_decks_select_own" on public.custom_decks;
create policy "custom_decks_select_own" on public.custom_decks
  for select using (auth.uid() = user_id);

drop policy if exists "custom_decks_insert_own" on public.custom_decks;
create policy "custom_decks_insert_own" on public.custom_decks
  for insert with check (auth.uid() = user_id);

drop policy if exists "custom_decks_update_own" on public.custom_decks;
create policy "custom_decks_update_own" on public.custom_decks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "custom_decks_delete_own" on public.custom_decks;
create policy "custom_decks_delete_own" on public.custom_decks
  for delete using (auth.uid() = user_id);

-- Policies: public.character_mastery
drop policy if exists "character_mastery_select_own" on public.character_mastery;
create policy "character_mastery_select_own" on public.character_mastery
  for select using (auth.uid() = user_id);

drop policy if exists "character_mastery_insert_own" on public.character_mastery;
create policy "character_mastery_insert_own" on public.character_mastery
  for insert with check (auth.uid() = user_id);

drop policy if exists "character_mastery_update_own" on public.character_mastery;
create policy "character_mastery_update_own" on public.character_mastery
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "character_mastery_delete_own" on public.character_mastery;
create policy "character_mastery_delete_own" on public.character_mastery
  for delete using (auth.uid() = user_id);

-- Policies: public.exam_attempts
drop policy if exists "exam_attempts_select_own" on public.exam_attempts;
create policy "exam_attempts_select_own" on public.exam_attempts
  for select using (auth.uid() = user_id);

drop policy if exists "exam_attempts_insert_own" on public.exam_attempts;
create policy "exam_attempts_insert_own" on public.exam_attempts
  for insert with check (auth.uid() = user_id);

drop policy if exists "exam_attempts_update_own" on public.exam_attempts;
create policy "exam_attempts_update_own" on public.exam_attempts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "exam_attempts_delete_own" on public.exam_attempts;
create policy "exam_attempts_delete_own" on public.exam_attempts
  for delete using (auth.uid() = user_id);
