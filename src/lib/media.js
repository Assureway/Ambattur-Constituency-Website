// All public photos are in Cloudinary: "ambattur/site" (cards and pages), "ambattur/banner" (welcome banner) and "ambattur/instagram".
// The cloud name is public. The API key and secret are not: they are only in .env and in the Supabase function's secrets.
const base = 'https://res.cloudinary.com/lgymw1rk/image/upload/';

// 'photo 1 (2).jpeg' -> 'photo-1-2', the name a photo has in Cloudinary
export const id = file => file.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

// Cloudinary makes each size once, in the best format for the browser, and never larger than the original
export const cloud = (path, width) => `${base}c_limit,w_${width}/f_auto/q_auto/${path}`;
const set = (path, widths) => ({ src: cloud(path, widths[1]), srcSet: widths.map(w => `${cloud(path, w)} ${w}w`).join(', ') });

// '/assets/x.jpg' in the data files means the photo x in "ambattur/site"; null for anything else, such as a full link.
// width: one fixed size, for small pictures
export const sitePhoto = (src, width) => {
  const file = /^\/assets\/([^/]+)$/.exec(src || '')?.[1];
  if (!file) return null;
  const path = 'ambattur/site/' + id(file);
  return width ? { src: cloud(path, width) } : { ...set(path, [480, 960, 1440]), sizes: '(max-width:60rem) 92vw, 640px' };
};
export const bannerPhoto = file => ({ ...set('ambattur/banner/' + id(file), [828, 1280, 1920]), sizes: '100vw' });

// A banner photo from the admin: a link to a photo in "ambattur/banner" gets the sizes above, any other link is used as it is
export const bannerSrc = url => {
  const path = new RegExp('^' + base + '(ambattur/banner/[^/?]+)$').exec(url || '')?.[1];
  return path ? { ...set(path, [828, 1280, 1920]), sizes: '100vw' } : { src: url };
};
export const cloudBanner = file => base + 'ambattur/banner/' + id(file);
