import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import LangSwitch from './LangSwitch.jsx';
import Photo from './Photo.jsx';
import Search from './Search.jsx';

export default function Header() {
  const { t } = useApp();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const home = pathname === '/';
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { const k = e => e.key === 'Escape' && setOpen(false); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
  // The two photos and the name stay at the top of the page; only the glass capsule, always in the middle, follows. Once they are out of view its glass turns darker
  useEffect(() => {
    const s = () => setStuck(scrollY > 80);
    s(); addEventListener('scroll', s, { passive: true });
    return () => removeEventListener('scroll', s);
  }, []);

  // On the home page the menu scrolls to the section; elsewhere it opens the page
  const item = (hash, path, en, ta, prefix = path) => {
    const current = pathname.startsWith(prefix) ? 'page' : undefined;
    return <li><Link to={home || !path ? { pathname: '/', hash } : path} aria-current={current} onClick={() => setOpen(false)}>{t(en, ta)}</Link></li>;
  };

  return (
    <header className={'site' + (home ? ' home' : '') + (stuck ? ' stuck' : '')}>
      <div className="top">
        <Link className="who" to="/" aria-label={t('G. Balamurugan, MLA, Ambattur. Home', 'ஜி. பாலமுருகன், அம்பத்தூர் சட்டமன்ற உறுப்பினர். முகப்பு')}>
          <span className="face"><Photo size={160} src="/assets/nav-mla-balamurugan.jpg" alt="" /></span>
          <span className="name"><b>{t('G. Balamurugan', 'ஜி. பாலமுருகன்')}</b><small>{t('Ambattur, MLA', 'அம்பத்தூர், ச.ம.உ')}</small></span>
        </Link>
        <div className={'pill' + (open ? ' open' : '')} id="menu">
          <nav aria-label="Main">
            <ul>
              {item('#announcements', '/announcements', 'Announcements', 'அறிவிப்புகள்')}
              {item('#initiatives', null, 'Initiatives', 'முன்னெடுப்புகள்', '/initiatives/')}
              <li><Link to="/schemes" aria-current={pathname.startsWith('/schemes') ? 'page' : undefined}>{t('Schemes', 'திட்டங்கள்')}</Link></li>
              {item('#watch', '/videos', 'Interviews & Events', 'நேர்காணல்களும் நிகழ்வுகளும்')}
              <li><Link to="/complaint" aria-current={pathname === '/complaint' ? 'page' : undefined}>{t('Complaint', 'புகார்')}</Link></li>
              <li><Link to="/faq" aria-current={pathname === '/faq' ? 'page' : undefined}>{t('FAQ', 'கேள்விகள்')}</Link></li>
              <li><Link to="/contact" aria-current={pathname === '/contact' ? 'page' : undefined}>{t('Contact', 'தொடர்பு')}</Link></li>
            </ul>
          </nav>
          <Search onPick={() => setOpen(false)} />
        </div>
        {/* The language switch stands beside the capsule. The menu button is for phones and tablets: the menu opens below the header */}
        <div className="small">
          <LangSwitch />
          <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={t('Menu', 'பட்டி')} onClick={() => setOpen(!open)}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg></button>
        </div>
        <span className="face cm"><Photo size={160} src="/assets/nav-cm-vijay.jpg" alt={t('Chief Minister Vijay', 'முதலமைச்சர் விஜய்')} /></span>
      </div>
    </header>
  );
}
