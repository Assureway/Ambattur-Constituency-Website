-- Checks on names and phone numbers, and changing a phone number from the admin. Run once, after complaints.sql and admin.sql. Safe to run more than once.
-- Names: the same rule as cleanName in src/lib/fields.js, written here as what may not be in one
alter table complaints drop constraint if exists complaints_name_letters;
alter table complaints add constraint complaints_name_letters check (name !~ '[0-9!@#$%^&*()_+=\[\]{}|\\:;"<>?/~`,]');
alter table complaints drop constraint if exists complaints_phone_digits;
alter table complaints add constraint complaints_phone_digits check (phone = '' or phone ~ '^[6-9][0-9]{9}$');
-- An admin may change the phone number of a complaint, and nothing else in it
grant update (phone) on complaints to authenticated;
drop policy if exists "admin changes phone" on complaints;
create policy "admin changes phone" on complaints for update to authenticated using (public.is_admin()) with check (public.is_admin());
