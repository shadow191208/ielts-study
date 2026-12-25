-- ============================================================================
-- IELTS Daily 60 — Complete Schema, Row Level Security, Storage & Realtime
-- Designed around GEMINI.md & PLANS.md (Web Windows + Android Companion .APK)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Nguyễn Bảo Nam',
  current_cefr text not null default 'A1' check (current_cefr in ('A1','A2','B1','B2')),
  target_band numeric(2,1) not null default 6.0,
  current_stage int not null default 1 check (current_stage between 1 and 5),
  current_lesson_order int not null default 1 check (current_lesson_order between 1 and 290),
  timezone text not null default 'Asia/Ho_Chi_Minh',
  started_at date not null default '2026-12-28',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. SKILL SCORES (entry test 25/12/2026 + weekly estimates + stage gates)
create table if not exists public.skill_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null default current_date,
  source text not null default 'entry_test' check (source in ('entry_test','weekly_estimate','stage_gate','mock_test')),
  overall numeric(2,1) not null,
  listening numeric(2,1) not null,
  reading numeric(2,1) not null,
  writing numeric(2,1) not null,
  speaking numeric(2,1) not null,
  subscores jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. STAGES (5 TIW stages: Freshman -> Senior = 290 lessons)
create table if not exists public.stages (
  id int primary key check (id between 1 and 5),
  slug text unique not null,
  name text not null,
  band_range text not null,
  total_lessons int not null,
  cefr_range text not null,
  instruction_lang_ratio text not null,
  stage_gate_criteria jsonb not null default '{}'::jsonb
);

-- 4. LESSONS (290 sequential lessons, never hard-bound to calendar dates)
create table if not exists public.lessons (
  id text primary key,
  stage_id int not null references public.stages(id) on delete cascade,
  order_no int unique not null check (order_no between 1 and 290),
  skill text not null check (skill in ('speaking','writing','listening','reading')),
  title text not null,
  subtitle text,
  objectives jsonb not null default '[]'::jsonb,
  cefr text not null check (cefr in ('A1','A2','B1','B2')),
  weekday_slot int not null check (weekday_slot between 1 and 6),
  estimated_minutes int not null default 60 check (estimated_minutes <= 60),
  instruction_lang text not null default '100% tiếng Việt',
  content_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. LESSON VIDEOS (strictly 1 video 8:00-12:00 per lesson, approved_at required)
create table if not exists public.lesson_videos (
  lesson_id text primary key references public.lessons(id) on delete cascade,
  source_type text not null check (source_type in ('youtube','inhouse')),
  url text not null,
  youtube_id text,
  channel text not null,
  tier int not null default 2 check (tier between 1 and 4),
  duration_sec int not null check (duration_sec between 480 and 720),
  cefr text not null check (cefr in ('A1','A2','B1','B2')),
  captions_lang text[] not null default array['vi','en'],
  checkpoints jsonb not null default '[]'::jsonb,
  segments jsonb not null default '[]'::jsonb,
  approved_at timestamptz not null default now()
);

-- 6. EXERCISES
create table if not exists public.exercises (
  id text primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  step_no int not null check (step_no between 1 and 7),
  exercise_type text not null,
  prompt_vi text not null,
  payload jsonb not null default '{}'::jsonb,
  estimated_minutes int not null default 15
);

-- 7. APPROVED RESOURCES (whitelisted Tier 1-4 sources with live check status)
create table if not exists public.resources (
  id text primary key,
  lesson_id text references public.lessons(id) on delete cascade,
  title text not null,
  url text not null,
  publisher text not null,
  tier int not null check (tier between 1 and 4),
  skill text not null check (skill in ('speaking','writing','listening','reading')),
  cefr text not null check (cefr in ('A1','A2','B1','B2')),
  stage_id int not null references public.stages(id),
  retrieved_at timestamptz not null default now(),
  http_status int not null default 200,
  license_note text not null
);

-- 8. LESSON PROGRESS (7-step session player state synced across Windows & Android)
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  order_no int not null,
  current_step int not null default 1 check (current_step between 1 and 7),
  video_watched_pct int not null default 0 check (video_watched_pct between 0 and 100),
  checkpoints_answered jsonb not null default '[]'::jsonb,
  guided_answers jsonb not null default '{}'::jsonb,
  output_payload jsonb not null default '{}'::jsonb,
  ai_feedback jsonb,
  rewrite_completed boolean not null default false,
  exit_confidence int check (exit_confidence between 1 and 5),
  elapsed_sec int not null default 0,
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- 9. SMART CORNELL LESSON NOTES (timestamped video markers + 1-3-7-14-30d review)
create table if not exists public.lesson_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  order_no int not null default 1,
  stage_id int not null default 1,
  skill text not null check (skill in ('speaking','writing','listening','reading')),
  title text not null,
  cue_questions jsonb not null default '[]'::jsonb,
  key_points jsonb not null default '[]'::jsonb,
  personal_examples text not null default '',
  my_errors jsonb not null default '[]'::jsonb,
  one_sentence_summary text not null default '',
  video_timestamps jsonb not null default '[]'::jsonb,
  audio_clip_path text,
  handwritten_image_path text,
  tags text[] not null default '{}',
  review_stage int not null default 0 check (review_stage between 0 and 6),
  next_review_date date,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- 10. DAILY CHECK-INS (Asia/Ho_Chi_Minh with 03:00 day boundary)
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  local_date date not null,
  status text not null check (status in ('done','partial','makeup','missed','rest')),
  minutes int not null default 0,
  lesson_id text references public.lessons(id),
  source_device text not null default 'windows_web' check (source_device in ('windows_web','android_apk')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, local_date)
);

