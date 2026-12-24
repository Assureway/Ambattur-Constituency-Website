import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import Photo from './Photo.jsx';
import Search from './Search.jsx';

export default function Header() {
  const { lang, setLang, size, setSize, t } = useApp();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const home = pathname === '/';
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { const k = e => e.key === 'Escape' && setOpen(false); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);

  // On the home page the menu scrolls to the section; elsewhere it opens the page
  const item = (hash, path, en, ta, prefix = path) => {
    const current = pathname.startsWith(prefix) ? 'page' : undefined;
    return <li><Link to={home || !path ? { pathname: '/', hash } : path} aria-current={current} onClick={() => setOpen(false)}>{t(en, ta)}</Link></li>;
  };

  return (
    <header className="site">
      <div className="bar">
        <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{t('Menu', 'பட்டி')}</button>
        <div className="sizes" role="group" aria-label="Text size">
          {[['100', 'Normal text'], ['112.5', 'Large text'], ['125', 'Largest text']].map(([s, l]) => <button key={s} aria-label={l} aria-pressed={size === s} onClick={() => setSize(s)}>A</button>)}
        </div>
        <button id="lang" className="lang" lang={lang === 'en' ? 'ta' : 'en'} onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}>{lang === 'en' ? 'தமிழ்' : 'English'}</button>
      </div>
      <div className="brand">
        <div className="leaders">
          <span className="portrait"><svg aria-hidden="true" viewBox="0 0 60 72"><circle cx="30" cy="27" r="12" /><path d="M6 72c0-17 10-26 24-26s24 9 24 26z" /></svg><Photo src="/assets/cm-vijay-official.jpg" alt="Chief Minister Vijay" /></span>
          <span className="portrait"><svg aria-hidden="true" viewBox="0 0 60 72"><circle cx="30" cy="27" r="12" /><path d="M6 72c0-17 10-26 24-26s24 9 24 26z" /></svg><Photo src="/assets/mla-balamurugan.jpg" alt="Ambattur MLA G. Balamurugan" /></span>
        </div>
        <Link className="sitename" to="/"><b>{t('Ambattur Constituency', 'அம்பத்தூர் தொகுதி')}</b><span>{t('Chennai District, Tamil Nadu', 'சென்னை மாவட்டம், தமிழ்நாடு')}</span></Link>
        <div className={'menu' + (open ? ' open' : '')} id="menu">
          <nav aria-label="Main">
            <ul>
              {item('#announcements', '/announcements', 'Announcements', 'அறிவிப்புகள்')}
              {item('#initiatives', null, 'Initiatives', 'முன்னெடுப்புகள்', '/initiatives/')}
              {item('#watch', '/videos', 'Speeches and videos', 'உரைகளும் காணொளிகளும்')}
              <li><Link to="/contact" aria-current={pathname === '/contact' ? 'page' : undefined}>{t('Contact', 'தொடர்பு')}</Link></li>
            </ul>
          </nav>
          <Search onPick={() => setOpen(false)} />
        </div>
        <img className="emblem" src="/assets/tn-emblem.svg" alt="Government of Tamil Nadu emblem" />
      </div>
    </header>
  );
}
