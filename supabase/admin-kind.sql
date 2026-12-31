-- Let a scheme have a kind other than the seven built-in ones. Safe to run more than once.
alter table schemes drop constraint if exists schemes_kind_check;
-- Same for "who it is for": allow a typed group such as "children"
alter table schemes drop constraint if exists schemes_who_check;