-- 11. STREAKS
create table if not exists public.streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  freezes_left int not null default 1,
  last_freeze_grant_date date,
  last_done_date date,
  declared_rest_dates date[] not null default '{}',
  gentle_return_remaining int not null default 0,
  updated_at timestamptz not null default now()
);

-- 12. SRS FLASHCARDS (Production-first speaking mode + deep link to video/note)
create table if not exists public.srs_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  lesson_order_no int not null default 1,
  card_type text not null check (card_type in ('vocab','pronunciation','grammar','cue','speaking')),
  front_vi text not null,
  back_en text not null,
  ipa text not null default '',
  example_en text not null default '',
  video_timestamp_sec int not null default 0,
  interval_days numeric(6,2) not null default 0,
  ease_factor numeric(4,2) not null default 2.50,
  reps int not null default 0,
  forget_count int not null default 0,
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 13. ERROR LOGBOOK
create table if not exists public.error_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  skill text not null check (skill in ('speaking','writing','listening','reading')),
  category text not null check (category in ('vocab','grammar','pronunciation','linking','paraphrase_trap','spelling','time')),
  wrong_fragment text not null,
  corrected_fragment text not null,
  explanation_vi text not null,
  occurrences int not null default 1,
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. ATTEMPTS
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  skill text not null check (skill in ('speaking','writing','listening','reading')),
  submission jsonb not null default '{}'::jsonb,
  ai_evaluation jsonb,
  band_estimate numeric(2,1),
  created_at timestamptz not null default now()
);

-- 15. REMINDER SETTINGS & IDEMPOTENT NOTIFICATIONS LOG
create table if not exists public.reminder_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  study_time text not null default '20:00',
  second_nudge_time text not null default '21:30',
  missed_morning_time text not null default '07:30',
  timezone text not null default 'Asia/Ho_Chi_Minh',
  android_alarm boolean not null default true,
  web_push boolean not null default true,
  email_enabled boolean not null default true,
  quiet_start text not null default '22:30',
  quiet_end text not null default '07:00',
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  local_date date not null,
  notif_type text not null,
  channel text not null check (channel in ('android_local','fcm_push','web_push','email')),
  dedup_key text unique not null,
  payload jsonb not null default '{}'::jsonb,
  sent_at timestamptz not null default now()
);

-- 16. LIVE MIC EVENTS (Wireless Android Mic -> Windows Web Lesson Player)
create table if not exists public.live_mic_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  sentence_index int not null default 0,
  target_sentence text not null,
  spoken_transcript text not null,
  pronunciation_score int not null check (pronunciation_score between 0 and 100),
  word_feedback jsonb not null default '[]'::jsonb,
  audio_storage_path text,
  created_at timestamptz not null default now()
);

