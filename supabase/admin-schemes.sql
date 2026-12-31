-- Government schemes for the "Find my schemes" pages. Run once in the Supabase SQL editor, after admin.sql.
create table schemes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sort int default 0,
  kind text not null default 'money' check (kind in ('money','travel','home','health','study','work','papers')),
  who text check (who in ('woman','man')),          -- empty: for anyone
  ages text[],                                      -- child, young, adult, senior. Empty: any age
  any_situations text[],                            -- shown if the person is in at least one. Empty: no condition
  all_people boolean not null default false,        -- true: listed for everyone, not matched to answers
  url text,
  name_en text not null, name_ta text not null,
  gives_en text, gives_ta text,                     -- what the person receives
  text_en text, text_ta text,
  papers_en text[] default '{}', papers_ta text[] default '{}',   -- same order in both languages
  published boolean not null default false,
  created_at timestamptz default now()
);
alter table schemes enable row level security;
create policy "public reads published" on schemes for select using (published);
create policy "admin reads all" on schemes for select to authenticated using (public.is_admin());
create policy "admin adds"    on schemes for insert to authenticated with check (public.is_admin());
create policy "admin changes" on schemes for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes" on schemes for delete to authenticated using (public.is_admin());
grant select on schemes to anon, authenticated;
grant insert, update, delete on schemes to authenticated;
grant select, insert, update, delete on schemes to service_role;
