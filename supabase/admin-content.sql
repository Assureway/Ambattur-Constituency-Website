-- Lets the admin page keep a video's "small cover" setting (the website uses it for some YouTube thumbnails).
-- Run once in the Supabase SQL editor, after admin.sql.
alter table videos add column if not exists small_cover boolean not null default false;
