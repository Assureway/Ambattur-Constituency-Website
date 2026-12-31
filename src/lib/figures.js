// The banner figures: complaints registered and resolved, and events. Shown on the website's welcome banner and on the admin Overview.
// They come from the one row in the site_figures table (supabase/admin-figures.sql), so changing it updates both places.
// Until that table exists they are the numbers in src/data/content.js.
// When the Namma MLA app's API is ready, fetch from it inside load() and nothing else needs to change.
import { useEffect, useState } from 'react';
import { stats as local } from '../data/content.js';
import { supabase } from './supabase.js';

async function load() {
  if (!supabase) return null;
  const { data, error } = await supabase.from('site_figures').select('registered, resolved, events').eq('id', 1).maybeSingle();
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
  const { registered, resolved } = useSiteStats();
  return {
    live: false,                                   // becomes true once the figures come from the app's API
    registered,
    resolved,
    inProgress: Math.max(0, registered - resolved),
    rate: registered ? Math.round((resolved / registered) * 100) : 0
  };
}

export async function saveStats(v) {
  const row = { id: 1, registered: v.registered, resolved: v.resolved, events: v.events, updated_at: new Date().toISOString() };
  const { error } = await supabase.from('site_figures').upsert(row);
  if (!error) window.dispatchEvent(new Event('ad-figures'));
  return error;
}
