-- =============================================================================
-- Vaani AI — Supabase PostgreSQL Schema
-- Mirrors frontend types & supports RLS (Row Level Security) per authenticated user.
-- Run this SQL inside the Supabase SQL Editor when connecting a live database.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner',
  daily_goal_minutes integer not null default 10 check (daily_goal_minutes between 5 and 120),
  streak_days integer not null default 0,
  last_practice_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Practice Sessions (Fluent English, Public Speaking, Daily Challenge)
create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('fluent-english', 'public-speaking', 'daily-challenge')),
  title text not null,
  transcript text,
  corrected_text text,
  duration_seconds integer not null default 0,
  overall_score numeric(3,1) check (overall_score is null or (overall_score >= 0 and overall_score <= 10)),
  summary text,
  evaluation_payload jsonb default '{}'::jsonb,
  audio_metrics jsonb default null,
  response_source text not null default 'sarvam' check (response_source in ('sarvam', 'demo')),
  created_at timestamptz not null default now()
);

create index if not exists idx_practice_sessions_user_created
  on public.practice_sessions (user_id, created_at desc);

-- 3. Daily 5-Minute Challenge Completions
create table if not exists public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day_number integer not null,
  topic_id text not null,
  title text not null,
  best_score numeric(3,1) not null check (best_score >= 0 and best_score <= 10),
  duration_seconds integer not null default 300,
  response_source text not null default 'sarvam' check (response_source in ('sarvam', 'demo')),
  completed_at timestamptz not null default now(),
  unique (user_id, topic_id)
);

-- 4. Recurring Mistakes Tracker (powers "Things you should improve next")
create table if not exists public.recurring_mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pattern text not null,
  category text not null,
  example_before text not null,
  example_after text not null,
  occurrence_count integer not null default 1,
  recommended_mode text not null check (recommended_mode in ('fluent-english', 'public-speaking', 'daily-challenge')),
  last_seen_at timestamptz not null default now(),
  unique (user_id, pattern)
);

create index if not exists idx_mistakes_user_count
  on public.recurring_mistakes (user_id, occurrence_count desc);

-- 5. Vocabulary Learned
create table if not exists public.vocabulary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  word text not null,
  meaning text not null,
  example text not null,
  added_at timestamptz not null default now(),
  unique (user_id, word)
);

-- Row Level Security Policies
alter table public.profiles enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.recurring_mistakes enable row level security;
alter table public.vocabulary_items enable row level security;

create policy "Users manage own profile"
  on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own sessions"
  on public.practice_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own challenges"
  on public.daily_challenges for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own mistakes"
  on public.recurring_mistakes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own vocabulary"
  on public.vocabulary_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
