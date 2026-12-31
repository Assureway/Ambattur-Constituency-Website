-- Extra details the admin can add to an item (label + value rows). Safe to run more than once.
alter table announcements add column if not exists extras jsonb not null default '[]'::jsonb;
alter table videos        add column if not exists extras jsonb not null default '[]'::jsonb;
alter table initiatives   add column if not exists extras jsonb not null default '[]'::jsonb;
alter table schemes       add column if not exists extras jsonb not null default '[]'::jsonb;
