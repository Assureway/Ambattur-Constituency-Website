// Checks that Meta lets us read the announcement page, before anything else is set up.
//   IG_USER_ID=... META_ACCESS_TOKEN=... node scripts/test-instagram.mjs
import { fetchPosts, USERNAME } from '../supabase/functions/sync-instagram/instagram.js';
const { IG_USER_ID: userId, META_ACCESS_TOKEN: token, GRAPH_BASE: base } = process.env;
if (!userId || !token) { console.error('Set IG_USER_ID and META_ACCESS_TOKEN first (see INSTAGRAM.md).'); process.exit(1); }
try {
  const posts = await fetchPosts({ userId, token, limit: 6, ...(base && { base }) });
  console.log(`It works: ${posts.length} posts from @${USERNAME}\n`);
  for (const p of posts) console.log(`${new Date(p.posted_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}  ${p.title || '(no caption)'}\n            ${p.source_image ? 'photo: yes' : 'photo: no'}${p.is_video ? ', video' : ''}  ${p.permalink}`);
} catch (e) { console.error(`Meta refused: ${e.message}${e.code ? ` (code ${e.code})` : ''}`); process.exit(1); }
