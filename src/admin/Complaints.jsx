import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { fmtDate } from '../lib/admin.js';
import { grievances, statuses, wards } from '../data/complaint.js';
import { cleanPhone, phoneOk } from '../lib/fields.js';

const order = statuses.map(s => s[0]);
const label = s => statuses.find(x => x[0] === s)?.[1][0] || s;
const kindLabel = { written: 'Written', voice: 'Voice', letter: 'Letter' };
const grievanceName = id => grievances.find(g => g.id === id)?.name[0] || id || '';

// Complaints are view-only here, so every one is shown as received
const current = () => 'received';

function Files({ files }) {
  const [urls, setUrls] = useState({});
  useEffect(() => {
    let live = true;
    if (!files.length) return;
    supabase.storage.from('complaints').createSignedUrls(files.map(f => f.path), 3600).then(({ data }) => {
      if (live && data) setUrls(Object.fromEntries(data.map(d => [d.path, d.signedUrl])));
    });
    return () => { live = false; };
  }, [files]);
  if (!files.length) return <p className="ad-muted">No files.</p>;
  return (
    <div className="ad-files">{files.map(f => {
      const u = urls[f.path];
      return (
        <figure key={f.path}>
          {!u ? <span className="ad-muted">Loading…</span>
            : f.type.startsWith('image/') ? <a href={u} target="_blank" rel="noopener"><img src={u} alt={f.name} /></a>
            : f.type.startsWith('audio/') ? <audio controls src={u} />
            : <video controls src={u} />}
          <figcaption>{f.is_voice ? 'Voice recording' : f.is_letter ? 'Letter page' : 'Photo'} · {f.name}</figcaption>
        </figure>
      );
    })}</div>
  );
}

// The only part of a complaint that can be changed: people ask the office to update their number (supabase/complaint-checks.sql)
function PhoneNumber({ c, onSaved }) {
  const [v, setV] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  if (v === null) return <>{c.phone ? <a href={'tel:' + c.phone}>{c.phone}</a> : '—'} <button type="button" className="ad-link" onClick={() => { setErr(''); setV(c.phone); }}>Change</button></>;
  const save = async e => {
    e.preventDefault();
    if (!phoneOk(v)) return setErr('Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.');
    setBusy(true);
    const { data, error } = await supabase.from('complaints').update({ phone: v }).eq('id', c.id).select('id');
    setBusy(false);
    if (error || !data.length) return setErr(error?.message || 'The number was not changed.');
    setV(null); onSaved();
  };
  return (
    <form className="ad-phone" onSubmit={save} noValidate>
      <input type="tel" value={v} autoFocus aria-label="New phone number" onChange={e => { setErr(''); setV(cleanPhone(e.target.value)); }} />
      <button className="ad-btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      <button type="button" className="ad-btn ghost" onClick={() => setV(null)}>Cancel</button>
      {err && <p className="ad-err" role="alert">{err}</p>}
    </form>
  );
}

function Detail({ id, onClose }) {
  const [c, setC] = useState(null), [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('complaints').select('*, complaint_updates(*), complaint_files(path,name,type,is_voice,is_letter)').eq('id', id).single();
    if (error) setErr(error.message); else setC(data);
  }, [id]);
  useEffect(() => { setC(null); setErr(''); load(); }, [id, load]);
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  if (!c) return <div className="ad-page"><button className="ad-backlink" onClick={onClose}>← Back to all complaints</button>{err ? <p className="ad-err">{err}</p> : <div className="ad-skel tall" />}</div>;

  const cur = current(c);
  const row = (k, v) => v ? <><dt>{k}</dt><dd>{v}</dd></> : null;
  return (
    <div className="ad-page">
      <button className="ad-backlink" onClick={onClose}>← Back to all complaints</button>
      <header className="ad-page-head">
        <h1>{c.ticket_id}</h1>
        <p><span className={'ad-pill st-' + cur}>{label(cur)}</span> <span className="ad-muted">{kindLabel[c.kind]} · received {fmtDate(c.created_at)}</span></p>
      </header>
      <div className="ad-page-grid">
        <div className="ad-card">
          <h2>Complaint</h2>
          <dl className="ad-dl">
            {row('Name', c.name)}
            <dt>Phone</dt><dd><PhoneNumber c={c} onSaved={load} /></dd>
            {row('Ward', c.ward)}
            {row('Street', c.street)}
            {row('Address', c.address)}
            {row('Type', grievanceName(c.grievance))}
            {row('Category', c.category)}
            {row('Subject', c.subject)}
            {row('Details', c.description)}
            {row('Letter text (read by the phone, may have mistakes)', c.letter_text)}
            {c.lat != null && row('Position', <a href={`https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lng}#map=18/${c.lat}/${c.lng}`} target="_blank" rel="noopener">Open on map</a>)}
          </dl>
          <h3>Files</h3>
          <Files files={c.complaint_files} />
        </div>
      </div>
    </div>
  );
}