-- INDEXES FOR PERFORMANCE
create index if not exists idx_skill_scores_user on public.skill_scores(user_id, recorded_at desc);
create index if not exists idx_lesson_progress_user on public.lesson_progress(user_id, order_no);
create index if not exists idx_lesson_notes_user_review on public.lesson_notes(user_id, next_review_date);
create index if not exists idx_checkins_user_date on public.checkins(user_id, local_date desc);
create index if not exists idx_srs_cards_user_due on public.srs_cards(user_id, due_at);
create index if not exists idx_error_log_user on public.error_log(user_id, occurrences desc);
create index if not exists idx_attempts_user on public.attempts(user_id, created_at desc);
create index if not exists idx_notifications_user_date on public.notifications_log(user_id, local_date);
create index if not exists idx_live_mic_user_lesson on public.live_mic_events(user_id, lesson_id, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (MANDATORY ON ALL TABLES)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.skill_scores enable row level security;
alter table public.stages enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_videos enable row level security;
alter table public.exercises enable row level security;
alter table public.resources enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.lesson_notes enable row level security;
alter table public.checkins enable row level security;
alter table public.streaks enable row level security;
alter table public.srs_cards enable row level security;
alter table public.error_log enable row level security;
alter table public.attempts enable row level security;
alter table public.reminder_settings enable row level security;
alter table public.notifications_log enable row level security;
alter table public.live_mic_events enable row level security;

-- Curriculum read-only policies
drop policy if exists "Curriculum stages readable by all" on public.stages;
create policy "Curriculum stages readable by all" on public.stages for select using (true);

drop policy if exists "Curriculum lessons readable by all" on public.lessons;
create policy "Curriculum lessons readable by all" on public.lessons for select using (true);

drop policy if exists "Curriculum videos readable by all" on public.lesson_videos;
create policy "Curriculum videos readable by all" on public.lesson_videos for select using (true);

drop policy if exists "Curriculum exercises readable by all" on public.exercises;
create policy "Curriculum exercises readable by all" on public.exercises for select using (true);

drop policy if exists "Curriculum resources readable by all" on public.resources;
create policy "Curriculum resources readable by all" on public.resources for select using (true);

-- User-owned data policies (using (select auth.uid()) for Postgres RLS performance)
drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile" on public.profiles
  for all to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "Users manage own skill_scores" on public.skill_scores;
create policy "Users manage own skill_scores" on public.skill_scores
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own lesson_progress" on public.lesson_progress;
create policy "Users manage own lesson_progress" on public.lesson_progress
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own lesson_notes" on public.lesson_notes;
create policy "Users manage own lesson_notes" on public.lesson_notes
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own checkins" on public.checkins;
create policy "Users manage own checkins" on public.checkins
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own streaks" on public.streaks;
create policy "Users manage own streaks" on public.streaks
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own srs_cards" on public.srs_cards;
create policy "Users manage own srs_cards" on public.srs_cards
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own error_log" on public.error_log;
create policy "Users manage own error_log" on public.error_log
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own attempts" on public.attempts;
create policy "Users manage own attempts" on public.attempts
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own reminder_settings" on public.reminder_settings;
create policy "Users manage own reminder_settings" on public.reminder_settings
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own notifications_log" on public.notifications_log;
create policy "Users manage own notifications_log" on public.notifications_log
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own live_mic_events" on public.live_mic_events;
create policy "Users manage own live_mic_events" on public.live_mic_events
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ============================================================================
-- PRIVATE STORAGE BUCKETS FOR SPEAKING RECORDINGS & HANDWRITTEN NOTE PHOTOS
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('speaking-recordings', 'speaking-recordings', false),
  ('handwritten-notes', 'handwritten-notes', false)
on conflict (id) do nothing;

drop policy if exists "Users access own speaking recordings" on storage.objects;
create policy "Users access own speaking recordings" on storage.objects
  for all to authenticated
  using (bucket_id = 'speaking-recordings' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'speaking-recordings' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users access own handwritten notes" on storage.objects;
create policy "Users access own handwritten notes" on storage.objects
  for all to authenticated
  using (bucket_id = 'handwritten-notes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'handwritten-notes' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ============================================================================
-- SUPABASE REALTIME FOR CROSS-DEVICE SYNC (WINDOWS WEB <-> ANDROID .APK)
-- ============================================================================
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.lesson_notes;
    exception when duplicate_object then null; end;
    begin
      alter publication supabase_realtime add table public.lesson_progress;
    exception when duplicate_object then null; end;
    begin
      alter publication supabase_realtime add table public.checkins;
    exception when duplicate_object then null; end;
    begin
      alter publication supabase_realtime add table public.streaks;
    exception when duplicate_object then null; end;
    begin
      alter publication supabase_realtime add table public.live_mic_events;
    exception when duplicate_object then null; end;
  end if;
end $$;
