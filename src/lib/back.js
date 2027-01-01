import { useCallback, useState } from 'react';

// Remembers the pages visited in this tab, in step with the browser's own history, so that "Back" on a page
// leads to the page the reader really came from, at the place where they left it.
// entries[n] is the page at position n of the history: { key, path, url, y (how far down), kept (see useKept) }
let entries = [], at = 0, first = true;
try { entries = JSON.parse(sessionStorage.getItem('visited')) || []; } catch {}
addEventListener('pagehide', () => { try { sessionStorage.setItem('visited', JSON.stringify(entries)); } catch {} });

// Called by the layout before each page is drawn; calling it again for the same page changes nothing
export function track({ key, pathname, search, hash }, action) {
  const n = history.state?.idx ?? 0, was = entries[at];
  // An address typed in or opened from another website starts a new list
  if (first && performance.getEntriesByType('navigation')[0]?.type === 'navigate') entries = [];
  first = false;
  if (entries[n]?.key !== key || entries[n].path !== pathname) {
    if (action === 'POP') entries = []; // a part of the history that we know nothing about
    // Moving within one page (menu links on the home page, complaint tabs) keeps what the reader had opened there
    entries[n] = { key, path: pathname, url: pathname + search + hash, kept: was?.path === pathname ? { ...was.kept } : {} };
    entries.length = n + 1;
  }
  at = n;
  return entries[n];
}
export const here = () => entries[at];

const names = [
  [/^\/(#.*)?$/, 'Back to home', 'முகப்புக்குத் திரும்பு'],
  [/^\/announcements\/?$/, 'Back to all announcements', 'அனைத்து அறிவிப்புகளுக்கும் திரும்பு'],
  [/^\/announcements\//, 'Back to the previous announcement', 'முந்தைய அறிவிப்புக்குத் திரும்பு'],
  [/^\/videos\/?$/, 'Back to all videos', 'அனைத்துக் காணொளிகளுக்கும் திரும்பு'],
  [/^\/videos\//, 'Back to the video', 'காணொளிக்குத் திரும்பு'],
  [/^\/initiatives\//, 'Back to the previous initiative', 'முந்தைய முன்னெடுப்புக்குத் திரும்பு'],
  [/^\/schemes\/?$/, 'Back to schemes', 'திட்டங்களுக்குத் திரும்பு'],
  [/^\/schemes\/find/, 'Back to the questions', 'கேள்விகளுக்குத் திரும்பு'],
  [/^\/schemes\/results/, 'Back to your schemes', 'உங்கள் திட்டங்களுக்குத் திரும்பு'],
  [/^\/schemes\/all/, 'Back to all schemes', 'அனைத்துத் திட்டங்களுக்கும் திரும்பு'],
  [/^\/training-registration/, 'Back to registration', 'பதிவுக்குத் திரும்பு'],
  [/^\/complaint/, 'Back to complaint', 'புகாருக்குத் திரும்பு'],
  [/^\/contact/, 'Back to contact', 'தொடர்புக்குத் திரும்பு'],
  [/^\/faq/, 'Back to questions', 'கேள்விகள் பக்கத்திற்குத் திரும்பு'],
  [/^\/privacy/, 'Back to privacy', 'தனியுரிமைக்குத் திரும்பு'],
  [/^\/terms/, 'Back to terms of use', 'பயன்பாட்டு விதிமுறைகளுக்குத் திரும்பு']
];

// The last different page before this one, or null when the reader came straight here.
// Steps inside one page (scheme questions, complaint tabs) are passed over in one go.
export function previous() {
  let n = at - 1;
  while (n >= 0 && entries[n]?.path === entries[at].path) n--;
  const e = entries[n];
  return e ? { url: e.url, steps: n - at, name: nameOf(e.path) } : null;
}
export const nameOf = path => names.find(([r]) => r.test(path))?.slice(1) || ['Back', 'திரும்பு'];

// useState whose value is still there when the reader comes back to the page, such as how many cards were open
export function useKept(name, start) {
  const [v, setV] = useState(() => here().kept[name] ?? start);
  const set = useCallback(x => { here().kept[name] = x; setV(x); }, [name]);
  return [v, set];
}
