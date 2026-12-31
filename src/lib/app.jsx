import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import * as local from '../data/content.js';
import { supabase } from './supabase.js';

const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const load = k => { try { return localStorage.getItem(k); } catch { return null; } };

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const pair = (r, f) => [r[f + '_en'] ?? '', r[f + '_ta'] ?? r[f + '_en'] ?? ''];

async function fromSupabase() {
  const [a, v, i] = await Promise.all([
    supabase.from('announcements').select('*').eq('published', true).order('date', { ascending: false }),
    supabase.from('videos').select('*').eq('published', true).order('sort'),
    supabase.from('initiatives').select('*').eq('published', true).order('sort')
  ]);
  if (a.error || v.error || i.error) throw a.error || v.error || i.error;
  return {
    announcements: a.data.map(r => ({ id: r.slug, type: r.type, date: r.date, image: r.image_url, focus: r.focus, title: pair(r, 'title'), text: pair(r, 'text') })),
    videos: v.data.map(r => ({ id: r.slug, image: r.image_url, type: r.type, date: r.date, url: r.url || '', smallCover: r.small_cover, title: pair(r, 'title'), text: r.text_en ? pair(r, 'text') : null })),
    initiatives: i.data.map(r => ({ id: r.slug, image: r.image_url, title: pair(r, 'title'), aim: pair(r, 'aim'), progress: pair(r, 'progress'), photos: r.photos?.length ? r.photos : [r.image_url] }))
  };
}

// Posts copied from the government's Instagram page by the sync-instagram function. Captions come in one language only.
async function fromInstagram() {
  const { data, error } = await supabase.from('instagram_posts').select('*').order('posted_at', { ascending: false }).limit(300);
  if (error) throw error;
  return data.map(r => {
    const title = r.title ? [r.title, r.title] : ['Announcement from the Government of Tamil Nadu', 'தமிழ்நாடு அரசின் அறிவிப்பு'];
    const date = new Date(r.posted_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    return { id: r.id, date, image: r.image_url || '/assets/tn-emblem.svg', plain: !r.image_url, title, text: [r.body, r.body], link: r.permalink, video: r.is_video };
  });
}

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(load('lang') === 'ta' ? 'ta' : 'en');
  const [content, setContent] = useState({ announcements: local.announcements, videos: local.videos, initiatives: local.initiatives });
  const [toastMsg, setToastMsg] = useState(null);
  const timer = useRef();

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    if (!supabase) return;
    // Each part falls back to the local content on its own if it is empty or cannot be reached
    const put = c => setContent(old => ({ ...old, ...Object.fromEntries(Object.entries(c).filter(([, v]) => v.length)) }));
    Promise.allSettled([fromSupabase(), fromInstagram()]).then(([own, insta]) => {
      if (own.value) put(own.value);
      if (insta.value) put({ announcements: insta.value });
    });
  }, []);

  const setLang = l => { setLangState(l); save('lang', l); setToastMsg(null); };
  const t = (en, ta) => lang === 'ta' ? ta : en;
  const i = lang === 'ta' ? 1 : 0;
  const toast = useCallback(m => { setToastMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToastMsg(null), 3500); }, []);
  const fmtDate = iso => { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + local.months[i][m - 1] + ' ' + y; };

  return <Ctx.Provider value={{ lang, setLang, t, i, toast, toastMsg, fmtDate, ...content }}>{children}</Ctx.Provider>;
}
