import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { kinds, stats, upcoming } from '../data/content.js';
import NoticeCard from '../components/NoticeCard.jsx';
import Photo from '../components/Photo.jsx';
import { Arrow, usePlay } from '../components/Common.jsx';

const HOME_NOTICES = 3, HOME_VIDEOS = 5;
const SLIDES = ['/assets/photo-junction.jpg', '/assets/photo-lake.jpg', '/assets/photo-road.jpg'];

const num = n => n.toLocaleString('en-IN');

function Figures() {
  const { t } = useApp();
  const pct = Math.round(stats.resolved / stats.registered * 100) + '%';
  return (
    <dl className="figures">
      <div><dt>{t('Complaints registered', 'பதிவான புகார்கள்')}</dt><dd>{num(stats.registered)}</dd></div>
      <div className="done"><dt>{t('Complaints resolved', 'தீர்க்கப்பட்ட புகார்கள்')}</dt><dd>{num(stats.resolved)} <i>{pct}</i></dd><dd className="track" aria-hidden="true"><i style={{ width: pct }}></i></dd></div>
      <div><dt>{t('Events in the last 12 months', 'கடந்த 12 மாத நிகழ்வுகள்')}</dt><dd>{num(stats.events)}</dd></div>
    </dl>
  );
}

function Hero() {
  const { t } = useApp();
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const id = setInterval(() => setOn(n => (n + 1) % SLIDES.length), 6000);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="hero" id="top">
      <div className="slides" aria-hidden="true">{SLIDES.map((s, n) => <img key={s} className={n === on ? 'on' : undefined} src={s} alt="" />)}</div>
      <div className="wrap hero-in">
        <div className="hero-text">
          <h1>{t('Welcome to Ambattur Constituency', 'அம்பத்தூர் தொகுதிக்கு வரவேற்கிறோம்')}</h1>
          <p>{t('Government announcements, development work and MLA speeches in one place.', 'அரசு அறிவிப்புகள், வளர்ச்சிப் பணிகள், சட்டமன்ற உறுப்பினரின் உரைகள் அனைத்தும் ஒரே இடத்தில்.')}</p>
          <div className="actions">
            <a className="btn" href="#announcements">{t('Read announcements', 'அறிவிப்புகளைக் காண்க')}</a>
            <a className="btn quiet" href="#watch">{t('Watch speeches', 'உரைகளைக் காண்க')}</a>
          </div>
        </div>
        <Figures />
      </div>
    </section>
  );
}

function Announcements() {
  const { t, announcements } = useApp();
  const [cat, setCat] = useState('all');
  const tabs = [['all', 'All', 'அனைத்தும்'], ['infra', 'Infrastructure', 'உள்கட்டமைப்பு'], ['util', 'Public utilities', 'பொதுப் பயன்பாடு'], ['health', 'Health', 'சுகாதாரம்'], ['education', 'Education', 'கல்வி'], ['community', 'Community', 'சமூகம்']];
  const list = announcements.filter(a => cat === 'all' || a.type === cat).slice(0, HOME_NOTICES);
  return (
    <section className="section" id="announcements">
      <div className="wrap">
        <div className="head">
          <h2>{t('Government announcements', 'அரசு அறிவிப்புகள்')}</h2>
          <div className="filters" role="group" aria-label="Filter announcements">
            {tabs.map(([k, en, ta]) => <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>{t(en, ta)}</button>)}
          </div>
        </div>
        <div className="notices" id="notices">{list.map(a => <NoticeCard key={a.id} a={a} />)}</div>
        <Link className="more" to="/announcements"><span>{t('View all announcements', 'அனைத்து அறிவிப்புகளையும் காண்க')}</span><Arrow /></Link>
      </div>
    </section>
  );
}

