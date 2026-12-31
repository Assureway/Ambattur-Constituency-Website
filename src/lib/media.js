// Site photos are kept in the public Supabase bucket "media", folder "site", under the same file names as in public/assets.
const base = import.meta.env.VITE_SUPABASE_URL;
// '/assets/x.jpg' -> its address in Supabase; null for anything else (drawings, full links, Supabase not configured)
export const stored = src => {
  const name = base && /^\/assets\/([^/]+\.(?:jpe?g|png|webp))$/.exec(src || '')?.[1];
  return name ? `${base}/storage/v1/object/public/media/site/${encodeURIComponent(name)}` : null;
};
// Address of any file in the "media" bucket, e.g. media('main section/photo 1.jpeg'); null when Supabase is not configured
export const media = path => base ? `${base}/storage/v1/object/public/media/${path.split('/').map(encodeURIComponent).join('/')}` : null;
