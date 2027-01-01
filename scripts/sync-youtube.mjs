// Copies the newest videos of the MLA's YouTube channel into the videos table, the same thing the sync-youtube function does on a schedule.
// Run:  ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/sync-youtube.mjs   (the admin sign-in is read from the environment, never stored here)
import { readFileSync } from 'node:fs';
import { fetchVideos, newRows } from '../supabase/functions/sync-youtube/youtube.js';

const env = Object.fromEntries(readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const URL_ = env.VITE_SUPABASE_URL, KEY = env.VITE_SUPABASE_ANON_KEY;
const login = await (await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })).json();
if (!login.access_token) { console.error('Sign in failed'); process.exit(1); }
const H = { apikey: KEY, Authorization: 'Bearer ' + login.access_token, 'Content-Type': 'application/json' };

const existing = await (await fetch(`${URL_}/rest/v1/videos?select=slug,url,sort`, { headers: H })).json();
const rows = newRows(await fetchVideos(), existing);
if (rows.length) {
  const r = await fetch(`${URL_}/rest/v1/videos?on_conflict=slug`, { method: 'POST', headers: { ...H, Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify(rows) });
  if (!r.ok) { console.error(r.status, await r.text()); process.exit(1); }
}
console.log(rows.length ? 'Added:\n' + rows.map(r => ' ' + r.date + '  ' + r.title_en).join('\n') : 'No new videos');
