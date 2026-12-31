import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import * as local from '../data/content.js';
import { schemes as localSchemes } from '../data/schemes.js';
import { helplines as localHelplines, office as localOffice } from '../data/contact.js';
import { supabase } from './supabase.js';

const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const load = k => { try { return localStorage.getItem(k); } catch { return null; } };

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const extrasOf = r => (Array.isArray(r.extras) ? r.extras : []).filter(x => x && x.label_en && x.value_en).map(x => ({ type: x.type || 'text', label: [x.label_en, x.label_ta || x.label_en], value: [x.value_en, x.value_ta || x.value_en] }));
const pair = (r, f) => [r[f + '_en'] ?? '', r[f + '_ta'] ?? r[f + '_en'] ?? ''];

async function fromSupabase() {
  const [v, i] = await Promise.all([
    supabase.from('videos').select('*').eq('published', true).order('sort'),
    supabase.from('initiatives').select('*').eq('published', true).order('sort')
  ]);
  if (v.error || i.error) throw v.error || i.error;
  return {
    videos: v.data.map(r => ({ id: r.slug, image: r.image_url, type: r.type, date: r.date, url: r.url || '', smallCover: !!r.small_cover, title: pair(r, 'title'), text: r.text_en ? pair(r, 'text') : null, extras: extrasOf(r) })),
    initiatives: i.data.map(r => ({ id: r.slug, image: r.image_url, title: pair(r, 'title'), aim: pair(r, 'aim'), progress: pair(r, 'progress'), photos: r.photos?.length ? r.photos : [r.image_url], extras: extrasOf(r) }))
  };
}

// "Digital Ambattur" cards. Fetched on its own, so the rest of the site still works if this table is not there yet
async function fromUpcoming() {
  const { data, error } = await supabase.from('upcoming_initiatives').select('*').eq('published', true).order('sort');
  if (error) throw error;
  return data.map(r => ({ id: r.slug, register: r.register || undefined, focus: r.focus || undefined, photos: r.photos || [], title: pair(r, 'title'), value: pair(r, 'value') }));
}

// Government schemes. Fetched on its own, so the rest of the site still works if this table is not there yet
async function fromSchemes() {
  const { data, error } = await supabase.from('schemes').select('*').eq('published', true).order('sort');
  if (error) throw error;
  const list = (en, ta) => (en || []).map((x, n) => [x, (ta || [])[n] || x]);
  return data.map(r => ({
    id: r.slug, kind: r.kind, url: r.url || '', my: r.my || undefined,
    who: r.who || undefined, ageMin: r.age_min ?? undefined, ageMax: r.age_max ?? undefined, ages: r.ages?.length ? r.ages : undefined, any: r.any_situations?.length ? r.any_situations : undefined, all: r.all_people || undefined,
    name: pair(r, 'name'), gives: pair(r, 'gives'), text: pair(r, 'text'), papers: list(r.papers_en, r.papers_ta), extras: extrasOf(r)
  }));
}

