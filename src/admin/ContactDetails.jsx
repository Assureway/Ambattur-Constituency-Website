import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { helplines as localLines, office as localOffice } from '../data/contact.js';

// The office details and the important numbers shown on the Contact page and in the footer
const fromLocal = () => ({
  address_en: localOffice.address[0], address_ta: localOffice.address[1], phone: localOffice.phone, email: localOffice.email,
  hours_en: localOffice.hours[0], hours_ta: localOffice.hours[1],
  helplines: localLines.map(g => ({ title_en: g.title[0], title_ta: g.title[1], urgent: !!g.urgent, items: g.items.map(x => ({ name_en: x.name[0], name_ta: x.name[1], note_en: x.note?.[0] || '', note_ta: x.note?.[1] || '', phone: x.phone })) }))
});
const move = (list, n, d) => { const m = n + d; if (m < 0 || m >= list.length) return list; const c = [...list]; [c[n], c[m]] = [c[m], c[n]]; return c; };

export default function ContactDetails() {
  const [v, setV] = useState(null), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  useEffect(() => {
    supabase.from('contact_info').select('*').eq('id', 1).maybeSingle().then(({ data, error }) => {
      if (error) setMsg(/relation|does not exist|schema cache/.test(error.message) ? 'The contact table is not set up yet: run supabase/admin-contact.sql in the Supabase SQL editor.' : error.message);
      setSaved(!!data); setV(data ? { ...data, helplines: Array.isArray(data.helplines) ? data.helplines : [] } : fromLocal());
    });
  }, []);
  if (!v) return <div className="ad-skel tall" />;
  const set = (k, x) => setV(o => ({ ...o, [k]: x }));
  const group = (g, patch) => set('helplines', v.helplines.map((y, j) => j === g ? { ...y, ...patch } : y));
  const item = (g, n, patch) => group(g, { items: v.helplines[g].items.map((y, j) => j === n ? { ...y, ...patch } : y) });
  const save = async e => {
    e.preventDefault(); setBusy(true); setMsg('');
    const clean = v.helplines.map(g => ({ ...g, items: g.items.filter(x => x.name_en.trim() && x.phone.trim()) })).filter(g => g.title_en.trim() && g.items.length);
    const { error } = await supabase.from('contact_info').upsert({ id: 1, address_en: v.address_en, address_ta: v.address_ta || v.address_en, phone: v.phone.trim(), email: v.email.trim(), hours_en: v.hours_en, hours_ta: v.hours_ta || v.hours_en, helplines: clean, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) return setMsg(error.message);
    setV(o => ({ ...o, helplines: clean })); setSaved(true); setMsg('Saved. The Contact page and the footer now show these details.');
  };
  return (
    <>
      <div className="ad-head"><h1>Contact details</h1></div>
      {!saved && !/not set up/.test(msg) && <p className="ad-note">These are the details the website shows today. Press Save once to start managing them here.</p>}
      <form className="ad-card ad-form wide" onSubmit={save}>
        <h2>Constituency office</h2>
        <div className="ad-field"><label htmlFor="c-ae">Address (English)</label><textarea id="c-ae" rows="3" value={v.address_en} onChange={e => set('address_en', e.target.value)} /></div>
        <div className="ad-field"><label htmlFor="c-at">Address (Tamil)</label><textarea id="c-at" rows="3" value={v.address_ta} onChange={e => set('address_ta', e.target.value)} /></div>
        <div className="ad-field"><label htmlFor="c-p">Phone</label><input id="c-p" value={v.phone} onChange={e => set('phone', e.target.value)} /></div>
        <div className="ad-field"><label htmlFor="c-m">Email</label><input id="c-m" type="email" value={v.email} onChange={e => set('email', e.target.value)} /></div>
        <div className="ad-field"><label htmlFor="c-he">Hours (English)</label><input id="c-he" value={v.hours_en} onChange={e => set('hours_en', e.target.value)} /></div>
        <div className="ad-field"><label htmlFor="c-ht">Hours (Tamil)</label><input id="c-ht" value={v.hours_ta} onChange={e => set('hours_ta', e.target.value)} /></div>

        <h2 className="ad-h2gap">Important numbers</h2>
        <p className="ad-muted">Groups of phone numbers shown on the Contact page. An empty row is dropped when you save.</p>
        {v.helplines.map((g, gi) => (
          <fieldset key={gi} className="ad-group">
            <div className="ad-xtop">
              <b>Group {gi + 1}</b>
              <span className="ad-rowbtns">
                <button type="button" className="ad-link" onClick={() => set('helplines', move(v.helplines, gi, -1))} aria-label="Move group up">Up</button>
                <button type="button" className="ad-link" onClick={() => set('helplines', move(v.helplines, gi, 1))} aria-label="Move group down">Down</button>
                <button type="button" className="ad-link" onClick={() => confirm('Remove this whole group?') && set('helplines', v.helplines.filter((_, j) => j !== gi))}>Remove group</button>
              </span>
            </div>
            <div className="ad-two"><input placeholder="Group title (English)" value={g.title_en} onChange={e => group(gi, { title_en: e.target.value })} /><input placeholder="Group title (Tamil)" value={g.title_ta} onChange={e => group(gi, { title_ta: e.target.value })} /></div>
            <label className="ad-checkrow"><input type="checkbox" checked={!!g.urgent} onChange={e => group(gi, { urgent: e.target.checked })} /> Highlight as urgent (emergency numbers)</label>
            {g.items.map((x, n) => (
              <div key={n} className="ad-xrow">
                <div className="ad-xtop"><b>{x.name_en || 'New number'}</b>
                  <span className="ad-rowbtns">
                    <button type="button" className="ad-link" onClick={() => group(gi, { items: move(g.items, n, -1) })} aria-label="Move up">Up</button>
                    <button type="button" className="ad-link" onClick={() => group(gi, { items: move(g.items, n, 1) })} aria-label="Move down">Down</button>
                    <button type="button" className="ad-link" onClick={() => group(gi, { items: g.items.filter((_, j) => j !== n) })}>Remove</button>
                  </span>
                </div>
                <div className="ad-two"><input placeholder="Name (English)" value={x.name_en} onChange={e => item(gi, n, { name_en: e.target.value })} /><input placeholder="Name (Tamil)" value={x.name_ta} onChange={e => item(gi, n, { name_ta: e.target.value })} /></div>
                <div className="ad-two"><input placeholder="Note (English), optional" value={x.note_en} onChange={e => item(gi, n, { note_en: e.target.value })} /><input placeholder="Note (Tamil), optional" value={x.note_ta} onChange={e => item(gi, n, { note_ta: e.target.value })} /></div>
                <input placeholder="Phone number" value={x.phone} onChange={e => item(gi, n, { phone: e.target.value })} />
              </div>
            ))}
            <button type="button" className="ad-btn small ghost" onClick={() => group(gi, { items: [...g.items, { name_en: '', name_ta: '', note_en: '', note_ta: '', phone: '' }] })}>+ Add a number</button>
          </fieldset>
        ))}
        <button type="button" className="ad-btn small ghost" onClick={() => set('helplines', [...v.helplines, { title_en: '', title_ta: '', urgent: false, items: [{ name_en: '', name_ta: '', note_en: '', note_ta: '', phone: '' }] }])}>+ Add a group</button>

        {msg && <p className={/Saved/.test(msg) ? 'ad-muted' : 'ad-err'} role="status">{msg}</p>}
        <div className="ad-actions"><button className="ad-btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
      </form>
    </>
  );
}
