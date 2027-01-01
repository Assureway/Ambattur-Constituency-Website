# Ambattur Constituency website (React)

Same design as the static prototype (`styles.css` is copied unchanged; additions are in `src/extra.css`).

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # output in dist/

## Pages
Home, All announcements, announcement page, All videos, video page, five initiative pages, Contact (with map), Privacy, Terms.
Schemes, and a complaint page (written, voice, photo of a letter, tracking by ticket ID) that saves to Supabase: tables and rules in `supabase/complaints.sql`, sending in `src/lib/complaints.js`. The list of wards and the grievance codes are in both `src/data/complaint.js` and that SQL file: change both.

Letters are read on the visitor's device by Tesseract.js (`src/lib/letter.js`); its files are in `public/ocr`, copied from `tesseract.js` 7.0.0, `tesseract.js-core` 7.0.0 and `@tesseract.js-data` (4.0.0_best_int). When updating the package, copy them again.
Training registration still needs its form (`src/pages/Soon.jsx`).

## Content
- Without Supabase, videos and initiatives come from `src/data/content.js`. Announcements are only ever real @tndipr posts: without them the site shows a message, never samples.
- Banner figures (complaints registered, resolved, in progress, under review): the one row in the Supabase table `site_figures`; `stats` in `src/data/content.js` is the fallback. Only the percentage is calculated.
- With Supabase: run `supabase/schema.sql`, copy `.env.example` to `.env`, fill in the URL and anon key. The site then reads published rows only (read-only public access); if the database is empty or unreachable videos and initiatives fall back to the local content.
- Official latest announcements can fill themselves from Instagram: see `INSTAGRAM.md`.
- Public photos are in Cloudinary (cloud `lgymw1rk`), folders `ambattur/site`, `ambattur/banner` and `ambattur/instagram`; `src/lib/media.js` makes the links. In the data files `/assets/name.jpg` means the photo `ambattur/site/name`. Complaint files and letters stay in the private Supabase bucket `complaints`.
- For the Supabase tables, paste a full photo or video link into `image_url`, `photos` or `url`.

## Deploy (Render, static site)
`render.yaml` is included (build `npm install && npm run build`, publish `dist`, all paths rewritten to `/index.html`). Add the two `VITE_SUPABASE_*` variables in the Render dashboard.

## Still to do before launch
See `NEXT-STEPS.md` for the current checklist and dates.

Real complaint and event figures; real office address, phone, email and map position; initiative aim and progress text; video links; photo credits for CC BY / CC BY-SA images; Tamil text review; app download link.

## Image credits (upcoming initiatives, Wikimedia Commons)
CC BY and CC BY-SA images must be credited on the site or replaced before launch.
- `web-ai-training.jpg`: Suhasrajmmm, CC BY-SA 4.0 (File:Abhyudaya KKSS - Journalism as a career - Students counselling at Abhyudaya 1.jpg)
- `web-facial-recognition.jpg`: Syced, CC0 (File:Security camera around Ebisu Garden Place.jpg)
- `web-drone-response.jpg`: Belgian police drone, 21 July 2016, CC0 (File:Fête nationale belge à Bruxelles le 21 juillet 2016 - Drone de la police belge - Drone of the belgian police 03.jpg)
- `web-public-safety-monitoring.jpg`: Mark Yeomans, CC BY-SA 4.0 (File:CCTV control room monitor wall.jpg)
- `web-ai-learning.jpg`: Nayakyashraj, CC BY-SA 4.0 (File:Students at a school in Bangalore, India learning to code on Progate.jpg)
- `web-women-safety.jpg`: John Hill, CC BY-SA 3.0 (File:Police Women, Chennai, India.jpg)
