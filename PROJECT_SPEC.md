# DaoMing (داومينغ · 道明) — Architecture & Product Specification

## 1. Project Overview
**DaoMing (داومينغ · 道明)** is an Arabic-first (RTL) Chinese language learning web application fully aligned with the official global **New HSK 3.0 (`GF0025-2021`)** standard, starting thoroughly from **HSK 1** (500 official words, 300 official characters, 48 official grammar points) with a standalone global roadmap and uniform level architecture across HSK 1–9.

The product synthesizes the single strongest feature from each of the 17 reference Chinese-learning apps provided by the user.

---

## 2. Standardized Tech Stack & Architecture
- **Framework:** Next.js (Latest stable, App Router, TypeScript, Tailwind CSS, ESLint)
- **Database & Backend:** Supabase (PostgreSQL, Auth, Storage, Row Level Security (RLS) enabled on all tables with proper policies, `@supabase/supabase-js` + `@supabase/ssr`, generated TypeScript types from schema)
- **Version Control:** GitHub (`yassoyasso2311-spec/sinopath-hsk`) — conventional commits (`feat:`, `fix:`, `chore:`, `docs:`)
- **Hosting & CI/CD:** Vercel — linked directly to the GitHub repository with automated deployments and synced environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus any server-side keys) for Production and Preview environments.
- **Directory Structure:** `src/app`, `src/components`, `src/lib/supabase`, `src/types`
- **Security:** Secrets stored exclusively in `.env.local` (gitignored) and Vercel Environment Variables — never hardcoded or committed.

---

## 3. 17-App Feature Synthesis (Extracted from Reference Screenshots)

| # | Reference App | Signature Feature Integrated into DaoMing (道明) |
|---|---|---|
| 1 | **Lexilize Flashcards** | SRS flashcards with Arabic/Chinese meanings, custom decks, swipe/quiz review modes |
| 2 | **Talk Chineasy** | Spoken conversational dialogues & listening/shadowing practice |
| 3 | **LuvLingua** | Structured vocabulary & grammar phrasebook with quick mini-games |
| 4 | **trainchinese** | HSK-organized word lists, measure words (classifiers such as `个`, `本`, `只`), character breakdowns, and example sentences |
| 5 | **Chinesimple HSK 1** | Dedicated New HSK 3.0 progression starting deeply at HSK 1, mastery progress tracking, and HSK mock exam simulator (listening + reading) |
| 6 | **Writer** | Timed / falling-character handwriting stroke-order arcade game |
| 7 | **Chineasy** | Visual pictographic mnemonics for radicals & compound characters (`火`, `水`, `山`, `木`, `口`, `人`, etc.) |
| 8 | **Taleek** | Arabic-first structured units, simplified Arabic grammar explanations, short dialogues, and unit tests |
| 9 | **HelloChinese** | Gamified lesson path (XP, streaks, daily goals, interactive tone/listening/speaking/sentence drills) |
| 10 | **Chinesia** | Friendly bite-sized guided character & vocabulary checkpoints |
| 11 | **zzHanzi** | Radical & component decomposition tree and character mastery grid |
| 12 | **Pleco** | Instant built-in smart dictionary (search by Hanzi, Pinyin, Arabic, or English; tone-colored Hanzi; tap any character anywhere in the app for an instant popup card with Pinyin, Arabic meaning, radicals, and audio) |
| 13 | **Skritter** | Interactive stroke-by-stroke handwriting canvas with real-time stroke validation, tone practice, and writing SRS |
| 14 | **ChineseSkill** | Gamified skill tree, tone differentiation drills, Pinyin-to-Hanzi matching, and tile-based sentence builder |
| 15 | **Immersive Chinese** | Comprehensible-input (`i+1`) graded sentences using only learned words, slow/normal audio, and toggleable Pinyin & Arabic translation |
| 16 | **Pinyin lite** | Complete interactive Initials × Finals × 4 tones + neutral tone audio chart, tone-pair drills, and Arabic pronunciation tips (`zh/ch/sh`, `j/q/x`, `ü`) |
| 17 | **ترتيب الحركات الصينية (Chinese Stroke Order)** | Animated stroke-order guide, golden stroke-order rules explained in Arabic, and guided tracing |

---

## 4. End-to-End 5-Phase Execution Plan

### Phase 1: Project Initialization & Local Setup
- Initialize clean Next.js App Router project with TypeScript, Tailwind CSS, and ESLint.
- Install and configure `@supabase/supabase-js` and `@supabase/ssr` for Server Components, Client Components, and Middleware session handling.
- Set up folder architecture (`src/app`, `src/components`, `src/lib/supabase`, `src/types`) with Arabic RTL support (`dir="rtl"`, `lang="ar"`).

### Phase 2: Supabase Database & Backend
- Design and apply SQL migrations for users/profiles, HSK 3.0 levels & units, lessons, vocabulary, characters/radicals/stroke-order data, SRS review state, XP/streak progress, mock exams, and dialogues.
- Enable **Row Level Security (RLS)** on every table with appropriate read/write policies.
- Generate and sync TypeScript types directly from the Supabase schema.
- Store keys securely in `.env.local` (never committed).

### Phase 3: GitHub Repository & CI/CD
- Repository: `https://github.com/yassoyasso2311-spec/sinopath-hsk`
- Configure `.gitignore` properly and use conventional commits (`feat:`, `fix:`, `chore:`, `docs:`).

### Phase 4: Vercel Deployment & Environment Sync
- Link `yassoyasso2311-spec/sinopath-hsk` to a new Vercel project.
- Sync `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and any required server keys for Production and Preview environments.
- Deploy, monitor build logs, and fix any TypeScript/build issues until green.

### Phase 5: Live QA & Handover
- Open the live Vercel URL in the browser and verify user flows end-to-end:
  - Database read/write operations & Auth/session behavior
  - Responsive layout (desktop & mobile)
  - Zero console, network, or hydration errors
  - Capture screenshots to verify UI & functionality.
- Handover report includes: Live Vercel URL, GitHub Repo URL, Supabase Project status & schema summary, and QA confirmation.
