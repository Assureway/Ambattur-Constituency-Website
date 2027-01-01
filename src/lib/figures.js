// The banner figures: complaints registered, completed (the `resolved` column: resolved + closed), in progress and under review. Shown on the website's welcome banner and on the admin Overview.
// They come from the one row in the site_figures table (supabase/admin-figures.sql), so changing it updates both places.
// If the table cannot be read they are the numbers in src/data/content.js.
// When the Namma MLA app's API is ready, fetch from it inside load() and nothing else needs to change.
import { useEffect, useState } from 'react';
import { stats as local } from '../data/content.js';
import { supabase } from './supabase.js';

async function load() {
  if (!supabase) return null;
  const { data, error } = await supabase.from('site_figures').select('registered, resolved, in_progress, under_review').eq('id', 1).maybeSingle();
  return error || !data ? null : data;
}

export function useSiteStats() {
  const [s, setS] = useState(local);
  useEffect(() => {
    let live = true;
    const run = () => load().then(d => { if (live && d) setS(d); });
    run();
    window.addEventListener('ad-figures', run);
    return () => { live = false; window.removeEventListener('ad-figures', run); };
  }, []);
  return s;
}

export function useFigures() {
  const { registered, resolved, in_progress } = useSiteStats();
  return {
    live: false,                                   // becomes true once the figures come from the app's API
    registered,
    resolved,
    inProgress: in_progress,
    rate: registered ? Math.round((resolved / registered) * 100) : 0
  };
}

export async function saveStats(v) {
  const row = { id: 1, registered: v.registered, resolved: v.resolved, in_progress: v.in_progress, under_review: v.under_review, updated_at: new Date().toISOString() };
  const { error } = await supabase.from('site_figures').upsert(row);
  if (!error) window.dispatchEvent(new Event('ad-figures'));
  return error;
}
