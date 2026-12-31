-- Adds complaints by letter to a database that already runs the version of complaints.sql from 29 December 2026.
-- Run once in the Supabase SQL editor. A new database needs only complaints.sql, which already includes this.
begin;
alter table complaints drop constraint complaints_kind_check, add constraint complaints_kind_check check (kind in ('written','voice','letter'));
alter table complaints add column letter_text text not null default '';
alter table complaint_files add column is_letter boolean not null default false;

create or replace function submit_complaint(details jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  d jsonb := details;
  -- The same list as in src/data/complaint.js
  codes constant jsonb := '{"road_maintenance":"RM","garbage_collection":"GC","street_light":"SL","rainwater":"RW","metro_water":"MW","road_safety":"RS","education":"ED","power_outage":"EB","health_sanitation":"HS","fire_safety":"FS","mosquito":"MN","other":"OT"}';
  wards constant int[] := '{79,80,81,82,83,84,85,86,87,88,89,90,93}';
  letters constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; -- without 0, O, 1 and I, which look alike
  c public.complaints;
  f jsonb; n int := 0; bytes bytea; code text; files jsonb := coalesce(d->'files', '[]');
begin
  c.request_key := (d->>'key')::uuid;
  if c.request_key is null then raise exception 'key missing'; end if;
  -- The same form sent again, for example after the connection was lost
  perform pg_advisory_xact_lock(hashtext(c.request_key::text));
  select * into c from public.complaints x where x.request_key = (d->>'key')::uuid;
  if found then
    return jsonb_build_object('id', c.ticket_id, 'paths',
      (select coalesce(jsonb_agg(x.path order by x.path), '[]') from public.complaint_files x where x.complaint_id = c.id));
  end if;

  c.id := gen_random_uuid(); c.request_key := (d->>'key')::uuid; c.created_at := now();
  c.kind := d->>'kind';
  c.name := trim(coalesce(d->>'name', '')); c.phone := trim(coalesce(d->>'phone', ''));
  c.address := trim(coalesce(d->>'address', '')); c.street := trim(coalesce(d->>'street', ''));
  c.ward := (d->>'ward')::int;
  c.lat := (d->>'lat')::float8; c.lng := (d->>'lng')::float8;
  c.grievance := coalesce(d->>'grievance', ''); c.category := trim(coalesce(d->>'category', ''));
  c.subject := trim(coalesce(d->>'subject', '')); c.description := trim(coalesce(d->>'description', ''));
  c.language := coalesce(d->>'language', '');
  c.letter_text := case when c.kind = 'letter' then trim(coalesce(d->>'letterText', '')) else '' end;

  if c.kind is null or c.kind not in ('written', 'voice', 'letter') then raise exception 'kind'; end if;
  if length(c.name) > 200 or length(c.address) > 500 or length(c.street) > 200 or length(c.category) > 200
    or length(c.subject) > 150 or length(c.description) > 6000 or length(c.language) > 5 or length(c.letter_text) > 12000 then raise exception 'too long'; end if;
  if c.phone <> '' and c.phone !~ '^[6-9][0-9]{9}$' then raise exception 'phone'; end if;
  if c.ward is not null and not c.ward = any(wards) then raise exception 'ward'; end if;
  if c.kind = 'written' then
    if '' in (c.name, c.phone, c.address, c.street, c.category, c.subject, c.description) or c.ward is null then raise exception 'incomplete'; end if;
    code := codes->>c.grievance;
    if code is null then raise exception 'grievance'; end if;
  elsif c.kind = 'letter' then
    if '' in (c.name, c.phone) or c.ward is null then raise exception 'incomplete'; end if;
    if c.grievance <> '' and codes->>c.grievance is null then raise exception 'grievance'; end if;
    code := 'LT'; c.category := ''; c.lat := null; c.lng := null;
  else
    code := 'VC'; c.grievance := ''; c.category := ''; c.subject := ''; c.lat := null; c.lng := null;
  end if;

  if jsonb_typeof(files) <> 'array' or jsonb_array_length(files) > 8 then raise exception 'files'; end if;
  for f in select * from jsonb_array_elements(files) loop
    if coalesce(f->>'type', '') !~ '^(image/(jpeg|png|webp|gif|heic|heif|avif|bmp)|audio/[a-z0-9.+-]+|video/mp4)$'
      or coalesce((f->>'size')::bigint, 0) not between 1 and 26214400 then raise exception 'files'; end if;
  end loop;
  if c.kind = 'voice' and not files @> '[{"voice":true}]' then raise exception 'no recording'; end if;
  if c.kind = 'letter' and not files @> '[{"letter":true}]' then raise exception 'no letter'; end if;

  -- Against misuse: ten complaints a day from one number, 300 an hour in all
  if c.phone <> '' and (select count(*) from public.complaints x where x.phone = c.phone and x.created_at > now() - interval '1 day') >= 10
    then raise exception 'limit'; end if;
  if (select count(*) from public.complaints x where x.created_at > now() - interval '1 hour') >= 300 then raise exception 'busy'; end if;

  -- The last part is random, so a ticket ID cannot be guessed from another one
  bytes := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  c.ticket_id := 'AMB-' || code || '-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-'
    || (select string_agg(substr(letters, get_byte(bytes, k) % 32 + 1, 1), '') from unnest('{0,1,2,3,4,5,10,11}'::int[]) k);
  insert into public.complaints select c.*;
  insert into public.complaint_updates (complaint_id, status) values (c.id, 'received');
  for f in select * from jsonb_array_elements(files) loop
    insert into public.complaint_files (path, complaint_id, is_voice, is_letter, name, type, size)
      values (c.id || '/' || n, c.id, coalesce((f->>'voice')::boolean, false), c.kind = 'letter' and coalesce((f->>'letter')::boolean, false), left(coalesce(f->>'name', ''), 200), f->>'type', (f->>'size')::bigint);
    n := n + 1;
  end loop;
  return jsonb_build_object('id', c.ticket_id, 'paths',
    (select coalesce(jsonb_agg(x.path order by x.path), '[]') from public.complaint_files x where x.complaint_id = c.id));
end $$;

create or replace function track_complaint(ticket text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.ticket_id, 'kind', c.kind, 'ward', c.ward, 'street', c.street,
    'grievance', c.grievance, 'category', c.category, 'subject', c.subject, 'description', c.description,
    'files', (select count(*) from public.complaint_files f where f.complaint_id = c.id and not f.is_voice and not f.is_letter),
    'pages', (select count(*) from public.complaint_files f where f.complaint_id = c.id and f.is_letter),
    'voice', exists (select 1 from public.complaint_files f where f.complaint_id = c.id and f.is_voice),
    'history', (select jsonb_agg(jsonb_build_object('status', u.status, 'at', u.at) order by u.at, u.id) from public.complaint_updates u where u.complaint_id = c.id))
  from public.complaints c where c.ticket_id = upper(trim(ticket))
$$;

commit;
