// Copies the latest posts into the instagram_posts table, and their photos into Storage
// (Instagram's own photo links stop working after a while). Called on a schedule by supabase/instagram.sql.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { fetchPosts } from './instagram.js';

const DAYS = 7;  // posts older than this are deleted, with their photos
const LEAST = 6; // but the newest ones stay in a quiet week, so the website never falls back to its sample announcements
const env = (k: string) => Deno.env.get(k) ?? '';
const BUCKET = 'instagram';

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
    let image_url = imageOf.get(p.id) ?? null;
    if (!image_url && source_image) image_url = await copyPhoto(db, p.id, source_image).catch(e => { console.error(p.id, e.message); return null; });
    return { ...p, image_url };
  }));
  ok(await db.from('instagram_posts').upsert(rows));

  // Drop posts that were deleted on Instagram, and those older than DAYS
  const now = new Set(rows.map(r => r.id));
  const oldest = Math.min(...fetched.map(p => Date.parse(p.posted_at)));
  const gone = saved.filter(r => !now.has(r.id) && (Date.parse(r.posted_at) >= oldest || Date.parse(r.posted_at) < since)).map(r => r.id);
  if (gone.length) {
    // Photos first: if that fails, the rows stay and the next run tries again, so no photo is left behind
    ok(await db.storage.from(BUCKET).remove(gone.map(id => id + '.jpg')));
    ok(await db.from('instagram_posts').delete().in('id', gone));
  }
  return { fetched: fetched.length, kept: rows.length, new: rows.filter(r => !imageOf.has(r.id)).length, removed: gone.length };
}

// deno-lint-ignore no-explicit-any
async function copyPhoto(db: any, id: string, url: string) {
  const res = await fetch(url);
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || !type.startsWith('image/')) throw new Error(`photo not available (${res.status})`);
  const { error } = await db.storage.from(BUCKET).upload(id + '.jpg', await res.arrayBuffer(), { contentType: type, upsert: true, cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return db.storage.from(BUCKET).getPublicUrl(id + '.jpg').data.publicUrl;
}
