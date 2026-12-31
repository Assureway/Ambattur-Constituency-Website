-- "Upcoming initiatives" (Digital Ambattur) on the home page. Run once in the Supabase SQL editor, after admin.sql.
create table upcoming_initiatives (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sort int default 0,
  photos text[] default '{}',
  focus text,                       -- part of a tall photo to keep in view, e.g. 50% 70%
  register text,                    -- optional page for "Register", e.g. /training-registration
  title_en text not null, title_ta text not null,
  value_en text, value_ta text,     -- the line shown under the title
  published boolean not null default false,
  created_at timestamptz default now()
);
alter table upcoming_initiatives enable row level security;
create policy "public reads published" on upcoming_initiatives for select using (published);
create policy "admin reads all" on upcoming_initiatives for select to authenticated using (public.is_admin());
create policy "admin adds"    on upcoming_initiatives for insert to authenticated with check (public.is_admin());
create policy "admin changes" on upcoming_initiatives for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes" on upcoming_initiatives for delete to authenticated using (public.is_admin());
grant select on upcoming_initiatives to anon, authenticated;
grant insert, update, delete on upcoming_initiatives to authenticated;
grant select, insert, update, delete on upcoming_initiatives to service_role;
