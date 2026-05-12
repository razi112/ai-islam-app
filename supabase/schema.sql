-- AI Islam – Supabase Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── Profiles ────────────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, name)
  values (new.id, new.raw_user_meta_data->>'name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ─── Chat Sessions ────────────────────────────────────────────────────────────
create table if not exists chat_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null default 'New Chat',
  is_pinned boolean default false,
  message_count integer default 0,
  last_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table chat_sessions enable row level security;
create policy "Users can manage own sessions" on chat_sessions
  for all using (auth.uid() = user_id);

-- ─── Chat Messages ────────────────────────────────────────────────────────────
create table if not exists chat_messages (
  id uuid default uuid_generate_v4() primary key,
  session_id uuid references chat_sessions on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz default now()
);

alter table chat_messages enable row level security;
create policy "Users can manage own messages" on chat_messages
  for all using (auth.uid() = user_id);

-- ─── Quran Bookmarks ─────────────────────────────────────────────────────────
create table if not exists quran_bookmarks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  surah integer not null,
  ayah integer not null,
  note text,
  created_at timestamptz default now(),
  unique(user_id, surah, ayah)
);

alter table quran_bookmarks enable row level security;
create policy "Users can manage own bookmarks" on quran_bookmarks
  for all using (auth.uid() = user_id);
