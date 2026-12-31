import { useState } from 'react';
import { stored } from '../lib/media.js';
// Shows the copy in Supabase Storage, or the one in public/assets if that cannot be loaded, then `backup` if there is one.
// If none of them loads, the image simply disappears.
export default function Photo({ src, backup, ...p }) {
  const [failed, setFailed] = useState([]);
  const use = [stored(src), src, backup].find(s => s && !failed.includes(s));
  const fail = () => setFailed(f => [...f, use]);
  // YouTube answers with a 120px grey picture when a video has no large thumbnail
  const check = e => { if (backup && use !== backup && e.target.naturalWidth <= 120) fail(); };
  return use ? <img key={use} src={use} onError={fail} onLoad={check} {...p} /> : null;
}
