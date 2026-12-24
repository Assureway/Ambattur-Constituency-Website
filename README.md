# Ambattur Constituency website (React)

Same design as the static prototype (`styles.css` is copied unchanged; additions are in `src/extra.css`).

    npm install
    npm run dev       # http://127.0.0.1:5173
    npm run build     # output in dist/

## Pages
Home, All announcements, announcement page, All videos, video page, seven initiative pages, Contact (with map), Privacy, Terms.

## Content
- Without Supabase, content comes from `src/data/content.js`.
- With Supabase: run `supabase/schema.sql`, copy `.env.example` to `.env`, fill in the URL and anon key. The site then reads published rows only (read-only public access); if the database is empty or unreachable it falls back to the local content.
- Photos and videos: upload to a public Storage bucket and paste the URL into `image_url`, `photos` or `url`.

## Deploy (Render, static site)
`render.yaml` is included (build `npm install && npm run build`, publish `dist`, all paths rewritten to `/index.html`). Add the two `VITE_SUPABASE_*` variables in the Render dashboard.

## Still to do before launch
Real office address, phone, email and map position; initiative aim and progress text; video links; photo credits for CC BY / CC BY-SA images; Tamil text review; app download link.
