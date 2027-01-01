import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { Link } from 'react-router-dom';
import { tel } from '../data/contact.js';
import { useLines, words } from './Common.jsx';

export default function Footer() {
  const { t, i, office } = useApp();
  const name = t('Ambattur Constituency', 'அம்பத்தூர் தொகுதி');
  const foot = useRef(), title = useLines([name]);
  // The name rises when the footer first comes into view (see "Footer" in design.css)
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '0px 0px -60px 0px' });
    io.observe(foot.current);
    return () => io.disconnect();
  }, []);
  return (
    <footer ref={foot} className={'footer' + (seen ? ' seen' : '')} id="contact">
      <div className="wrap foot-grid">
        <div className="foot-name">
          <h2 ref={title}>{words(name)}</h2>
          <p>{t('Chennai (East District), Tamil Nadu', 'சென்னை (கிழக்கு மாவட்டம்), தமிழ்நாடு')}</p>
          <ul className="social">
            <li><a href="https://www.instagram.com/ambattur_g_balamurugan_mla/" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle className="dot" cx="17.2" cy="6.8" r="1.2" /></svg>Instagram</a></li>
            <li><a href="https://x.com/Ambatturbalatvk" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><path className="dot" d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240h-6.657l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z" /></svg>X</a></li>
            <li><a href="https://www.youtube.com/@TvkChennaivirtualwarriors" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4.5" /><path className="dot" d="M10 9v6l5.2-3z" /></svg>YouTube</a></li>
            <li><a href="https://tvk.family/" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.6" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.800a3.600 3.600 0 0 1 0 6.400M18.500 14.200a6.500 6.500 0 0 1 3 5.800" strokeLinecap="round" /></svg>{t('TVK membership', 'தவெக உறுப்பினர் சேர்க்கை')}</a></li>
          </ul>
        </div>
        <div>
          <h3>{t('Constituency office', 'தொகுதி அலுவலகம்')}</h3>
          <dl>
            <dt>{t('Address', 'முகவரி')}</dt><dd>{office.address[i]}</dd>
            <dt>{t('Hours', 'நேரம்')}</dt><dd>{office.hours[i]}</dd>
            <dt>{t('Phone and email', 'தொலைபேசி, மின்னஞ்சல்')}</dt><dd><a href={tel(office.phone)}>{office.phone}</a><br /><a href={'mailto:' + office.email}>{office.email}</a></dd>
            <dt>{t('Help', 'உதவி')}</dt><dd><Link to="/faq">{t('Frequently asked questions', 'அடிக்கடி கேட்கப்படும் கேள்விகள்')}</Link></dd>
          </dl>
        </div>
        <nav aria-label="Government services">
          <h3>{t('Government services', 'அரசு சேவைகள்')}</h3>
          <ul>
            <li><a href="https://www.tn.gov.in">{t('Government of Tamil Nadu', 'தமிழ்நாடு அரசு')}</a></li>
            <li><a href="https://chennaicorporation.gov.in">{t('Greater Chennai Corporation', 'பெருநகர சென்னை மாநகராட்சி')}</a></li>
            <li><a href="https://chennai.nic.in">{t('Chennai District', 'சென்னை மாவட்டம்')}</a></li>
            <li><a href="https://www.tnesevai.tn.gov.in">{t('e-Sevai services', 'இ-சேவை')}</a></li>
            <li><a href="https://rtionline.tn.gov.in">{t('RTI information', 'தகவல் அறியும் உரிமை')}</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
