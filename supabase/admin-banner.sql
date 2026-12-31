-- Photos of the website's welcome banner (home page), managed in the admin under "Home photos". Safe to run more than once.
create table if not exists banner_photos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  label text not null default '',            -- a name only the admin sees
  kind text not null default 'person' check (kind in ('person','place')),   -- person: the MLA, leaders. place: the area
  image_url text not null,
  tall boolean not null default false,       -- an upright photo
  zoom boolean not null default false,       -- enlarged to hide a white border
  sort int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table banner_photos enable row level security;
revoke all on banner_photos from anon, authenticated;
grant select on banner_photos to anon, authenticated;
grant insert, update, delete on banner_photos to authenticated;
grant select, insert, update, delete on banner_photos to service_role;
drop policy if exists "public reads banner photos" on banner_photos;
drop policy if exists "admin reads banner photos"  on banner_photos;
drop policy if exists "admin adds banner photos"   on banner_photos;
drop policy if exists "admin changes banner photos" on banner_photos;
drop policy if exists "admin removes banner photos" on banner_photos;
create policy "public reads banner photos"  on banner_photos for select to anon, authenticated using (published);
create policy "admin reads banner photos"   on banner_photos for select to authenticated using (public.is_admin());
create policy "admin adds banner photos"    on banner_photos for insert to authenticated with check (public.is_admin());
create policy "admin changes banner photos" on banner_photos for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin removes banner photos" on banner_photos for delete to authenticated using (public.is_admin());
