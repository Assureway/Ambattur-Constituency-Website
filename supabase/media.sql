-- Public bucket for the website's photos. Anyone can view them; only the build team can add or change them.
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