function Initiatives() {
  const { t, i, initiatives } = useApp();
  const [open, setOpen] = useState(initiatives.find(x => x.open)?.id);
  const [soon, setSoon] = useState(false);
  const [soonOpen, setSoonOpen] = useState(upcoming[0].id);
  const toggle = () => { setSoon(!soon); setTimeout(() => document.getElementById('initiatives')?.scrollIntoView(), 0); };
  return (
    <section className="section initiatives" id="initiatives">
      <div className="wrap">
        <div className="init-head">
          <div>
            {soon
              ? <><h2>{t('Upcoming initiatives', 'வரவிருக்கும் முன்னெடுப்புகள்')}</h2><p>{t('Six initiatives. One vision. For a smarter, safer and more digitally empowered Ambattur.', 'ஆறு முன்னெடுப்புகள். ஒரே இலக்கு. மேலும் புத்திசாலித்தனமான, பாதுகாப்பான, டிஜிட்டல் வலிமை பெற்ற அம்பத்தூருக்காக.')}</p></>
              : <><h2>{t('Our initiatives', 'நமது முன்னெடுப்புகள்')}</h2><p>{t('Work under way for a cleaner, safer and more livable Ambattur.', 'தூய்மையான, பாதுகாப்பான, வாழ்வதற்கு ஏற்ற அம்பத்தூருக்காக.')}</p></>}
          </div>
          <button className="link-btn" onClick={toggle}>{soon ? t('Our initiatives', 'நமது முன்னெடுப்புகள்') : t('Upcoming initiatives', 'வரவிருக்கும் முன்னெடுப்புகள்')}</button>
        </div>
        {soon ? (
          <ul className="inits soon">
            {upcoming.map((x, n) => (
              <li key={x.id} className={soonOpen === x.id ? 'open' : undefined} onPointerEnter={e => e.pointerType === 'mouse' && setSoonOpen(x.id)} onClick={() => setSoonOpen(x.id)}>
                <img src={x.image} alt="" loading="lazy" />
                <span className="num" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                <h3><button onFocus={() => setSoonOpen(x.id)}>{x.title[i]}</button></h3>
                <p className="value">{x.value[i]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="inits">
            {initiatives.map(x => (
              <li key={x.id} className={open === x.id ? 'open' : undefined} onPointerEnter={e => e.pointerType === 'mouse' && setOpen(x.id)}>
                <img src={x.image} alt="" loading="lazy" />
                <h3>{x.title[i]}</h3>
                {/* The whole strip is the link; a first tap on a phone opens the strip, a second tap opens the page */}
                <Link className="init-link" to={'/initiatives/' + x.id} aria-label={x.title[i]} onFocus={() => setOpen(x.id)}
                  onClick={e => { if (open !== x.id) { e.preventDefault(); setOpen(x.id); } }} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Watch() {
  const { t, i, videos } = useApp();
  const play = usePlay();
  const [cur, setCur] = useState(0);
  const v = videos[cur] || videos[0];
  if (!v) return null;
  return (
    <section className="section watch" id="watch">
      <div className="wrap">
        <div className="head"><h2>{t('Speeches and videos', 'உரைகளும் காணொளிகளும்')}</h2></div>
        <div className="watch-in">
          <button className="stage" id="stage" data-type={v.type} onClick={() => play(v)}>
            <span className="stage-text"><span id="stage-kind">{kinds[v.type][i]}</span><b id="stage-title">{v.title[i]}</b><span className="play" aria-hidden="true"></span></span>
            <img className="stage-photo" src="/assets/mla-balamurugan.jpg" alt="" />
          </button>
          <ul className="playlist" id="playlist">
            {videos.slice(0, HOME_VIDEOS).map((x, n) => (
              <li key={x.id}>
                <button aria-current={n === cur} onClick={() => setCur(n)}>
                  <span className="play" aria-hidden="true"></span>
                  <span><b>{x.title[i]}</b><span className="kind">{kinds[x.type][i]}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Link className="more" to="/videos"><span>{t('View all speeches and videos', 'அனைத்து உரைகளையும் காணொளிகளையும் காண்க')}</span><Arrow /></Link>
      </div>
    </section>
  );
}

function AppBanner() {
  const { t } = useApp();
  return (
    <section className="app" id="app">
      <div className="wrap app-in">
        <div>
          <h2>{t('Want to raise a complaint?', 'புகார் அளிக்க வேண்டுமா?')}</h2>
          <p>{t('Download our app, Namma MLA.', 'எங்கள் செயலியான “நம்ம MLA”-வைப் பதிவிறக்குங்கள்.')}</p>
        </div>
        <a className="get" href="https://play.google.com/store/apps/details?id=com.engaarea.app" target="_blank" rel="noopener" aria-label={t('Download Namma MLA on Google Play', 'Google Play-யில் நம்ம MLA-வைப் பதிவிறக்குக')}><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16 4v16M8.5 13.5 16 21l7.5-7.5M5 27.5h22" /></svg><span>{t('Download', 'பதிவிறக்குக')}</span></a>
      </div>
    </section>
  );
}

export default function Home() {
  return <><Hero /><Announcements /><Initiatives /><Watch /><AppBanner /></>;
}