export default function Complaints() {
  const [rows, setRows] = useState(null), [err, setErr] = useState('');
  const [sp, setSp] = useSearchParams();
  const f = { status: sp.get('status') || '', ward: sp.get('ward') || '', kind: sp.get('kind') || '', q: sp.get('q') || '' };
  const open = sp.get('open');
  const setF = (k, v) => setSp(p => { const n = new URLSearchParams(p); v ? n.set(k, v) : n.delete(k); return n; }, { replace: k !== 'open' });

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('complaints')
      .select('id, ticket_id, kind, name, phone, ward, street, grievance, subject, created_at, complaint_updates(status)')
      .order('created_at', { ascending: false }).limit(1000);
    if (error) setErr(error.message); else { setErr(''); setRows(data); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (rows || []).filter(c => {
    if (f.status && current(c) !== f.status) return false;
    if (f.ward && String(c.ward) !== f.ward) return false;
    if (f.kind && c.kind !== f.kind) return false;
    if (f.q) { const q = f.q.toLowerCase(); if (![c.ticket_id, c.name, c.phone, c.street, c.subject].some(x => (x || '').toLowerCase().includes(q))) return false; }
    return true;
  }), [rows, f.status, f.ward, f.kind, f.q]);

  if (open) return <Detail id={open} onClose={() => setF('open', '')} />;
  return (
    <div className="ad-split">
      <section>
        <h1>Complaints</h1>
        <div className="ad-filters">
          <input type="search" placeholder="Search ticket, name, phone, street" value={f.q} onChange={e => setF('q', e.target.value)} aria-label="Search" />
          <select value={f.ward} onChange={e => setF('ward', e.target.value)} aria-label="Ward"><option value="">All wards</option>{wards.map(w => <option key={w} value={w}>Ward {w}</option>)}</select>
          <select value={f.kind} onChange={e => setF('kind', e.target.value)} aria-label="How it was sent"><option value="">All kinds</option>{Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <button className="ad-btn ghost" onClick={load}>Refresh</button>
        </div>
        {err && <p className="ad-err">{err}</p>}
        {!rows ? <p className="ad-muted">Loading…</p> : <p className="ad-muted">{shown.length} of {rows.length} complaints</p>}
        {rows && (
          <table className="ad-table clickable">
            <thead><tr><th>Ticket</th><th>Received</th><th>Who</th><th>Ward</th><th>About</th><th>Step</th></tr></thead>
            <tbody>{shown.map(c => (
              <tr key={c.id} className={open === c.id ? 'on' : ''} onClick={() => setF('open', c.id)} tabIndex="0" onKeyDown={e => e.key === 'Enter' && setF('open', c.id)}>
                <td data-l="Ticket"><b>{c.ticket_id}</b></td>
                <td data-l="Received">{fmtDate(c.created_at)}</td>
                <td data-l="Who">{c.name || '—'}<br /><span className="ad-muted">{c.phone}</span></td>
                <td data-l="Ward">{c.ward ?? ''}</td>
                <td data-l="About">{c.subject || grievanceName(c.grievance) || kindLabel[c.kind]}</td>
                <td data-l="Step"><span className={'ad-pill st-' + current(c)}>{label(current(c))}</span></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
      
    </div>
  );
}
