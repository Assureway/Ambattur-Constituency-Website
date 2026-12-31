// Copies the content written in src/data/content.js into the Supabase tables, so the admin page can edit it.
// Safe to run again: items are matched by their slug and updated, not duplicated.
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/import-content.mjs
import { readFileSync } from 'node:fs';
import { schemes } from '../src/data/schemes.js';
import { cloudBanner, id as photoId } from '../src/lib/media.js';
import { slides, videos, pausedVideos, initiatives, pausedInitiatives, upcoming } from '../src/data/content.js';

const env = Object.fromEntries(readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const URL_ = env.VITE_SUPABASE_URL, KEY = env.VITE_SUPABASE_ANON_KEY;
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!URL_ || !KEY || !ADMIN_EMAIL || !ADMIN_PASSWORD) { console.error('Need .env and ADMIN_EMAIL, ADMIN_PASSWORD'); process.exit(1); }

const login = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }) }).then(r => r.json());
if (!login.access_token) { console.error('Sign in failed'); process.exit(1); }
const H = { apikey: KEY, Authorization: 'Bearer ' + login.access_token, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' };

// ONLY=schemes limits the import to those tables (comma separated), so edits made in the admin to the others are kept
async function put(table, rows) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(table)) return console.log(table + ': skipped');
  const r = await fetch(`${URL_}/rest/v1/${table}?on_conflict=slug`, { method: 'POST', headers: H, body: JSON.stringify(rows) });
  if (!r.ok) { console.error(table, r.status, await r.text()); process.exit(1); }
  console.log(table + ':', rows.length, 'saved');
}

const video = (v, n, published) => ({
  slug: v.id, type: v.type, date: v.date || null, url: v.url || null, image_url: v.image || null, small_cover: !!v.smallCover,
  title_en: v.title[0], title_ta: v.title[1], text_en: v.text?.[0] ?? null, text_ta: v.text?.[1] ?? null, sort: n, published
});
await put('videos', [...videos.map((v, n) => video(v, n, true)), ...pausedVideos.map((v, n) => video(v, videos.length + n, false))]);

const init = (i, n, published) => ({
  slug: i.id, sort: n, image_url: i.image, photos: i.photos || [],
  title_en: i.title[0], title_ta: i.title[1], aim_en: i.aim[0], aim_ta: i.aim[1], progress_en: i.progress[0], progress_ta: i.progress[1], published
});
await put('initiatives', [...initiatives.map((i, n) => init(i, n, true)), ...pausedInitiatives.map((i, n) => init(i, initiatives.length + n, false))]);

await put('upcoming_initiatives', upcoming.map((u, n) => ({
  slug: u.id, sort: n, photos: u.photos || [], focus: u.focus || null, register: u.register || null,
  title_en: u.title[0], title_ta: u.title[1], value_en: u.value[0], value_ta: u.value[1], published: true
})));

await put('schemes', schemes.map((x, n) => ({
  slug: x.id, sort: n, kind: x.kind, who: x.who || null, ages: x.ages || null, any_situations: x.any || null, all_people: !!x.all, url: x.url || null, my: x.my || null,
  name_en: x.name[0], name_ta: x.name[1], gives_en: x.gives[0], gives_ta: x.gives[1], text_en: x.text[0], text_ta: x.text[1],
  papers_en: x.papers.map(p => p[0]), papers_ta: x.papers.map(p => p[1]), published: true
})));

// The welcome banner photos. In the code they alternate person, place, person, place; the area photos repeat
const seen = new Set();
const unique = slides.map((s, k) => ({ ...s, kind: k % 2 ? 'place' : 'person' })).filter(s => !seen.has(s.file) && seen.add(s.file));
await put('banner_photos', unique.map((s, n) => ({
  slug: 'banner-' + photoId(s.file), label: s.file.replace(/\.[^.]+$/, ''), kind: s.kind, image_url: cloudBanner(s.file), tall: !!s.tall, zoom: !!s.zoom, sort: n, published: true
})));
