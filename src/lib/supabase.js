import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
// null when not configured: videos and initiatives then come from src/data/content.js, and announcements show a message
export const supabase = url && key ? createClient(url, key) : null;
