-- Official latest announcements, filled from Instagram by the sync-instagram function.
-- Run in the Supabase SQL editor after schema.sql. Replace the two values marked CHANGE first.
create table instagram_posts (
  id text primary key,
  title text not null default '',
  body text not null default '',
  image_url text,
  is_video boolean not null default false,
  permalink text not null,
  posted_at timestamptz not null
);
create index on instagram_posts (posted_at desc);
alter table instagram_posts enable row level security;
create policy "public reads posts" on instagram_posts for select using (true);
-- No write policies: only the function can add or remove posts.
grant select on instagram_posts to anon, authenticated;
grant select, insert, update, delete on instagram_posts to service_role;

insert into storage.buckets (id, name, public) values ('instagram', 'instagram', true);

-- Every 30 minutes
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret('https://YOUR-PROJECT.supabase.co', 'project_url');       -- CHANGE
select vault.create_secret('THE-SAME-CRON_SECRET-AS-THE-FUNCTION', 'cron_secret');    -- CHANGE
select cron.schedule('sync-instagram', '*/30 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/sync-instagram',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$$);
