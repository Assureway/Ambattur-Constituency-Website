import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { uploadPhoto } from '../lib/admin.js';
import Icon from './Icons.jsx';
import { Editor, Pic, sections } from './Content.jsx';
import TokenCard from './Instagram.jsx';
import { tokenStatus, useTokenDate } from '../lib/admin.js';
import { PostCard, PostEditor, first, joinPosts, setHidden as hide } from './InstagramPosts.jsx';

// The website's announcements are the government's Instagram posts plus the ones added here.
// An Instagram post can have its text or banner changed, or be taken off the website. Those changes are kept in
// instagram_edits, because the sync rewrites the posts themselves every 30 minutes.
const cfg = sections.announcements;
const fmtDate = d => d ? new Date(d + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export default function Announcements() {
  const token = useTokenDate(), ts = tokenStatus(token.value);
  const [own, setOwn] = useState(null), [posts, setPosts] = useState(null), [edits, setEdits] = useState({});
  const [edit, setEdit] = useState(null), [err, setErr] = useState(''), [show, setShow] = useState('all');
  const load = useCallback(async () => {
    const [a, p, e] = await Promise.all([
      supabase.from('announcements').select('*').order('date', { ascending: false }),
      supabase.from('instagram_posts').select('*').order('posted_at', { ascending: false }).limit(100),
      supabase.from('instagram_edits').select('*')
    ]);
    const bad = a.error || p.error;
    setErr(bad ? bad.message : e.error ? 'The Instagram edits table is not set up yet: run supabase/admin-announcements.sql in the Supabase SQL editor.' : '');
    setOwn(a.data || []); setPosts(p.data || []);
    setEdits(Object.fromEntries((e.data || []).map(x => [x.post_id, x])));
  }, []);
  useEffect(() => { load(); }, [load]);

  const setHidden = async (id, hidden) => { const m = await hide(edits, id, hidden); m ? setErr(m) : load(); };
  const toggle = async r => {
    const { error } = await supabase.from('announcements').update({ published: !r.published }).eq('id', r.id);
    if (error) setErr(error.message); else load();
  };
  const del = async r => {
    if (!confirm(`Delete "${r.title_en}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('announcements').delete().eq('id', r.id);
    if (error) setErr(error.message); else load();
  };

  if (edit?.ig) return <PostEditor post={edit.ig} key={edit.ig.id} onDone={cancelled => { setEdit(null); if (!cancelled) load(); }} />;
  if (edit?.own) return <Editor cfg={cfg} row={edit.own} key={edit.own.id || 'new'} onDone={cancelled => { setEdit(null); if (!cancelled) load(); }} />;

  const items = !own || !posts ? null : [
    ...joinPosts(posts, edits),
    ...own.map(r => ({ src: 'own', id: r.id, date: r.date, hidden: !r.published, title: r.title_en, image: r.image_url, row: r }))
  ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const count = f => items.filter(f).length;
  const tabs = items && [['all', 'All', count(x => !x.hidden || x.src === 'own')], ['ig', 'Instagram', count(x => x.src === 'ig' && !x.hidden)], ['own', 'Added here', count(x => x.src === 'own')], ['off', 'Removed', count(x => x.src === 'ig' && x.hidden)]];
  const list = items && items.filter(x => show === 'all' ? (!x.hidden || x.src === 'own') : show === 'ig' ? x.src === 'ig' && !x.hidden : show === 'own' ? x.src === 'own' : x.src === 'ig' && x.hidden);

  return (
    <>
      <div className="ad-head"><h1>Announcements</h1><button className="ad-btn" onClick={() => setEdit({ own: { ...cfg.blank, published: false } })}>Add new</button></div>
      <p className="ad-note">The website shows the government's Instagram posts together with the announcements you add here, newest first. You can change the text or banner of an Instagram post, or remove it from the website. Removing does not delete it on Instagram.</p>
      {err && <p className="ad-err">{err}</p>}
      <details className={'ad-card ad-acc ad-tokenbox ' + ts.level} open={ts.level !== 'ok' && ts.level !== undefined}>
        <summary>Instagram connection · {ts.days === null ? 'renewal date not recorded' : ts.left <= 0 ? 'token expired' : `token has ${ts.left} day${ts.left === 1 ? '' : 's'} left`}</summary>
        <div className="ad-tokeninner"><TokenCard /></div>
      </details>
      {tabs && <div className="ad-tabs" role="group" aria-label="Show">{tabs.map(([k, t, n]) => <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{t} <span>{n}</span></button>)}</div>}
      {!list ? <div className="ad-cards">{[0, 1, 2].map(n => <div key={n} className="ad-skel tall" />)}</div> : list.length === 0 ? <p className="ad-muted">Nothing here.</p> : (
        <ul className="ad-cards">
          {list.map(x => x.src === 'ig' ? <PostCard key={'ig' + x.id} x={x} onEdit={() => setEdit({ ig: x })} onHide={h => setHidden(x.id, h)} /> : (
            <li key={'own' + x.id} className={'ad-ccard' + (x.row.published ? '' : ' is-draft')}>
              <button className="ad-cthumb" onClick={() => setEdit({ own: x.row })} aria-label={'Edit ' + x.title}>
                <Pic src={x.image} icon="megaphone" />
                <span className={'ad-pill ' + (x.row.published ? 'is-on' : 'draft')}>{x.row.published ? 'Published' : 'Draft'}</span>
              </button>
              <div className="ad-cbody"><b>{x.title}</b><small>{fmtDate(x.date)} · Added here</small></div>
              <div className="ad-cactions">
                <button className="ad-btn small ghost" onClick={() => setEdit({ own: x.row })}>Edit</button>
                <button className="ad-btn small ghost" onClick={() => toggle(x.row)}>{x.row.published ? 'Unpublish' : 'Publish'}</button>
                <button className="ad-btn small danger" onClick={() => del(x.row)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
