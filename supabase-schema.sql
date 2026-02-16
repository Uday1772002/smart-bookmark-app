-- Run this SQL in your Supabase dashboard (SQL Editor tab).
-- It sets up the bookmarks table and the security rules that keep each user's data private.

-- 1. Create the bookmarks table
create table if not exists public.bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  url text not null,
  title text not null,
  created_at timestamptz default now() not null
);

-- 2. Turn on Row Level Security (RLS)
-- This is what prevents User A from seeing User B's bookmarks.
alter table public.bookmarks enable row level security;

-- 3. Policy: users can only see their own bookmarks
create policy "Users can view their own bookmarks"
  on public.bookmarks for select
  using (auth.uid() = user_id);

-- 4. Policy: users can only insert bookmarks for themselves
create policy "Users can insert their own bookmarks"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

-- 5. Policy: users can only delete their own bookmarks
create policy "Users can delete their own bookmarks"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- 6. Enable Realtime on the bookmarks table
-- This lets us push live updates to the browser when bookmarks change.
alter publication supabase_realtime add table public.bookmarks;
