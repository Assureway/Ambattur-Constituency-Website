import { A } from '../lib/host.js';
import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { pic, signIn, signOut, tokenStatus, useAdmin, useTokenDate } from '../lib/admin.js';
import Content, { sections } from './Content.jsx';
import Announcements from './Announcements.jsx';
import ContactDetails from './ContactDetails.jsx';
import InstagramToken from './InstagramToken.jsx';
import Complaints from './Complaints.jsx';
import Dashboard from './Dashboard.jsx';
import Icon from './Icons.jsx';
import './admin.css';

function Login({ denied }) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    const name = email.trim();
    // Staff may type just "admin"; the account in Supabase is admin@gmail.com (not a real mailbox, so no email is ever sent)
    const { error } = await signIn(name.toLowerCase() === 'admin' ? 'admin@gmail.com' : name, password);
    if (error) setErr('Wrong username or password. Please try again.');
    setBusy(false);
  };
  const hide = e => { e.currentTarget.style.display = 'none'; };
  return (
    <main className="ad-auth">
      <section className="ad-auth-brand" aria-hidden="true">
        <img className="ad-auth-emblem" src={pic("/assets/tn-emblem.svg", 160)} alt="" onError={hide} />
        <div className="ad-auth-faces">
          <img src={pic("/assets/nav-mla-balamurugan.jpg", 160)} alt="" onError={hide} />
          <img src={pic("/assets/nav-cm-vijay.jpg", 160)} alt="" onError={hide} />
        </div>
        <h2>Ambattur Constituency</h2>
        <p>Chennai District, Tamil Nadu</p>
        <ul>
          <li><Icon n="inbox" size={18} />View complaints from residents</li>
          <li><Icon n="megaphone" size={18} />Manage announcements, videos and initiatives</li>
          <li><Icon n="camera" size={18} />Keep the Instagram feed running</li>
        </ul>
      </section>
      <section className="ad-auth-form">
        <form onSubmit={submit}>
          <span className="ad-auth-badge">Admin portal</span>
          <h1>Welcome back</h1>
          <p className="ad-auth-sub">Sign in to manage the Ambattur Constituency website.</p>
          {denied && <p className="ad-auth-err" role="alert">This account is not an admin. Ask the build team to add it. <button type="button" className="ad-auth-link" onClick={signOut}>Sign out</button></p>}
          <label htmlFor="ad-user">Username or email</label>
          <div className="ad-auth-field">
            <Icon n="user" size={18} />
            <input id="ad-user" type="text" autoComplete="username" required autoFocus placeholder="admin" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <label htmlFor="ad-pass">Password</label>
          <div className="ad-auth-field">
            <Icon n="lock" size={18} />
            <input id="ad-pass" type={show ? 'text' : 'password'} autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" className="ad-auth-eye" onClick={() => setShow(v => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}><Icon n={show ? 'eyeoff' : 'eye'} size={18} /></button>
          </div>
          {err && <p className="ad-auth-err" role="alert">{err}</p>}
          <button className="ad-auth-btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </section>
    </main>
  );
}

// Shown on every admin page once the Instagram token is 50 days old
function TokenBanner() {
  const { loading, value } = useTokenDate();
  if (loading) return null;
  const s = tokenStatus(value);
  if (s.level === 'ok') return null;
  const text = s.level === 'unknown'
    ? 'The date of the Instagram access token is not recorded yet. Set it so you are warned before it expires.'
    : s.level === 'expired'
      ? `The Instagram access token is ${s.days} days old and has expired. New posts are not being copied. Renew it now.`
      : `The Instagram access token is ${s.days} days old and expires in ${s.left} day${s.left === 1 ? '' : 's'}. Renew it soon.`;
  return <div className={'ad-banner ' + (s.level === 'warn' ? 'warn' : s.level === 'expired' ? 'bad' : 'info')} role="alert">
    <span>{text}</span><Link to={A('/instagram')}>Open Instagram token</Link>
  </div>;
}

export default function AdminApp() {
  const { loading, session, admin } = useAdmin();
  // On a phone the menu is closed until asked for, and closes again when a page is chosen
  const [menu, setMenu] = useState(false), here = useLocation().pathname;
  useEffect(() => setMenu(false), [here]);
  useEffect(() => {
    document.title = 'Admin | Ambattur Constituency';
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  if (!supabase) return <main className="ad-login"><div className="ad-card"><h1>Admin is not available</h1>
    <p>Supabase is not set up. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> and rebuild.</p></div></main>;
  if (loading) return <main className="ad-login"><p>Loading…</p></main>;
  if (!session || !admin) return <Login denied={!!session && !admin} />;

  return (
    <div className="ad">
      <aside className={'ad-side' + (menu ? ' open' : '')}>
        <Link to={A()} className="ad-brand">
          <span className="ad-faces" aria-hidden="true">
            <img src={pic("/assets/nav-mla-balamurugan.jpg", 160)} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />
            <img src={pic("/assets/nav-cm-vijay.jpg", 160)} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />
          </span>
          <span>Ambattur<small>Admin</small></span>
        </Link>
        <button type="button" className="ad-menu" aria-expanded={menu} aria-controls="ad-nav" onClick={() => setMenu(m => !m)}>{menu ? 'Close' : 'Menu'}</button>
        <nav aria-label="Admin" id="ad-nav">
          <NavLink to={A()} end><Icon n="home" />Overview</NavLink>
          <NavLink to={A('/complaints')}><Icon n="inbox" />Complaints</NavLink>
          <span className="ad-navhead">Website</span>
          {Object.entries(sections).map(([k, c]) => <NavLink key={k} to={A('/' + k)}><Icon n={c.icon} />{c.label}</NavLink>)}
          <NavLink to={A('/contact')}><Icon n="phone" />Contact details</NavLink>
        </nav>
        <div className="ad-user">
          <div className="ad-who">
            <span className="ad-avatar">{(session.user.email || '?')[0].toUpperCase()}</span>
            <span className="ad-who-text">
              <b>{(() => { const n = (session.user.email || '').split('@')[0]; return n.charAt(0).toUpperCase() + n.slice(1); })()}</b>
              <small title={session.user.email}>{session.user.email}</small>
            </span>
          </div>
          <div className="ad-user-actions">
            <button onClick={signOut}><Icon n="out" size={16} />Sign out</button>
          </div>
        </div>
      </aside>
      <main className="ad-main">
        <TokenBanner />
        <Routes>
          <Route index element={<Dashboard email={session.user.email} />} />
          <Route path="complaints" element={<Complaints />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="contact" element={<ContactDetails />} />
          <Route path="instagram" element={<InstagramToken />} />
          <Route path=":section" element={<Content />} />
          <Route path="*" element={<Navigate to={A()} replace />} />
        </Routes>
      </main>
    </div>
  );
}
