-- Admin page. Run once in the Supabase SQL editor, after schema.sql, complaints.sql and instagram.sql.
-- Only people listed in the table "admins" can read the complaints or change the website's content.
-- Visitors keep exactly the access they had before.
begin;

-- Who is an admin ------------------------------------------------------------------------------------------------
create table admins (
  user_id uuid primary key references auth.users on delete cascade,
  email text,
  created_at timestamptz not null default now()
);
alter table admins enable row level security;
revoke all on admins from anon, authenticated;
grant select on admins to authenticated;
grant select, insert, update, delete on admins to service_role;
create policy "an admin sees own row" on admins for select to authenticated using (user_id = auth.uid());

create function is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;
revoke execute on function is_admin() from public;
grant execute on function is_admin() to authenticated, service_role;

-- Website content: admins see drafts too and can add, change and delete -------------------------------------------
grant insert, update, delete on announcements, videos, initiatives to authenticated;
create policy "admin reads all" on announcements for select to authenticated using (public.is_admin());
create policy "admin reads all" on videos        for select to authenticated using (public.is_admin());
create policy "admin reads all" on initiatives   for select to authenticated using (public.is_admin());
create policy "admin adds"    on announcements for insert to authenticated with check (public.is_admin());
create policy "admin adds"    on videos        for insert to authenticated with check (public.is_admin());
create policy "admin adds"    on initiatives   for insert to authenticated with check (public.is_admin());
create policy "admin changes" on announcements for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin changes" on videos        for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin changes" on initiatives   for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes" on announcements for delete to authenticated using (public.is_admin());
create policy "admin deletes" on videos        for delete to authenticated using (public.is_admin());
create policy "admin deletes" on initiatives   for delete to authenticated using (public.is_admin());

-- Photos: admins can upload to the public "media" bucket
create policy "admin adds media"    on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "admin changes media" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "admin deletes media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- Complaints: admins read everything, and move a complaint on by adding a step ------------------------------------
alter table complaint_updates add column note text not null default '';   -- internal note, never shown on the tracking page
grant select on complaints, complaint_files to authenticated;
grant select, insert, delete on complaint_updates to authenticated;
create policy "admin reads complaints" on complaints       for select to authenticated using (public.is_admin());
create policy "admin reads files"      on complaint_files  for select to authenticated using (public.is_admin());
create policy "admin reads steps"      on complaint_updates for select to authenticated using (public.is_admin());
create policy "admin adds a step"      on complaint_updates for insert to authenticated with check (public.is_admin());
create policy "admin undoes a step"    on complaint_updates for delete to authenticated using (public.is_admin() and status <> 'received');
-- Photos, recordings and letters are private: the admin page opens them with a link that works for one hour
create policy "admin opens complaint files" on storage.objects for select to authenticated using (bucket_id = 'complaints' and public.is_admin());

-- Settings: the date the Instagram access token was made or renewed (the token itself stays in the function's secrets)
create table app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table app_settings enable row level security;
revoke all on app_settings from anon, authenticated;
grant select, insert, update on app_settings to authenticated;
grant select, insert, update, delete on app_settings to service_role;
create policy "admin reads settings"   on app_settings for select to authenticated using (public.is_admin());
create policy "admin adds settings"    on app_settings for insert to authenticated with check (public.is_admin());
create policy "admin changes settings" on app_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

commit;

-- After running this: create the admin's login under Authentication, Users (Add user, with email and password),
-- then make that person an admin by running the line below with their email:
--   insert into admins (user_id, email) select id, email from auth.users where email = 'admin@example.com';
