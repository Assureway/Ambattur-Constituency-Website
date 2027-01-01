import { A } from '../lib/host.js';
import { useCallback, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { pic, slugify, uploadPhoto } from '../lib/admin.js';
import Icon from './Icons.jsx';

// Schemes have no photos, so they get a compact text card: a coloured icon for the kind, what the person gets, and small tags
const KIND_ICON = { money: 'coin', travel: 'bus', home: 'home', health: 'heart', study: 'book', work: 'work', papers: 'doc' };
function SchemeCard({ r, cfg, onEdit, onToggle, onDelete }) {
  const opt = k => Object.fromEntries(cfg.fields.find(f => f.k === k).options);
  const who = opt('who'), ages = opt('ages'), sits = opt('any_situations');
  const tags = [
    ...(r.all_people ? ['Everyone'] : []),
    ...(r.who ? [who[r.who] || r.who] : []),
    ...(r.age_min != null || r.age_max != null ? ['Ages ' + (r.age_min ?? 0) + (r.age_max != null ? ' to ' + r.age_max : '+')] : (r.ages || []).map(a => ages[a])),
    ...(r.any_situations || []).map(x => sits[x] || x)
  ];
  const shown = tags.slice(0, 4);
  return (
    <li className={'ad-ccard ad-scard k-' + String(r.kind).replace(/[^a-z0-9]/gi, '') + (r.published ? '' : ' is-draft')}>
      <div className="ad-sc-top">
        <span className="ad-kind"><Icon n={KIND_ICON[r.kind] || 'doc'} size={22} /></span>
        <span className="ad-kindname" />
        <span className={'ad-pill ' + (r.published ? 'is-on' : 'draft')}>{r.published ? 'Published' : 'Draft'}</span>
      </div>
      <div className="ad-cbody">
        <b>{r.name_en}</b>
        {r.gives_en && <span className="ad-gives">{r.gives_en}</span>}
        <div className="ad-tags">
          {shown.length ? shown.map(t => <span key={t}>{t}</span>) : <span>Anyone</span>}
          {tags.length > shown.length && <span>+{tags.length - shown.length} more</span>}
        </div>
      </div>
      <div className="ad-cactions">
        <button className="ad-btn sm ghost" onClick={onEdit}>Edit</button>
        <button className="ad-btn sm ghost" onClick={onToggle}>{r.published ? 'Unpublish' : 'Publish'}</button>
        <button className="ad-btn sm danger" onClick={onDelete} aria-label={'Delete ' + r.name_en}>Delete</button>
      </div>
    </li>
  );
}

// A picture that shows a placeholder instead of a broken-image icon when it cannot be loaded
export function Pic({ src, icon }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  return src && !bad ? <img src={pic(src)} alt="" loading="lazy" onError={() => setBad(true)} /> : <span className="ad-nopic"><Icon n={icon} size={30} /></span>;
}

// A picture for a card: its own photo, else the first of its photos, else the YouTube thumbnail
const thumb = r => {
  const own = r.image_url || r.photos?.[0];
  if (own) return own;
  const yt = /(?:youtu\.be\/|v=)([\w-]{11})/.exec(r.url || '')?.[1];
  return yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null;
};

const T = (k, label, extra) => ({ k, label, type: 'text', ...extra });
const both = (k, label, type = 'text', req = false) => [
  { k: k + '_en', label: label + ' (English)', type, required: req },
  { k: k + '_ta', label: label + ' (Tamil)', type, required: req }
];

// What each kind of content has. Names match the tables in supabase/schema.sql
export const sections = {
  announcements: {
    label: 'Announcements', icon: 'megaphone', table: 'announcements', order: ['date', false], blank: { type: 'infra', focus: '50% 50%' },
    listTitle: 'title_en', listMeta: r => `${r.date} · ${r.type}`,
    fields: [
      { k: 'type', label: 'Type', type: 'select', required: true, options: [['infra', 'Infrastructure'], ['util', 'Public utilities'], ['health', 'Health'], ['education', 'Education'], ['community', 'Community']] },
      { k: 'date', label: 'Date', type: 'date', required: true },
      ...both('title', 'Title', 'text', true), ...both('text', 'Text', 'area', true),
      { k: 'image_url', label: 'Photo', type: 'image' }
    ]
  },
  videos: {
    label: 'Videos', icon: 'video', table: 'videos', order: ['sort', true], blank: { type: 'speech', sort: 0 }, addLast: true, // a new video goes after the others
    listTitle: 'title_en', listMeta: r => `${r.type === 'speech' ? 'Interview' : 'Event'}${r.date ? ' · ' + r.date : ''}`,
    fields: [
      { k: 'type', label: 'Kind', type: 'choice', required: true, hint: 'Shown on the video card and its page on the website', options: [['speech', 'Interview'], ['event', 'Event']] },
      { k: 'date', label: 'Date', type: 'date' },
      { k: 'url', label: 'Video link', type: 'text', hint: 'YouTube or other link' },
      ...both('title', 'Title', 'text', true), ...both('text', 'Description', 'area'),
      { k: 'image_url', label: 'Cover photo', type: 'image' },
      { k: 'small_cover', label: 'Use the smaller YouTube thumbnail', type: 'check', hint: 'Tick if the large thumbnail shows black bars' },
      { k: 'sort', label: 'Order (smaller comes first)', type: 'number' }
    ]
  },
  banner: {
    label: 'Home photos', icon: 'camera', table: 'banner_photos', order: ['sort', true], blank: { kind: 'person', sort: 0, tall: false, zoom: false },
    listTitle: 'label', titleOf: r => r.kind === 'person' ? 'Photo of the MLA and leaders' : 'Photo of the area', listMeta: r => 'Order ' + r.sort,
    fields: [
      { k: 'image_url', label: 'Photo', type: 'image', required: true, hint: 'A wide photo, at least 1600 pixels across, looks best' },
      { k: 'kind', label: 'Shows', type: 'choice', required: true, hint: 'The banner shows one photo of the MLA and leaders, then one of the area, and so on', options: [['person', 'MLA and leaders'], ['place', 'The area']] },
      { k: 'tall', label: 'This is an upright photo', type: 'check', hint: 'Tick if the photo is taller than it is wide' },
      { k: 'zoom', label: 'Zoom in to hide a white border', type: 'check' },
      { k: 'sort', label: 'Order (smaller comes first)', type: 'number' }
    ]
  },
  upcoming: {
    label: 'Upcoming initiatives', icon: 'target', table: 'upcoming_initiatives', order: ['sort', true], blank: { sort: 0, photos: [] },
    listTitle: 'title_en', listMeta: r => `Order ${r.sort}`,
    fields: [
      ...both('title', 'Title', 'text', true), ...both('value', 'Benefit line', 'area'),
      { k: 'photos', label: 'Photos', type: 'photos' },
      T('register', 'Register page', { hint: 'Optional, for example /training-registration' }),
      { k: 'sort', label: 'Order (smaller comes first)', type: 'number' }
    ]
  },
  schemes: {
    label: 'Schemes', icon: 'doc', textCards: true, table: 'schemes', order: ['sort', true], blank: { kind: 'money', sort: 0, ages: [], any_situations: [], papers_en: [], papers_ta: [], all_people: false },
    listTitle: 'name_en', listMeta: r => `${r.kind}${r.who ? ' · ' + r.who : ''}${r.all_people ? ' · everyone' : ''}`,
    fields: [
      ...both('name', 'Scheme name', 'text', true), ...both('gives', 'What the person gets'), ...both('text', 'About the scheme', 'area'),
      { k: 'kind', label: 'Kind', type: 'selectother', hint: 'Pick one, or choose Other and type your own. The website shows a plain icon for a kind it does not know.', required: true, options: [['money', 'Money'], ['travel', 'Travel'], ['home', 'Home'], ['health', 'Health'], ['study', 'Study'], ['work', 'Work'], ['papers', 'Certificates']] },
      { k: 'url', label: 'Official website', type: 'text', hint: 'The page where people apply' },
      { k: 'all_people', label: 'Show for everyone', type: 'check', hint: 'Tick for schemes that are useful to anyone, like certificates. It is then not matched to the answers.' },
      { k: 'who', label: 'Who it is for', type: 'selectother', hint: 'Choose Other to type another group, such as children. The finder on the website only asks about women and men, so a typed group is listed under All schemes but is not picked by the finder.', emptyIsNull: true, options: [['', 'Anyone'], ['woman', 'Women and girls'], ['man', 'Men and boys']] },
      { k: 'ages', label: 'Ages', type: 'multi', emptyIsNull: true, hint: 'Leave all unticked for any age', options: [['child', 'Under 18'], ['young', '18 to 29'], ['adult', '30 to 59'], ['senior', '60 and above']] },
      { k: 'my', label: 'myScheme page name (optional)', type: 'text', emptyIsNull: true, hint: 'The last part of the scheme\'s address on myscheme.gov.in, for example pm-svanidhi. When set, the website links to it first and to the official website second.' },
      { k: 'age_range', label: 'Exact age range (optional)', type: 'agerange', hint: 'For a range that is not one of the groups above, such as 21 to 40. The groups it touches are ticked for you, so the website finder still shows the scheme to them.' },
      { k: 'any_situations', label: 'Situations (at least one)', type: 'multi', other: true, emptyIsNull: true, hint: 'Shown to people in any one of these. Leave all unticked for no condition. Use the box to add your own; the website finder only offers the ticked list, so your own are not picked by it.', options: [['working', 'Working or employed'], ['student', 'Studying'], ['jobless', 'Looking for work'], ['business', 'Own business or shop'], ['vendor', 'Street vendor'], ['craft', 'Craft or tool work'], ['daily', 'Daily wage or gig work'], ['farmer', 'Farming on own land'], ['pregnant', 'Expecting a baby or new mother'], ['disabled', 'Living with a disability'], ['nohome', 'Family has no house of its own']] },
      { k: 'papers_en', label: 'Papers needed (English)', type: 'lines', hint: 'One paper per line' },
      { k: 'papers_ta', label: 'Papers needed (Tamil)', type: 'lines', hint: 'Same papers, same order, one per line' },
      { k: 'sort', label: 'Order (smaller comes first)', type: 'number' }
    ]
  },
  initiatives: {
    label: 'Initiatives', icon: 'target', table: 'initiatives', order: ['sort', true], blank: { sort: 0, photos: [] },
    listTitle: 'title_en', listMeta: r => `Order ${r.sort}`,
    fields: [
      ...both('title', 'Title', 'text', true), ...both('aim', 'Aim', 'area'), ...both('progress', 'Progress', 'area'),
      { k: 'image_url', label: 'Main photo', type: 'image' },
      { k: 'photos', label: 'More photos', type: 'photos' },
      { k: 'sort', label: 'Order (smaller comes first)', type: 'number' }
    ]
  }
};

// Every section except the upcoming cards (which have no page of their own) can carry extra details
for (const k of ['announcements', 'videos', 'schemes', 'initiatives']) {
  sections[k].fields.push({ k: 'extras', label: 'Extra details', type: 'extras', hint: 'Anything else to show on the item\'s page, such as a last date, a helpline or a link. Rows with no label or value are dropped when you save.' });
}

// One item per line, in a box that keeps the lines as you type them
function Lines({ id, value, onChange }) {
  const [text, setText] = useState((value || []).join('\n'));
  return <textarea id={id} rows="5" value={text} onChange={e => { setText(e.target.value); onChange(e.target.value.split('\n').map(x => x.trim()).filter(Boolean)); }} />;
}

// Extra label + value rows. Each row has a type (text, date, link or photo) and English / Tamil text
const XTYPES = [['text', 'Text'], ['date', 'Date'], ['link', 'Link'], ['photo', 'Photo']];
function Extras({ value, onChange }) {
  const list = Array.isArray(value) ? value : [];
  const [busy, setBusy] = useState(-1), [err, setErr] = useState('');
  const put = (n, k, v) => onChange(list.map((x, j) => j === n ? { ...x, [k]: v } : x));
  const pick = async (n, file) => {
    if (!file) return;
    setBusy(n); setErr('');
    try { put(n, 'value_en', await uploadPhoto(file)); } catch (e) { setErr(e.message || 'Upload failed'); }
    setBusy(-1);
  };
  return (
    <div className="ad-extras">
      {list.map((x, n) => (
        <div key={n} className="ad-xrow">
          <div className="ad-xtop">
            <select aria-label="Type" value={x.type || 'text'} onChange={e => put(n, 'type', e.target.value)}>{XTYPES.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
            <button type="button" className="ad-link" onClick={() => onChange(list.filter((_, j) => j !== n))}>Remove</button>
          </div>
          <input placeholder="Label (English), e.g. Last date" value={x.label_en || ''} onChange={e => put(n, 'label_en', e.target.value)} />
          <input placeholder="Label (Tamil)" value={x.label_ta || ''} onChange={e => put(n, 'label_ta', e.target.value)} />
          {x.type === 'photo' ? (
            <div className="ad-image">
              {x.value_en && <img src={pic(x.value_en)} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />}
              <input type="file" accept="image/*" aria-label="Upload a photo" onChange={e => pick(n, e.target.files[0])} />
              {busy === n && <span className="ad-muted">Uploading…</span>}
            </div>
          ) : x.type === 'date' ? <input type="date" aria-label="Date" value={x.value_en || ''} onChange={e => { put(n, 'value_en', e.target.value); }} />
          : x.type === 'link' ? <input type="url" placeholder="https://…" value={x.value_en || ''} onChange={e => put(n, 'value_en', e.target.value)} />
          : <><input placeholder="Value (English)" value={x.value_en || ''} onChange={e => put(n, 'value_en', e.target.value)} /><input placeholder="Value (Tamil)" value={x.value_ta || ''} onChange={e => put(n, 'value_ta', e.target.value)} /></>}
        </div>
      ))}
      {err && <small className="ad-err">{err}</small>}
      <button type="button" className="ad-btn sm ghost" onClick={() => onChange([...list, { type: 'text', label_en: '', label_ta: '', value_en: '', value_ta: '' }])}>+ Add a detail</button>
    </div>
  );
}

// An exact age range. It also ticks the age groups the range touches, because the website finder works with those groups
const AGE_GROUPS = [['child', 0, 17], ['young', 18, 29], ['adult', 30, 59], ['senior', 60, 150]];
function AgeRange({ row, set }) {
  const change = (k, raw) => {
    const v = raw === '' ? '' : Math.max(0, Math.min(120, Number(raw)));
    const lo = k === 'age_min' ? v : row.age_min, hi = k === 'age_max' ? v : row.age_max;
    set(k, v);
    if (lo !== '' && lo != null || hi !== '' && hi != null) {
      const a = lo === '' || lo == null ? 0 : lo, b = hi === '' || hi == null ? 150 : hi;
      set('ages', AGE_GROUPS.filter(([, x, y]) => a <= y && b >= x).map(g => g[0]));
    }
  };
  return (
    <div className="ad-agerange">
      <label>From <input type="number" min="0" max="120" placeholder="any" value={row.age_min ?? ''} onChange={e => change('age_min', e.target.value)} /></label>
      <label>To <input type="number" min="0" max="120" placeholder="any" value={row.age_max ?? ''} onChange={e => change('age_max', e.target.value)} /></label>
      {(row.age_min != null && row.age_min !== '' || row.age_max != null && row.age_max !== '') && <button type="button" className="ad-link" onClick={() => { set('age_min', ''); set('age_max', ''); }}>Clear range</button>}
    </div>
  );
}

// Items typed by the admin that are not in the ticked list
function OwnItems({ list, onAdd, onRemove }) {
  const [text, setText] = useState('');
  const add = () => { const x = text.trim().toLowerCase(); if (x && !list.includes(x)) onAdd(x); setText(''); };
  return (
    <div className="ad-own">
      {list.length > 0 && <div className="ad-tags">{list.map(x => <span key={x}>{x} <button type="button" className="ad-link" onClick={() => onRemove(x)} aria-label={'Remove ' + x}>×</button></span>)}</div>}
      <div className="ad-ownadd">
        <input type="text" placeholder="Other: type your own" aria-label="Add your own" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" className="ad-btn sm ghost" onClick={add}>Add</button>
      </div>
    </div>
  );
}

function Field({ f, row, set }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const v = row[f.k] ?? '';
  const [other, setOther] = useState(f.type === 'selectother' && !!v && !(f.options || []).some(o => o[0] === v));
  const upload = async (file, then) => {
    if (!file) return;
    setBusy(true); setErr('');
    try { then(await uploadPhoto(file)); } catch (e) { setErr(e.message || 'Upload failed'); }
    setBusy(false);
  };
  const id = 'f-' + f.k;
  return (
    <div className="ad-field">
      <label htmlFor={id}>{f.label}{f.required && <em> *</em>}</label>
      {f.type === 'agerange' ? <AgeRange row={row} set={set} />
        : f.type === 'extras' ? <Extras value={row[f.k]} onChange={v => set(f.k, v)} />
        : f.type === 'lines' ? <Lines id={id} value={row[f.k]} onChange={v => set(f.k, v)} />
        : f.type === 'multi' ? (
          <div className="ad-multi">
            {f.options.map(([a, b]) => { const on = row[f.k] || []; return <label key={a} className="ad-checkrow"><input type="checkbox" checked={on.includes(a)} onChange={e => set(f.k, e.target.checked ? [...on, a] : on.filter(x => x !== a))} /> {b}</label>; })}
            {f.other && <OwnItems list={(row[f.k] || []).filter(x => !f.options.some(o => o[0] === x))} onAdd={x => set(f.k, [...(row[f.k] || []), x])} onRemove={x => set(f.k, (row[f.k] || []).filter(y => y !== x))} />}
          </div>
        )
        : f.type === 'check' ? <label className="ad-checkrow"><input id={id} type="checkbox" checked={!!row[f.k]} onChange={e => set(f.k, e.target.checked)} /> Yes</label>
        : f.type === 'area' ? <textarea id={id} rows="4" value={v} onChange={e => set(f.k, e.target.value)} />
        : f.type === 'selectother' ? (
          <div className="ad-other">
            <select id={id} value={other ? '__other' : v} onChange={e => { if (e.target.value === '__other') { setOther(true); set(f.k, ''); } else { setOther(false); set(f.k, e.target.value); } }}>
              {f.options.map(([a, b]) => <option key={a} value={a}>{b}</option>)}<option value="__other">Other (type your own)</option>
            </select>
            {other && <input type="text" placeholder={'Type it here' + (f.k === 'kind' ? ', e.g. farming' : ', e.g. children')} aria-label="Other kind" value={v} onChange={e => set(f.k, e.target.value.toLowerCase())} />}
          </div>
        )
        : f.type === 'choice' ? <div className="ad-choice" role="group" aria-label={f.label}>{f.options.map(([a, b]) => <button type="button" key={a} aria-pressed={v === a} onClick={() => set(f.k, a)}>{b}</button>)}</div>
        : f.type === 'select' ? <select id={id} value={v} onChange={e => set(f.k, e.target.value)}>{f.options.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
        : f.type === 'image' ? (
          <div className="ad-image">
            {v && <img src={pic(v)} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />}
            <input id={id} type="file" accept="image/*" aria-label="Upload a photo" onChange={e => upload(e.target.files[0], u => set(f.k, u))} />
            {busy && <span className="ad-muted">Uploading…</span>}
            {v && <button type="button" className="ad-link" onClick={() => set(f.k, '')}>Remove photo</button>}
          </div>
        ) : f.type === 'photos' ? (
          <div className="ad-image">
            <div className="ad-thumbs">{(row.photos || []).map((p, n) => (
              <figure key={p + n}><img src={pic(p, 240)} alt="" /><button type="button" className="ad-link" onClick={() => set('photos', row.photos.filter((_, j) => j !== n))}>Remove</button></figure>
            ))}</div>
            <input type="file" accept="image/*" aria-label="Add a photo" onChange={e => upload(e.target.files[0], u => set('photos', [...(row.photos || []), u]))} />
            {busy && <span className="ad-muted">Uploading…</span>}
          </div>
        ) : <input id={id} type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} value={v} onChange={e => set(f.k, e.target.value)} />}
      {f.hint && <small className="ad-muted">{f.hint}</small>}
      {err && <small className="ad-err">{err}</small>}
    </div>
  );
}

export function Editor({ cfg, row: start, onDone }) {
  const [row, setRow] = useState(start), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const set = (k, v) => setRow(r => ({ ...r, [k]: v }));
  const save = async e => {
    e.preventDefault(); setErr('');
    for (const f of cfg.fields) if (f.required && !String(row[f.k] ?? '').trim()) return setErr(`${f.label} is required.`);
    setBusy(true);
    const out = { ...row };
    delete out.id; delete out.created_at;
    out.slug = (out.slug || slugify(out.title_en || out.label) || 'item-' + Date.now()).trim();
    if (cfg.table === 'schemes') for (const k of ['age_min', 'age_max']) out[k] = out[k] === '' || out[k] == null ? null : Number(out[k]);
    for (const f of cfg.fields) if (f.type === 'selectother') out[f.k] = String(out[f.k] || '').trim().toLowerCase();
    if (Array.isArray(out.extras)) out.extras = out.extras.filter(x => x.label_en?.trim() && x.value_en?.trim());
    for (const f of cfg.fields) {
      if (f.type === 'date' && !out[f.k]) out[f.k] = null;
      if (f.type === 'number') out[f.k] = out[f.k] === '' || out[f.k] == null ? 0 : Number(out[f.k]);
      if (f.type === 'image' && !out[f.k]) out[f.k] = null;
      if (f.emptyIsNull && (!out[f.k] || out[f.k].length === 0)) out[f.k] = null;
    }
    // The web address is made from the title and never shown. If another item already has it, a short number is added
    let { error } = row.id ? await supabase.from(cfg.table).update(out).eq('id', row.id) : await supabase.from(cfg.table).insert(out);
    if (!row.id && error && /duplicate key/.test(error.message)) {
      ({ error } = await supabase.from(cfg.table).insert({ ...out, slug: out.slug + '-' + Date.now().toString(36).slice(-4) }));
    }
    setBusy(false);
    if (error) return setErr(error.message);
    onDone();
  };
  return (
    <form className="ad-card ad-form" onSubmit={save}>
      <h2>{row.id ? 'Edit' : 'Add'} {cfg.label.toLowerCase().replace(/s$/, '')}</h2>
      {cfg.fields.map(f => <Field key={f.k} f={f} row={row} set={set} />)}
      <label className="ad-check"><input type="checkbox" checked={!!row.published} onChange={e => set('published', e.target.checked)} /> Published (visible on the website)</label>
      {err && <p className="ad-err" role="alert">{err}</p>}
      <div className="ad-actions">
        <button className="ad-btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="ad-btn ghost" onClick={() => onDone(true)}>Cancel</button>
      </div>
    </form>
  );
}

export default function Content() {
  const { section } = useParams();
  const cfg = sections[section];
  const [rows, setRows] = useState(null), [edit, setEdit] = useState(null), [err, setErr] = useState(''), [show, setShow] = useState('all'), [q, setQ] = useState('');
  const load = useCallback(async () => {
    if (!cfg) return;
    setRows(null);
    const { data, error } = await supabase.from(cfg.table).select('*').order(cfg.order[0], { ascending: cfg.order[1] });
    if (error) setErr(error.message); else { setErr(''); setRows(data); }
  }, [cfg]);
  useEffect(() => { setEdit(null); setShow('all'); setQ(''); load(); }, [section, load]);
  if (!cfg) return <Navigate to={A()} replace />;
  const title = r => cfg.titleOf ? cfg.titleOf(r) : r[cfg.listTitle];

  const toggle = async r => {
    const { error } = await supabase.from(cfg.table).update({ published: !r.published }).eq('id', r.id);
    if (error) setErr(error.message); else load();
  };
  // A video copied from YouTube is taken off the website rather than deleted, or the next sync would copy it back
  const fromYT = r => cfg.table === 'videos' && String(r.slug).startsWith('yt-');
  const del = async r => {
    if (fromYT(r)) {
      if (!confirm(`Remove "${title(r)}" from the website? It stays on YouTube, and you can publish it again from Drafts.`)) return;
      const { error } = await supabase.from(cfg.table).update({ published: false }).eq('id', r.id);
      return error ? setErr(error.message) : load();
    }
    if (!confirm(`Delete "${title(r)}"? This cannot be undone.`)) return;
    const { error } = await supabase.from(cfg.table).delete().eq('id', r.id);
    if (error) setErr(error.message); else load();
  };

  if (edit) return <Editor cfg={cfg} row={edit} key={edit.id || 'new'} onDone={cancelled => { setEdit(null); if (!cancelled) load(); }} />;
  return (
    <>
      <div className="ad-head"><h1>{cfg.label}</h1><button className="ad-btn" onClick={() => setEdit({ ...cfg.blank, ...(cfg.addLast && { sort: Math.max(-1, ...(rows || []).map(r => r.sort ?? 0)) + 1 }), published: false })}>Add new</button></div>
      {err && <p className="ad-err">{err}</p>}
      {rows && rows.length > 0 && cfg.textCards && <input type="search" className="ad-search" placeholder="Search by name" aria-label="Search" value={q} onChange={e => setQ(e.target.value)} />}
      {rows && rows.length > 0 && (
        <div className="ad-tabs" role="group" aria-label="Show">
          {[['all', 'All', rows.length], ['pub', 'Published', rows.filter(r => r.published).length], ['draft', 'Drafts', rows.filter(r => !r.published).length]].map(([k, t, n]) => (
            <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{t} <span>{n}</span></button>
          ))}
        </div>
      )}
      {!rows ? <div className="ad-cards">{[0, 1, 2].map(n => <div key={n} className="ad-skel tall" />)}</div> : rows.length === 0 ? <p className="ad-muted">Nothing here yet. Use “Add new” to create the first one.</p> : (
        <ul className="ad-cards">
          {rows.filter(r => (show === 'all' || (show === 'pub') === !!r.published) && (!q || (r[cfg.listTitle] || '').toLowerCase().includes(q.toLowerCase()))).map(r => {
            if (cfg.textCards) return <SchemeCard key={r.id} r={r} cfg={cfg} onEdit={() => setEdit(r)} onToggle={() => toggle(r)} onDelete={() => del(r)} />;
            const pic = thumb(r);
            return (
              <li key={r.id} className={'ad-ccard' + (r.published ? '' : ' is-draft')}>
                <button className="ad-cthumb" onClick={() => setEdit(r)} aria-label={'Edit ' + title(r)}>
                  <Pic src={pic} icon={cfg.icon} />
                  <span className={'ad-pill ' + (r.published ? 'is-on' : 'draft')}>{r.published ? 'Published' : 'Draft'}</span>
                </button>
                <div className="ad-cbody">
                  <b>{title(r)}</b>
                  <small>{cfg.listMeta(r)}</small>
                </div>
                <div className="ad-cactions">
                  <button className="ad-btn sm ghost" onClick={() => setEdit(r)}>Edit</button>
                  <button className="ad-btn sm ghost" onClick={() => toggle(r)}>{r.published ? 'Unpublish' : 'Publish'}</button>
                  <button className="ad-btn sm danger" onClick={() => del(r)} aria-label={'Delete ' + title(r)}>{fromYT(r) ? 'Remove' : 'Delete'}</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
