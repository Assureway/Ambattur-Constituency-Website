import { useState } from 'react';
import { sitePhoto } from '../lib/media.js';
// Shows a photo from Cloudinary ('/assets/name.jpg', see lib/media.js) or from a full link, then `backup` if it cannot be loaded.
// If neither loads, the image simply disappears. size: width in pixels to ask for, for small pictures.
export default function Photo({ src, backup, size, ...p }) {
  const [failed, setFailed] = useState([]);
  const use = [src, backup].find(s => s && !failed.includes(s));
  const fail = () => setFailed(f => [...f, use]);
  // YouTube answers with a 120px grey picture when a video has no large thumbnail
  const check = e => { if (backup && use !== backup && e.target.naturalWidth <= 120) fail(); };
  return use ? <img key={use} {...(sitePhoto(use, size) || { src: use })} onError={fail} onLoad={check} {...p} /> : null;
}
