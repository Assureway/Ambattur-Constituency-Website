-- Run in the Supabase SQL editor (Mumbai region project). Public can only READ published rows.
create table announcements (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  type text not null check (type in ('infra','util','health','education','community')),
  date date not null,
  image_url text,
  focus text default '50% 50%',
  title_en text not null, title_ta text not null,
  text_en text not null,  text_ta text not null,
  published boolean not null default false,
  created_at timestamptz default now()
);
create table videos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  type text not null check (type in ('speech','event')),
  date date,
  url text,
  image_url text,
  title_en text not null, title_ta text not null,
  text_en text, text_ta text,
  sort int default 0,
  published boolean not null default false,
  created_at timestamptz default now()
);
create table initiatives (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sort int default 0,
  image_url text,
  photos text[] default '{}',
  title_en text not null, title_ta text not null,
  aim_en text, aim_ta text,
  progress_en text, progress_ta text,
  published boolean not null default false,
  created_at timestamptz default now()
);
alter table announcements enable row level security;
alter table videos enable row level security;
alter table initiatives enable row level security;
create policy "public reads published" on announcements for select using (published);
create policy "public reads published" on videos for select using (published);
create policy "public reads published" on initiatives for select using (published);
-- New Supabase projects do not give access to tables by themselves
grant select on announcements, videos, initiatives to anon, authenticated;
grant select, insert, update, delete on announcements, videos, initiatives to service_role;
-- No insert/update/delete policies: only the build team (service role / dashboard) can change content in Phase 1.
-- Storage: create a public bucket "media" for photos and videos; upload through the dashboard.
