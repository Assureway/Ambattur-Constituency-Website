import { sitePhoto } from './media.js';
// Sign-in and small helpers for the admin page. The rules that decide who may do what are in supabase/admin.sql
import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

// Instagram's long-lived token stops working after 60 days. The admin is warned from day 50.
export const TOKEN_DAYS = 60, ALERT_DAYS = 50;
export const SETTING = 'instagram_token_renewed_at';

export function useAdmin() {
  const [s, setS] = useState({ loading: true, session: null, admin: false });
  useEffect(() => {
    if (!supabase) { setS({ loading: false, session: null, admin: false }); return; }
    let live = true;
    const check = async session => {
      if (!session) { live && setS({ loading: false, session: null, admin: false }); return; }
      const { data } = await supabase.rpc('is_admin');
      live && setS({ loading: false, session, admin: data === true });
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    // Not awaited inside the callback: Supabase may deadlock if it is
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => { setTimeout(() => check(session), 0); });
    return () => { live = false; sub.subscription.unsubscribe(); };
  }, []);
  return s;
}

export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
export const signOut = () => supabase.auth.signOut();

// How old the Instagram token is. issued: ISO date string or null when nobody has recorded it yet
export function tokenStatus(issued) {
  if (!issued) return { level: 'unknown', days: null, left: null };
  const days = Math.max(0, Math.floor((Date.now() - new Date(issued).getTime()) / 864e5));
  const left = TOKEN_DAYS - days;
  return { level: days >= TOKEN_DAYS ? 'expired' : days >= ALERT_DAYS ? 'warn' : 'ok', days, left };
}

export function useTokenDate() {
  const [state, setState] = useState({ loading: true, value: null, error: null });
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('app_settings').select('value').eq('key', SETTING).maybeSingle();
    setState({ loading: false, value: data?.value ?? null, error: error?.message ?? null });
  }, []);
  useEffect(() => { load(); addEventListener('ad-token', load); return () => removeEventListener('ad-token', load); }, [load]);
  const save = async iso => {
    const { error } = await supabase.from('app_settings').upsert({ key: SETTING, value: iso, updated_at: new Date().toISOString() });
    if (error) throw error;
    dispatchEvent(new Event('ad-token'));
  };
  return { ...state, save, reload: load };
}

export const slugify = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// Upload a photo to the public "media" bucket and return its address
export async function uploadPhoto(file) {
  const name = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-60);
  const path = `site/admin/${Date.now()}-${name}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type || undefined });
  if (error) throw error;
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

export const fmtDate = iso => iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '';

// A picture's address as the browser needs it: '/assets/x.jpg' means a photo kept in Cloudinary (see lib/media.js)
export const pic = (src, width = 480) => sitePhoto(src, width)?.src || (src || '').replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(ambattur\/[^?]*)$/, `$1c_limit,w_${width}/f_auto/q_auto/$2`);
