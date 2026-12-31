// Sending and tracking complaints. The checks and the tables are in supabase/complaints.sql
import { supabase } from './supabase.js';

const call = async (name, args) => {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
};

// details: everything filled in, with files, the voice recording and the letter's pages as File objects, and a key that stays the same
// when the same form is sent again: that finishes the first attempt instead of making a second complaint
export async function submitComplaint({ files = [], voice, letter = [], at, transcript, ...rest }) {
  const all = [...(voice ? [voice] : []), ...letter, ...files];
  const type = f => f.type.split(';')[0].toLowerCase();
  const { id, paths } = await call('submit_complaint', { details: {
    ...rest, description: rest.description ?? transcript ?? '', lat: at?.lat, lng: at?.lng,
    files: all.map(f => ({ name: f.name, type: type(f), size: f.size, voice: f === voice, letter: letter.includes(f) }))
  } });
  await Promise.all(paths.map(async (path, n) => {
    const { error } = await supabase.storage.from('complaints').upload(path, all[n], { contentType: type(all[n]) });
    // Already there from an earlier attempt
    if (error && String(error.statusCode) !== '409') throw error;
  }));
  return { id };
}

// The ticket, or null if there is none with this ID
export const trackComplaint = id => call('track_complaint', { ticket: id });
