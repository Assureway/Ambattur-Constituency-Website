-- The banner figures (complaints registered / resolved, events). One row, read by the website and the admin Overview.
-- Safe to run more than once.
create table if not exists site_figures (
  id int primary key default 1 check (id = 1),
  registered int not null default 0,
  resolved int not null default 0,
  events int not null default 0,
  updated_at timestamptz not null default now()
);
insert into site_figures (id, registered, resolved, events) values (1, 121, 112, 34) on conflict (id) do nothing;
alter table site_figures enable row level security;
revoke all on site_figures from anon, authenticated;
grant select on site_figures to anon, authenticated;
grant insert, update on site_figures to authenticated;
grant select, insert, update, delete on site_figures to service_role;
drop policy if exists "anyone reads figures" on site_figures;
drop policy if exists "admin adds figures" on site_figures;
drop policy if exists "admin changes figures" on site_figures;
create policy "anyone reads figures"  on site_figures for select to anon, authenticated using (true);
create policy "admin adds figures"    on site_figures for insert to authenticated with check (public.is_admin());
create policy "admin changes figures" on site_figures for update to authenticated using (public.is_admin()) with check (public.is_admin());
