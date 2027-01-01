// Reads the latest videos of a YouTube channel from its public feed (no key needed; YouTube lists the newest 15).
// Used by the Edge Function (index.ts) and by scripts/sync-youtube.mjs.
export const CHANNEL_ID = 'UCxOJto-3XWGiRmpzrxxb0_A'; // Ambattur G.Balamurugan MLA

const text = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const pick = (xml, tag) => { const m = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(xml); return m ? text(m[1]).trim() : ''; };

export async function fetchVideos(channelId = CHANNEL_ID) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: pick(e, 'yt:videoId'), title: pick(e, 'title'), published: pick(e, 'published'), description: pick(e, 'media:description')
  })).filter(v => v.id && v.title);
}

export const idOf = url => /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/.exec(url || '')?.[1];

// Rows for the videos table: only videos that are not there yet, so nothing the admin changed or removed is touched or brought back.
// They go after every video already there, oldest first, so the newest is always last.
// existing: rows of the table (slug, url, sort).
export function newRows(videos, existing) {
  const have = new Set(existing.flatMap(r => [r.slug, idOf(r.url)]).filter(Boolean));
  const last = Math.max(-1, ...existing.map(r => r.sort ?? 0));
  return videos.filter(v => !have.has(v.id) && !have.has('yt-' + v.id)).sort((a, b) => Date.parse(a.published) - Date.parse(b.published)).map((v, n) => ({
    slug: 'yt-' + v.id, type: 'event',
    date: new Date(v.published).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }),
    url: 'https://www.youtube.com/watch?v=' + v.id,
    title_en: v.title, title_ta: v.title,
    text_en: v.description.slice(0, 600) || null, text_ta: v.description.slice(0, 600) || null,
    small_cover: true, // every video has this size of cover; the larger one may not exist
    sort: last + 1 + n,
    published: true
  }));
}
