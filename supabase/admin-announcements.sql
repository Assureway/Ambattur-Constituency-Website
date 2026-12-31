-- Announcements = Instagram posts + announcements added by hand. Run once in the Supabase SQL editor. Safe to run more than once.

-- 1. Changes the admin makes to a particular Instagram post. They live in their own table because the sync
--    rewrites title and body of instagram_posts every 30 minutes, which would undo an edit made there.
create table if not exists instagram_edits (
  post_id text primary key,                 -- instagram_posts.id
  title text,                               -- empty: use Instagram's
  body text,                                -- empty: use Instagram's
  image_url text,                           -- a replacement banner. Empty: use Instagram's photo
  hidden boolean not null default false,    -- true: not shown on the website
  updated_at timestamptz not null default now()
);
alter table instagram_edits enable row level security;
revoke all on instagram_edits from anon, authenticated;
grant select on instagram_edits to anon, authenticated;
grant insert, update, delete on instagram_edits to authenticated;
grant select, insert, update, delete on instagram_edits to service_role;
drop policy if exists "anyone reads edits"   on instagram_edits;
drop policy if exists "admin adds edits"     on instagram_edits;
drop policy if exists "admin changes edits"  on instagram_edits;
drop policy if exists "admin removes edits"  on instagram_edits;
create policy "anyone reads edits"  on instagram_edits for select to anon, authenticated using (true);
create policy "admin adds edits"    on instagram_edits for insert to authenticated with check (public.is_admin());
create policy "admin changes edits" on instagram_edits for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin removes edits" on instagram_edits for delete to authenticated using (public.is_admin());

-- 2. The website now shows published rows of "announcements" next to the Instagram posts.
--    The 10 rows already there are the old sample announcements: make them drafts so they do not appear.
update announcements set published = false;