// Posts copied from the government's Instagram page by the sync-instagram function. Captions come in one language only.
async function fromInstagram() {
  const [posts, edits] = await Promise.all([
    supabase.from('instagram_posts').select('*').order('posted_at', { ascending: false }).limit(300),
    supabase.from('instagram_edits').select('*')
  ]);
  if (posts.error) throw posts.error;
  // What the admin changed or removed. If that table is not there yet, the posts show as they are on Instagram
  const edit = new Map((edits.error ? [] : edits.data).map(e => [e.post_id, e]));
  return posts.data.filter(r => !edit.get(r.id)?.hidden).map(r => {
    const e = edit.get(r.id) || {}, name = e.title ?? r.title, image = e.image_url || r.image_url;
    const title = name ? [name, name] : ['Announcement from the Government of Tamil Nadu', 'தமிழ்நாடு அரசின் அறிவிப்பு'], body = e.body ?? r.body;
    const date = new Date(r.posted_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    return { id: r.id, date, image: image || '/assets/tn-emblem.svg', plain: !image, title, text: [body, body], link: r.permalink, video: r.is_video };
  });
}

// The welcome banner photos: the MLA and leaders, then the area, one after the other. The area photos repeat when they run out
async function fromBanner() {
  const { data, error } = await supabase.from('banner_photos').select('*').eq('published', true).order('sort');
  if (error) throw error;
  const row = r => ({ url: r.image_url, tall: r.tall || undefined, zoom: r.zoom || undefined });
  const people = data.filter(r => r.kind === 'person').map(row), places = data.filter(r => r.kind === 'place').map(row);
  return people.length && places.length ? people.flatMap((p, k) => [p, places[k % places.length]]) : [...people, ...places];
}

// The office details and important numbers from the admin. A phone number or note left empty is simply not shown
async function fromContact() {
  const { data, error } = await supabase.from('contact_info').select('*').eq('id', 1).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const two = (en, ta) => [en, ta || en];
  const lines = (Array.isArray(data.helplines) ? data.helplines : []).map(g => ({
    title: two(g.title_en, g.title_ta), urgent: !!g.urgent,
    items: (g.items || []).map(x => ({ name: two(x.name_en, x.name_ta), note: x.note_en ? two(x.note_en, x.note_ta) : undefined, phone: x.phone }))
  })).filter(g => g.items.length);
  return { office: { address: two(data.address_en, data.address_ta), phone: data.phone, email: data.email, hours: two(data.hours_en, data.hours_ta) }, helplines: lines };
}

// Announcements the office added by hand in the admin
async function fromAnnouncements() {
  const { data, error } = await supabase.from('announcements').select('*').eq('published', true).order('date', { ascending: false });
  if (error) throw error;
  return data.map(r => ({ id: r.slug, type: r.type, date: r.date, image: r.image_url || '/assets/tn-emblem.svg', plain: !r.image_url, title: pair(r, 'title'), text: pair(r, 'text'), extras: extrasOf(r) }));
}

// After this long without an answer the reader is told that the posts cannot be shown; they still appear if they arrive later
const NEWS_WAIT = 15000;

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(load('lang') === 'ta' ? 'ta' : 'en');
  const [content, setContent] = useState({ videos: local.videos, initiatives: local.initiatives, upcoming: local.upcoming, schemes: localSchemes, slides: local.slides, office: localOffice, helplines: localHelplines });
  // Announcements are only ever the real posts: news is 'loading', 'ready' or 'failed', and there is no sample content to fall back to
  const [{ announcements, news }, setNews] = useState({ announcements: [], news: supabase ? 'loading' : 'failed' });
  const [toastMsg, setToastMsg] = useState(null);
  const timer = useRef();

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    if (!supabase) return;
    // Videos and initiatives each fall back to the local content if they are empty or cannot be reached
    const put = c => setContent(old => ({ ...old, ...Object.fromEntries(Object.entries(c).filter(([, v]) => v.length)) }));
    Promise.allSettled([fromSupabase(), fromUpcoming(), fromSchemes(), fromBanner(), fromContact()]).then(([own, soon, plans, banner, contact]) => {
      if (own.value) put(own.value);
      if (soon.value) put({ upcoming: soon.value });
      if (plans.value) put({ schemes: plans.value });
      if (banner.value) put({ slides: banner.value });
      if (contact.value) setContent(old => ({ ...old, office: contact.value.office, ...(contact.value.helplines.length && { helplines: contact.value.helplines }) }));
    });
    const failed = () => setNews(old => old.news === 'loading' ? { announcements: [], news: 'failed' } : old);
    const late = setTimeout(failed, NEWS_WAIT);
    // Instagram posts and our own announcements together, newest first
    Promise.allSettled([fromInstagram(), fromAnnouncements()]).then(([ig, own]) => {
      const list = [...(ig.value || []), ...(own.value || [])].sort((a, b) => b.date.localeCompare(a.date));
      list.length ? setNews({ announcements: list, news: 'ready' }) : failed();
    }).finally(() => clearTimeout(late));
    return () => clearTimeout(late);
  }, []);

  const setLang = l => { setLangState(l); save('lang', l); setToastMsg(null); };
  const t = (en, ta) => lang === 'ta' ? ta : en;
  const i = lang === 'ta' ? 1 : 0;
  const toast = useCallback(m => { setToastMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToastMsg(null), 3500); }, []);
  const fmtDate = iso => { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + local.months[i][m - 1] + ' ' + y; };

  return <Ctx.Provider value={{ lang, setLang, t, i, toast, toastMsg, fmtDate, announcements, news, ...content }}>{children}</Ctx.Provider>;
}
