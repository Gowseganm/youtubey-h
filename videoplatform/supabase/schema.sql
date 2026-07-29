-- ===================================================================
-- VIEWPORT — full schema. Run this once in the Supabase SQL editor.
-- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS guards.
-- ===================================================================

create extension if not exists "uuid-ossp";

-- ---------- PROFILES / CHANNELS ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null,
  display_name text not null,
  avatar_url text,
  banner_url text,
  bio text default '',
  is_admin boolean default false,
  subscriber_count int default 0,
  created_at timestamptz default now()
);

-- ---------- VIDEOS ----------
create table if not exists public.videos (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text default '',
  video_url text not null,
  thumbnail_url text,
  duration_seconds int default 0,
  is_short boolean default false,
  is_public boolean default true,
  status text default 'ready' check (status in ('processing', 'ready', 'failed')),
  view_count bigint default 0,
  like_count int default 0,
  dislike_count int default 0,
  tags text[] default '{}',
  category text default 'general',
  created_at timestamptz default now()
);

create index if not exists idx_videos_owner on public.videos(owner_id);
create index if not exists idx_videos_created on public.videos(created_at desc);
create index if not exists idx_videos_views on public.videos(view_count desc);
create index if not exists idx_videos_shorts on public.videos(is_short);

-- ---------- REACTIONS (like/dislike) ----------
create table if not exists public.video_reactions (
  video_id uuid references public.videos(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  reaction text check (reaction in ('like', 'dislike')),
  created_at timestamptz default now(),
  primary key (video_id, user_id)
);

-- ---------- SAVES / PLAYLISTS ----------
create table if not exists public.playlists (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  is_watch_later boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.playlist_items (
  playlist_id uuid references public.playlists(id) on delete cascade,
  video_id uuid references public.videos(id) on delete cascade,
  added_at timestamptz default now(),
  primary key (playlist_id, video_id)
);

-- ---------- SUBSCRIPTIONS ----------
create table if not exists public.subscriptions (
  subscriber_id uuid references public.profiles(id) on delete cascade,
  channel_id uuid references public.profiles(id) on delete cascade,
  notify boolean default true,
  created_at timestamptz default now(),
  primary key (subscriber_id, channel_id),
  check (subscriber_id <> channel_id)
);

-- ---------- WATCH HISTORY ----------
create table if not exists public.watch_history (
  user_id uuid references public.profiles(id) on delete cascade,
  video_id uuid references public.videos(id) on delete cascade,
  watched_seconds int default 0,
  watched_at timestamptz default now(),
  primary key (user_id, video_id)
);

-- ---------- COMMENTS ----------
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  video_id uuid references public.videos(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null,
  original_language text default 'en',
  is_flagged boolean default false,
  toxicity_score numeric default 0,
  like_count int default 0,
  created_at timestamptz default now()
);

create index if not exists idx_comments_video on public.comments(video_id);
create index if not exists idx_comments_parent on public.comments(parent_id);

-- ---------- NOTIFICATIONS ----------
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  recipient_id uuid references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  type text check (type in ('upload', 'comment', 'reply', 'like', 'subscribe', 'live')),
  video_id uuid references public.videos(id) on delete cascade,
  is_read boolean default false,
  created_at timestamptz default now()
);

create index if not exists idx_notifications_recipient on public.notifications(recipient_id, is_read);

-- ---------- LIVE STREAMS ----------
create table if not exists public.live_streams (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  description text default '',
  status text default 'scheduled' check (status in ('scheduled', 'live', 'ended')),
  playback_url text,
  thumbnail_url text,
  viewer_count int default 0,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.live_chat_messages (
  id uuid primary key default uuid_generate_v4(),
  stream_id uuid references public.live_streams(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

-- ===================================================================
-- ROW LEVEL SECURITY
-- ===================================================================
alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.video_reactions enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_items enable row level security;
alter table public.subscriptions enable row level security;
alter table public.watch_history enable row level security;
alter table public.comments enable row level security;
alter table public.notifications enable row level security;
alter table public.live_streams enable row level security;
alter table public.live_chat_messages enable row level security;

drop policy if exists "profiles_read_all" on public.profiles;
create policy "profiles_read_all" on public.profiles for select using (true);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "videos_read_public" on public.videos;
create policy "videos_read_public" on public.videos for select using (is_public = true or owner_id = auth.uid());
drop policy if exists "videos_insert_own" on public.videos;
create policy "videos_insert_own" on public.videos for insert with check (owner_id = auth.uid());
drop policy if exists "videos_update_own" on public.videos;
create policy "videos_update_own" on public.videos for update using (owner_id = auth.uid());
drop policy if exists "videos_delete_own" on public.videos;
create policy "videos_delete_own" on public.videos for delete using (owner_id = auth.uid());

drop policy if exists "reactions_read_all" on public.video_reactions;
create policy "reactions_read_all" on public.video_reactions for select using (true);
drop policy if exists "reactions_write_own" on public.video_reactions;
create policy "reactions_write_own" on public.video_reactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "playlists_owner_all" on public.playlists;
create policy "playlists_owner_all" on public.playlists for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "playlist_items_owner_all" on public.playlist_items;
create policy "playlist_items_owner_all" on public.playlist_items for all using (
  exists (select 1 from public.playlists p where p.id = playlist_id and p.owner_id = auth.uid())
);

drop policy if exists "subs_read_all" on public.subscriptions;
create policy "subs_read_all" on public.subscriptions for select using (true);
drop policy if exists "subs_write_own" on public.subscriptions;
create policy "subs_write_own" on public.subscriptions for all using (auth.uid() = subscriber_id) with check (auth.uid() = subscriber_id);

drop policy if exists "history_owner_all" on public.watch_history;
create policy "history_owner_all" on public.watch_history for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "comments_read_all" on public.comments;
create policy "comments_read_all" on public.comments for select using (true);
drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own" on public.comments for insert with check (auth.uid() = author_id);
drop policy if exists "comments_update_own" on public.comments;
create policy "comments_update_own" on public.comments for update using (auth.uid() = author_id);
drop policy if exists "comments_delete_own" on public.comments;
create policy "comments_delete_own" on public.comments for delete using (auth.uid() = author_id);

drop policy if exists "notifications_owner_read" on public.notifications;
create policy "notifications_owner_read" on public.notifications for select using (auth.uid() = recipient_id);
drop policy if exists "notifications_owner_update" on public.notifications;
create policy "notifications_owner_update" on public.notifications for update using (auth.uid() = recipient_id);

drop policy if exists "live_read_all" on public.live_streams;
create policy "live_read_all" on public.live_streams for select using (true);
drop policy if exists "live_owner_write" on public.live_streams;
create policy "live_owner_write" on public.live_streams for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "live_chat_read_all" on public.live_chat_messages;
create policy "live_chat_read_all" on public.live_chat_messages for select using (true);
drop policy if exists "live_chat_insert_own" on public.live_chat_messages;
create policy "live_chat_insert_own" on public.live_chat_messages for insert with check (auth.uid() = author_id);

-- ===================================================================
-- FUNCTIONS / TRIGGERS
-- ===================================================================

-- Auto-create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, handle, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'handle', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Keep subscriber_count in sync
create or replace function public.sync_subscriber_count()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    update public.profiles set subscriber_count = subscriber_count + 1 where id = new.channel_id;
  elsif (tg_op = 'DELETE') then
    update public.profiles set subscriber_count = greatest(subscriber_count - 1, 0) where id = old.channel_id;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists on_subscription_change on public.subscriptions;
create trigger on_subscription_change
  after insert or delete on public.subscriptions
  for each row execute procedure public.sync_subscriber_count();

-- Keep like/dislike counts in sync
create or replace function public.sync_reaction_counts()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    if new.reaction = 'like' then
      update public.videos set like_count = like_count + 1 where id = new.video_id;
    else
      update public.videos set dislike_count = dislike_count + 1 where id = new.video_id;
    end if;
  elsif (tg_op = 'DELETE') then
    if old.reaction = 'like' then
      update public.videos set like_count = greatest(like_count - 1, 0) where id = old.video_id;
    else
      update public.videos set dislike_count = greatest(dislike_count - 1, 0) where id = old.video_id;
    end if;
  elsif (tg_op = 'UPDATE') then
    if old.reaction = 'like' then
      update public.videos set like_count = greatest(like_count - 1, 0) where id = old.video_id;
    else
      update public.videos set dislike_count = greatest(dislike_count - 1, 0) where id = old.video_id;
    end if;
    if new.reaction = 'like' then
      update public.videos set like_count = like_count + 1 where id = new.video_id;
    else
      update public.videos set dislike_count = dislike_count + 1 where id = new.video_id;
    end if;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists on_reaction_change on public.video_reactions;
create trigger on_reaction_change
  after insert or update or delete on public.video_reactions
  for each row execute procedure public.sync_reaction_counts();

-- Atomic view counter, called from the client player on first play
create or replace function public.increment_view_count(target_video_id uuid)
returns void as $$
begin
  update public.videos set view_count = view_count + 1 where id = target_video_id;
end;
$$ language plpgsql security definer;

-- Notify a video's owner when someone comments, and notify a comment's
-- author when someone replies to them.
create or replace function public.notify_on_comment()
returns trigger as $$
declare
  video_owner uuid;
  parent_author uuid;
begin
  if new.parent_id is null then
    select owner_id into video_owner from public.videos where id = new.video_id;
    if video_owner is not null and video_owner <> new.author_id then
      insert into public.notifications (recipient_id, actor_id, type, video_id)
      values (video_owner, new.author_id, 'comment', new.video_id);
    end if;
  else
    select author_id into parent_author from public.comments where id = new.parent_id;
    if parent_author is not null and parent_author <> new.author_id then
      insert into public.notifications (recipient_id, actor_id, type, video_id)
      values (parent_author, new.author_id, 'reply', new.video_id);
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_comment_created on public.comments;
create trigger on_comment_created
  after insert on public.comments
  for each row execute procedure public.notify_on_comment();

-- Notify a channel owner when someone subscribes
create or replace function public.notify_on_subscribe()
returns trigger as $$
begin
  insert into public.notifications (recipient_id, actor_id, type)
  values (new.channel_id, new.subscriber_id, 'subscribe');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_subscribe_notify on public.subscriptions;
create trigger on_subscribe_notify
  after insert on public.subscriptions
  for each row execute procedure public.notify_on_subscribe();

-- Notify every subscriber when a channel publishes a new public video
create or replace function public.notify_subscribers_on_upload()
returns trigger as $$
begin
  if new.is_public then
    insert into public.notifications (recipient_id, actor_id, type, video_id)
    select subscriber_id, new.owner_id, 'upload', new.id
    from public.subscriptions
    where channel_id = new.owner_id and notify = true;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_video_upload_notify on public.videos;
create trigger on_video_upload_notify
  after insert on public.videos
  for each row execute procedure public.notify_subscribers_on_upload();

-- Realtime for live chat + notifications
alter publication supabase_realtime add table public.live_chat_messages;
alter publication supabase_realtime add table public.notifications;
