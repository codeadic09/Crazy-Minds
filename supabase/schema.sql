-- Crazy Minds database schema for Supabase
-- Run this in your Supabase project's SQL Editor.

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 80),
  idea text not null check (char_length(trim(idea)) > 0 and char_length(idea) <= 2000),
  interest_status text not null default 'Idea only' check (interest_status in ('Interested', 'Idea only')),
  created_at timestamptz not null default now()
);

create index if not exists ideas_created_at_idx on public.ideas (created_at desc);

-- Enable Row Level Security (no login required, public circle-of-friends board)
alter table public.ideas enable row level security;

-- Allow anyone with the anon key to read ideas
drop policy if exists "Allow public read access" on public.ideas;
create policy "Allow public read access"
  on public.ideas
  for select
  to anon, authenticated
  using (true);

-- Allow anyone with the anon key to post a new idea
drop policy if exists "Allow public insert access" on public.ideas;
create policy "Allow public insert access"
  on public.ideas
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) > 0
    and char_length(trim(idea)) > 0
    and interest_status in ('Interested', 'Idea only')
  );

-- Allow updating interest_status after posting
drop policy if exists "Allow public interest status update" on public.ideas;
create policy "Allow public interest status update"
  on public.ideas
  for update
  to anon, authenticated
  using (true)
  with check (interest_status in ('Interested', 'Idea only'));

-- Enable Realtime so new ideas and interest updates appear live for everyone
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'ideas'
  ) then
    alter publication supabase_realtime add table public.ideas;
  end if;
end
$$;
