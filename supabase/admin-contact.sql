-- The office details and important numbers on the Contact page and in the footer. One row, edited in the admin under "Contact details".
-- Safe to run more than once.
create table if not exists contact_info (
  id int primary key default 1 check (id = 1),
  address_en text not null default '', address_ta text not null default '',
  phone text not null default '',
  email text not null default '',
  hours_en text not null default '', hours_ta text not null default '',
  helplines jsonb not null default '[]'::jsonb,   -- [{ title_en, title_ta, urgent, items: [{ name_en, name_ta, note_en, note_ta, phone }] }]
  updated_at timestamptz not null default now()
);
alter table contact_info enable row level security;
revoke all on contact_info from anon, authenticated;
grant select on contact_info to anon, authenticated;
grant insert, update on contact_info to authenticated;
grant select, insert, update, delete on contact_info to service_role;
drop policy if exists "anyone reads contact"   on contact_info;
drop policy if exists "admin adds contact"     on contact_info;
drop policy if exists "admin changes contact"  on contact_info;
create policy "anyone reads contact"  on contact_info for select to anon, authenticated using (true);
create policy "admin adds contact"    on contact_info for insert to authenticated with check (public.is_admin());
create policy "admin changes contact" on contact_info for update to authenticated using (public.is_admin()) with check (public.is_admin());
