-- TaskFlow Database Schema & Row Level Security (RLS)
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. Tasks table scoped to authenticated Supabase users
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0 and char_length(title) <= 120),
  description text not null default '' check (char_length(description) <= 500),
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  due_date text not null default '',
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz null
);

-- 2. Index for fast per-user task queries & RLS evaluation
create index if not exists tasks_user_id_created_at_idx
  on public.tasks (user_id, created_at desc);

-- 3. Enable Row Level Security (RLS)
alter table public.tasks enable row level security;

-- 4. Least-privilege table grants (no anon or public access)
grant usage on schema public to authenticated;
revoke all on public.tasks from public, anon;
grant select, insert, update, delete on public.tasks to authenticated;

-- 5. Strict per-user RLS policies (using wrapped auth.uid() for query plan caching)
drop policy if exists "Users can view their own tasks" on public.tasks;
create policy "Users can view their own tasks"
  on public.tasks
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own tasks" on public.tasks;
create policy "Users can insert their own tasks"
  on public.tasks
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks"
  on public.tasks
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks"
  on public.tasks
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
