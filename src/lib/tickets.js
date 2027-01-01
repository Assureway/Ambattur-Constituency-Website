// The ticket IDs of complaints sent from this browser, newest first, so that a lost ID can be found again.
// Kept only on this device: [{ id, kind, at }]. No name, phone number or complaint text is kept.
const KEY = 'tickets', MOST = 50;

export function myTickets() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter(x => x && typeof x.id === 'string') : [];
  } catch { return []; }
}
const put = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} return list; };
export const keepTicket = (id, kind) => put([{ id, kind, at: Date.now() }, ...myTickets().filter(x => x.id !== id)].slice(0, MOST));
export const forgetTicket = id => put(myTickets().filter(x => x.id !== id));
