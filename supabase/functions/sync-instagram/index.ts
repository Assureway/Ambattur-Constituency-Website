// Copies the latest posts into the instagram_posts table, and their photos into Cloudinary
// (Instagram's own photo links stop working after a while). Called on a schedule by supabase/instagram.sql.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { fetchPosts } from './instagram.js';

const DAYS = 7;  // posts older than this are deleted, with their photos
const LEAST = 6; // but the newest ones stay in a quiet week, so the website never falls back to its sample announcements
const env = (k: string) => Deno.env.get(k) ?? '';
const FOLDER = 'ambattur/instagram';
const CLOUD = 'https://res.cloudinary.com/';

Deno.serve(async req => {
  if (!env('CRON_SECRET') || req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return new Response('Not allowed', { status: 401 });
  try {
    return Response.json(await sync());
  } catch (e) {
    console.error('Instagram sync failed:', (e as Error).message);
    return Response.json({ error: (e as Error).message }, { status: 500 }); // the website keeps showing the last saved posts
  }
});

async function sync() {
  const secretKeys = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}');
  const db = createClient(env('SUPABASE_URL'), secretKeys.default ?? env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
  const ok = <T>({ data, error }: { data: T; error: { message: string } | null }) => { if (error) throw new Error(error.message); return data; };

  const fetched = await fetchPosts({ userId: env('IG_USER_ID'), token: env('META_ACCESS_TOKEN'), ...(env('GRAPH_BASE') && { base: env('GRAPH_BASE') }) });
  if (!fetched.length) throw new Error('Instagram returned no posts');
  fetched.sort((a, b) => Date.parse(b.posted_at) - Date.parse(a.posted_at));
  const since = Date.now() - DAYS * 86400000;
  const posts = fetched.filter((p, n) => n < LEAST || Date.parse(p.posted_at) >= since);

  const saved = ok(await db.from('instagram_posts').select('id,image_url,posted_at').order('posted_at', { ascending: false })) ?? [];
  const imageOf = new Map(saved.map(r => [r.id, r.image_url]));

  // deno-lint-ignore no-explicit-any
  const rows = await Promise.all(posts.map(async ({ source_image, ...p }: any) => {
    let image_url = imageOf.get(p.id)?.startsWith(CLOUD) ? imageOf.get(p.id) : null;
    if (!image_url && source_image) image_url = await copyPhoto(p.id, source_image).catch(e => { console.error(p.id, e.message); return null; });
    return { ...p, image_url };
  }));
  ok(await db.from('instagram_posts').upsert(rows));

  // Drop posts that were deleted on Instagram, and those older than DAYS
  const now = new Set(rows.map(r => r.id));
  const oldest = Math.min(...fetched.map(p => Date.parse(p.posted_at)));
  const gone = saved.filter(r => !now.has(r.id) && (Date.parse(r.posted_at) >= oldest || Date.parse(r.posted_at) < since)).map(r => r.id);
  if (gone.length) {
    // Photos first: if that fails, the rows stay and the next run tries again, so no photo is left behind
    await removePhotos(gone);
    ok(await db.from('instagram_posts').delete().in('id', gone));
  }
  return { fetched: fetched.length, kept: rows.length, new: rows.filter(r => !imageOf.has(r.id)).length, removed: gone.length };
}

const api = (path: string) => `https://api.cloudinary.com/v1_1/${env('CLOUDINARY_CLOUD_NAME')}/${path}`;

async function copyPhoto(id: string, url: string) {
  const res = await fetch(url);
  if (!res.ok || !(res.headers.get('content-type') ?? '').startsWith('image/')) throw new Error(`photo not available (${res.status})`);
  // Cloudinary's signature: the settings in alphabetical order, then the secret
  const settings = { asset_folder: FOLDER, overwrite: 'true', public_id: `${FOLDER}/${id}`, timestamp: String(Math.floor(Date.now() / 1000)) };
  const text = Object.entries(settings).map(([k, v]) => `${k}=${v}`).join('&') + env('CLOUDINARY_SECRET_KEY');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const form = new FormData();
  for (const [k, v] of Object.entries(settings)) form.set(k, v);
  form.set('api_key', env('CLOUDINARY_API_KEY'));
  form.set('signature', [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join(''));
  form.set('file', await res.blob());
  const saved = await fetch(api('image/upload'), { method: 'POST', body: form });
  if (!saved.ok) throw new Error(`Cloudinary did not save the photo (${saved.status})`);
  // One size only, to stay within the free plan
  return `${CLOUD}${env('CLOUDINARY_CLOUD_NAME')}/image/upload/c_limit,w_800/f_auto/q_auto/${FOLDER}/${id}`;
}

async function removePhotos(ids: string[]) {
  for (let n = 0; n < ids.length; n += 100) { // at most 100 in one request
    const list = new URLSearchParams(ids.slice(n, n + 100).map(id => ['public_ids[]', `${FOLDER}/${id}`]));
    const res = await fetch(api(`resources/image/upload?${list}&invalidate=true`), {
      method: 'DELETE', headers: { Authorization: 'Basic ' + btoa(`${env('CLOUDINARY_API_KEY')}:${env('CLOUDINARY_SECRET_KEY')}`) }
    });
    if (!res.ok) throw new Error(`Cloudinary did not delete old photos (${res.status})`);
  }
}
