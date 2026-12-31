// Reads recent public posts of another professional account through Meta's Business Discovery.
// Used by the Edge Function (index.ts) and by scripts/test-instagram.mjs.
export const USERNAME = 'tndipr';
const BASIC = 'id,caption,media_type,media_url,permalink,timestamp,children{media_type,media_url}';

export async function fetchPosts({ userId, token, limit = 24, base = 'https://graph.facebook.com/v27.0' }) {
  const ask = async fields => {
    const url = new URL(`${base}/${userId}`);
    url.searchParams.set('fields', `business_discovery.username(${USERNAME}){media.limit(${limit}){${fields}}}`);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.error) throw Object.assign(new Error(body.error?.message || `Meta answered ${res.status}`), { code: body.error?.code });
    return body.business_discovery?.media?.data ?? [];
  };
  // Cover images of videos are asked for first; if Meta refuses that field (error 100), go without it
  const media = await ask(BASIC + ',thumbnail_url').catch(e => { if (e.code === 100) return ask(BASIC); throw e; });
  return media.map(m => ({
    id: m.permalink?.match(/\/(?:p|reel|tv)\/([\w-]+)/)?.[1] ?? m.id,
    posted_at: new Date(m.timestamp.replace(/([+-]\d\d)(\d\d)$/, '$1:$2')).toISOString(),
    permalink: m.permalink ?? `https://www.instagram.com/${USERNAME}/`,
    is_video: m.media_type === 'VIDEO',
    source_image: pickImage(m),
    ...splitCaption(m.caption)
  }));
}

function pickImage(m) {
  if (m.media_type === 'VIDEO') return m.thumbnail_url ?? null;
  const photo = m.children?.data?.find(c => c.media_type === 'IMAGE' && c.media_url);
  return (m.media_type === 'CAROUSEL_ALBUM' ? photo?.media_url : null) ?? m.media_url ?? null;
}

// First line = title, the lines after it = description. Lines of @names and #tags are left out.
// Meta sends tagged names without their @, so a line made only of account-like words (not web addresses) counts too.
const isName = w => /^@[\w.]+,?$/.test(w) || (/^[a-z0-9._]+,?$/.test(w) && /[a-z]/.test(w) && !/^www\.|\.(in|com|org|net|gov|edu|io|co)$/.test(w));
const isNames = line => /[a-z]/i.test(line) && line.split(/[\s|]+/).filter(Boolean).every(isName);

export function splitCaption(caption = '') {
  const lines = caption.split(/\r?\n/).map(l => l.trim())
    .filter(l => !l.startsWith('#') && !isNames(l))
    .map(l => l.replace(/(\s+#[^\s#]+)+$/, ''));
  const first = lines.findIndex(Boolean);
  if (first < 0) return { title: '', body: '' };
  return { title: lines[first], body: lines.slice(first + 1).join('\n').replace(/\n{3,}/g, '\n\n').trim() };
}
