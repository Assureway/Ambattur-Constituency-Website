// Rules shared by the complaint and training forms.
// cleanX: what may stay in the box while someone types or pastes. xOk: whether it is complete.

// Letters of any language (with the signs that Tamil letters need), spaces, dots, hyphens and apostrophes
export const cleanName = s => s.replace(/[^\p{L}\p{M}\u200c\u200d\s.'’-]/gu, '').replace(/\s/g, ' ');
export const nameOk = s => { const n = s.trim(); return n.length >= 2 && n.length <= 100 && /\p{L}/u.test(n) && cleanName(n) === n; };

// The 10 digits of an Indian mobile number. A country code in front, such as +91, is taken off
export const cleanPhone = s => {
  const x = s.replace(/[^\d+]/g, '');
  if (x === '+' || x === '+9') return x; // +91 is still being typed
  const d = x.replace(/^\+91/, '').replace(/\D/g, '').replace(/^0+/, '');
  return (d.length >= 12 ? d.replace(/^91/, '') : d).slice(0, 10);
};
export const phoneOk = s => /^[6-9]\d{9}$/.test(s);

// Ticket IDs look like AMB-RM-2026-7K4M9QX2; the last part never has 0, 1, I or O (see supabase/complaints.sql)
export const cleanTicket = s => s.replace(/[–—−]/g, '-').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20);
export const ticketOk = s => /^AMB-[A-Z]{2}-\d{4}-[2-9A-HJ-NP-Z]{8}$/.test(s);
