// Adds new videos of the MLA's YouTube channel to the videos table, published. Called on a schedule by supabase/youtube.sql.
// Videos already in the table are left alone, so what the admin edited or removed stays that way.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { fetchVideos, newRows } from './youtube.js';

const env = (k: string) => Deno.env.get(k) ?? '';

Deno.serve(async req => {
  if (!env('CRON_SECRET') || req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return new Response('Not allowed', { status: 401 });
  try {
    const secretKeys = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}');
    const db = createClient(env('SUPABASE_URL'), secretKeys.default ?? env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
    const found = await fetchVideos();
    const { data, error } = await db.from('videos').select('slug,url,sort');
    if (error) throw new Error(error.message);
    const rows = newRows(found, data ?? []);
    if (rows.length) {
      const saved = await db.from('videos').upsert(rows, { onConflict: 'slug', ignoreDuplicates: true });
      if (saved.error) throw new Error(saved.error.message);
    }
    return Response.json({ fetched: found.length, added: rows.length });
  } catch (e) {
    console.error('YouTube sync failed:', (e as Error).message);
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
});
