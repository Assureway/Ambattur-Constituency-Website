-- An exact age range for a scheme (for example 21 to 40). Safe to run more than once.
alter table schemes add column if not exists age_min int;
alter table schemes add column if not exists age_max int;
