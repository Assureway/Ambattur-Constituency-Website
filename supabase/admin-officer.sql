-- Adds the officer's name to a complaint step. Run once in the Supabase SQL editor, after admin.sql.
-- Never shown on the public tracking page (track_complaint does not read it).
alter table complaint_updates add column if not exists officer text not null default '';
