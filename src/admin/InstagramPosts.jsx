import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { uploadPhoto } from '../lib/admin.js';
import { Pic } from './Content.jsx';

// An Instagram post can have its text or banner changed, or be taken off the website. Those changes are kept in
// instagram_edits, because the sync rewrites the posts themselves every 30 minutes.
export const first = s => (s || '').replace(/\s+/g, ' ').trim();
const blank = v => (v && v.trim() ? v.trim() : null);
const dmy = d => d ? new Date(d + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export function PostEditor({ post, onDone }) {
  const [title, setTitle] = useState(post.title), [body, setBody] = useState(post.body), [image, setImage] = useState(post.edit.image_url || '');
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const save = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    // Keep Instagram's own words when nothing was changed, so a later correction there still comes through
    const row = { post_id: post.id, title: first(title) === first(post.orig.title) ? null : blank(title), body: body.trim() === (post.orig.body || '').trim() ? null : blank(body), image_url: blank(image), hidden: !!post.edit.hidden, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('instagram_edits').upsert(row);
    setBusy(false);
    if (error) return setErr(error.message);
    onDone();
  };
  const reset = async () => {
    if (!confirm('Go back to the post as it is on Instagram?')) return;
    const { error } = await supabase.from('instagram_edits').delete().eq('post_id', post.id);
    if (error) return setErr(error.message);
    onDone();
  };
  const pick = async file => {
    if (!file) return;
    setBusy(true); setErr('');
    try { setImage(await uploadPhoto(file)); } catch (x) { setErr(x.message || 'Upload failed'); }
    setBusy(false);
  };
  return (
    <form className="ad-card ad-form" onSubmit={save}>
      <h2>Edit Instagram post</h2>
      <p className="ad-muted">The change shows on the website only. The post on Instagram stays as it is.</p>
      <div className="ad-field"><label htmlFor="ip-t">Headline</label><input id="ip-t" value={title} onChange={e => setTitle(e.target.value)} /></div>
      <div className="ad-field"><label htmlFor="ip-b">Text</label><textarea id="ip-b" rows="7" value={body} onChange={e => setBody(e.target.value)} /></div>
      <div className="ad-field">
        <label htmlFor="ip-i">Banner photo</label>
        <div className="ad-image">
          {(image || post.orig.image) && <img src={image || post.orig.image} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />}
          <input id="ip-i" type="file" accept="image/*" onChange={e => pick(e.target.files[0])} />
          {image && <button type="button" className="ad-link" onClick={() => setImage('')}>Use Instagram's photo again</button>}
        </div>
      </div>
      {err && <p className="ad-err" role="alert">{err}</p>}
      <div className="ad-actions">
        <button className="ad-btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="ad-btn ghost" onClick={() => onDone(true)}>Cancel</button>
        {post.edited && <button type="button" className="ad-btn ghost" onClick={reset}>Reset to Instagram's version</button>}
      </div>
    </form>
  );
}

// The posts as the website shows them, with the changes applied
export function joinPosts(posts, edits) {
  return posts.map(r => {
    const e = edits[r.id] || {}, orig = { title: r.title || '', body: r.body || '', image: r.image_url };
    return { src: 'ig', id: r.id, date: new Date(r.posted_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), hidden: !!e.hidden, edited: !!(e.title || e.body || e.image_url),
      title: e.title ?? orig.title, body: e.body ?? orig.body, image: e.image_url || r.image_url, orig, edit: e, link: r.permalink };
  });
}

export async function loadPosts(limit = 100) {
  const [p, e] = await Promise.all([
    supabase.from('instagram_posts').select('*').order('posted_at', { ascending: false }).limit(limit),
    supabase.from('instagram_edits').select('*')
  ]);
  return { posts: p.data || [], edits: Object.fromEntries((e.data || []).map(x => [x.post_id, x])), error: p.error?.message || (e.error ? 'The Instagram edits table is not set up yet: run supabase/admin-announcements.sql in the Supabase SQL editor.' : '') };
}

export async function setHidden(edits, id, hidden) {
  const { error } = await supabase.from('instagram_edits').upsert({ ...(edits[id] || {}), post_id: id, hidden, updated_at: new Date().toISOString() });
  return error?.message || '';
}

export function PostCard({ x, onEdit, onHide }) {
  return (
    <li className={'ad-ccard' + (x.hidden ? ' is-draft' : '')}>
      <button className="ad-cthumb" onClick={onEdit} aria-label="Edit this post">
        <Pic src={x.image} icon="megaphone" />
        {(x.hidden || x.edited) && <span className={'ad-pill ' + (x.hidden ? 'draft' : 'is-on')}>{x.hidden ? 'Removed' : 'Edited'}</span>}
      </button>
      <div className="ad-cbody"><b>{first(x.title) || first(x.body).slice(0, 90) || 'Instagram post'}</b><small>{dmy(x.date)} · Instagram</small></div>
      <div className="ad-cactions">
        <button className="ad-btn small ghost" onClick={onEdit}>Edit</button>
        <a className="ad-btn small ghost" href={x.link} target="_blank" rel="noopener">View</a>
        {x.hidden ? <button className="ad-btn small ghost" onClick={() => onHide(false)}>Restore</button>
          : <button className="ad-btn small danger" onClick={() => confirm('Remove this post from the website? It stays on Instagram, and you can restore it.') && onHide(true)}>Remove</button>}
      </div>
    </li>
  );
}
