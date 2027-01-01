import { useEffect, useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { APP_URL, socials } from '../data/content.js';
import { useSiteStats } from '../lib/figures.js';
import NoticeCard, { NewsState, NoticeBlanks } from '../components/NoticeCard.jsx';
import InitiativeCard from '../components/InitiativeCard.jsx';
import Reveal from '../components/Reveal.jsx';
import Row from '../components/Row.jsx';
import VideoCard from '../components/VideoCard.jsx';
import SchemeMap from '../components/SchemeMap.jsx';
import { Arrow, useLines, words } from '../components/Common.jsx';
import Photo from '../components/Photo.jsx';
import { bannerPhoto, bannerSrc } from '../lib/media.js';
import { useTurns } from '../lib/turns.js';

// The newest posts on the home page: four at a time on a computer, the rest with the arrows
const HOME_NOTICES = 24, HOME_VIDEOS = 9;
const SLIDE_MS = 5000, CARD_PHOTO_MS = 2000;

const COUNT_MS = 2000, COUNT_WAIT = 1500;

const num = n => n.toLocaleString('en-IN');
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// The figures count up from 0 when the banner is first seen
function Figures({ run }) {
  const { t } = useApp();
  const stats = useSiteStats();
  const [part, setPart] = useState(0); // 0 at the start, 1 when the full number is reached
  useEffect(() => {
    if (!run) return;
    if (still()) { setPart(1); return; }
    let id;
    const from = performance.now() + COUNT_WAIT;
    const step = now => {
      const p = Math.min(1, Math.max(0, (now - from) / COUNT_MS));
      setPart(1 - (1 - p) ** 3);
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [run]);
  const count = n => <><span aria-hidden="true">{num(Math.round(n * part))}</span><span className="unseen">{num(n)}</span></>;
  const pct = stats.registered ? Math.round(stats.resolved / stats.registered * 100) : 0;
  return (
    <dl className="figures">
      <div><dt>{t('Complaints registered', 'பதிவான புகார்கள்')}</dt><dd>{count(stats.registered)}</dd></div>
      <div className="done"><dt>{t('Completed', 'முடிக்கப்பட்டவை')}</dt><dd>{count(stats.resolved)}</dd><dd className="share"><b><span aria-hidden="true">{Math.round(pct * part)}%</span><span className="unseen">{pct}%</span></b><span className="track" aria-hidden="true"><i style={{ width: pct * part + '%' }}></i></span></dd></div>
      <div><dt>{t('In progress', 'நடவடிக்கையில் உள்ளவை')}</dt><dd>{count(stats.in_progress)}</dd></div>
      <div><dt>{t('Under review', 'பரிசீலனையில் உள்ளவை')}</dt><dd>{count(stats.under_review)}</dd></div>
    </dl>
  );
}

// True once the banner is on the screen and its fonts are ready, so the lines do not break again while they rise
function useStart(box) {
  const [run, setRun] = useState(false);
  useEffect(() => {
    let off = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(() => off || setRun(true));
    }, { threshold: .3 });
    io.observe(box.current);
    return () => { off = true; io.disconnect(); };
  }, []);
  return run;
}

// The logos in their own colours
const logos = {
  Instagram: <svg aria-hidden="true" viewBox="0 0 24 24"><defs><radialGradient id="ig" cx=".27" cy="1.08" r="1.1"><stop offset="0" stopColor="#FFDD55" /><stop offset=".1" stopColor="#FFDD55" /><stop offset=".5" stopColor="#FF543E" /><stop offset="1" stopColor="#C837AB" /></radialGradient><radialGradient id="ig2" cx="-.17" cy=".07" r="1.05"><stop offset="0" stopColor="#3771C8" /><stop offset=".13" stopColor="#3771C8" /><stop offset="1" stopColor="#60F" stopOpacity="0" /></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#ig)" /><rect width="24" height="24" rx="6" fill="url(#ig2)" /><g fill="none" stroke="#fff" strokeWidth="1.7"><rect x="4.2" y="4.2" width="15.6" height="15.6" rx="4.6" /><circle cx="12" cy="12" r="3.7" /></g><circle cx="16.6" cy="7.4" r="1.05" fill="#fff" /></svg>,
  X: <svg aria-hidden="true" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.500" /><path fill="#fff" transform="translate(4.800 4.800) scale(.6)" d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240h-6.657l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z" /></svg>,
  Facebook: <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff" /><path fill="#0866FF" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>,
  YouTube: <svg aria-hidden="true" viewBox="0 0 24 24"><rect y="3.5" width="24" height="17" rx="5" fill="#F00" /><path fill="#fff" d="M9.6 8.4v7.2l6.2-3.6z" /></svg>
};

function Socials() {
  const { t, toast } = useApp();
  return (
    <div className="socials">
      <span>{t('Our socials', 'சமூக ஊடகங்கள்')}</span>
      {socials.map(s => s.url
        ? <a key={s.name} href={s.url} target="_blank" rel="noopener" aria-label={s.name}>{logos[s.name]}</a>
        : <button key={s.name} type="button" aria-label={s.name} onClick={() => toast(t(`The ${s.name} link will be added soon.`, `${s.name} இணைப்பு விரைவில் சேர்க்கப்படும்.`))}>{logos[s.name]}</button>)}
    </div>
  );
}

function Hero() {
  const { t, lang, slides } = useApp();
  const box = useRef();
  const run = useStart(box);
  const copy = useLines([run, lang]);
  const [{ on, out }, setAt] = useState({ on: 0, out: -1 });
  const [state, setState] = useState({}); // address of the photo -> 'ok' once it can be shown, 'bad' if it cannot be loaded
  const photos = useMemo(() => slides.map(s => s.url ? bannerSrc(s.url) : bannerPhoto(s.file)), [slides]);
  // The photos can change once the admin's list arrives: start again from the first. What is already loaded stays known, as the browser does not report it twice
  useEffect(() => { setAt({ on: 0, out: -1 }); }, [slides]);
  const mark = (src, v) => setState(old => ({ ...old, [src]: v }));
  const is = k => state[photos[k]?.src];
  const next = slides.map((_, k) => (on + 1 + k) % slides.length).find(k => is(k) !== 'bad');
  const ready = next !== on && is(next) === 'ok';
  const since = useRef(0);
  useEffect(() => { since.current = Date.now(); }, [on]);
  // Each photo stays for SLIDE_MS, or longer if the next one is still downloading
  useEffect(() => {
    if (!ready || still()) return;
    const id = setTimeout(() => setAt({ on: next, out: on }), Math.max(0, SLIDE_MS - (Date.now() - since.current)));
    return () => clearTimeout(id);
  }, [on, next, ready]);
  return (
    <section className={'hero' + (run ? ' begun' : '')} id="top" ref={box}>
      <div className="slides" aria-hidden="true">{slides.map((s, k) => (
        <div key={k} className={'slide' + (s.tall ? ' tall' : '') + (s.zoom ? ' zoom' : '') + (k === on ? ' on' : k === out ? ' out' : '')}>
          {/* Each photo is fetched one turn before it is needed, and dropped after it has left */}
          {is(k) !== 'bad' && (k === on || k === out || k === next) && <img key={photos[k].src} {...photos[k]} alt=""
            onLoad={e => e.target.decode().then(() => mark(photos[k].src, 'ok'), () => mark(photos[k].src, 'bad'))} onError={() => mark(photos[k].src, 'bad')} />}
        </div>))}</div>
      <div className="wrap hero-in">
        <div className="hero-text" ref={copy} key={lang}>
          {/* The lines rise one after another (see "Welcome banner" in design.css) */}
          <h1>{words(t('Ambattur', 'அம்பத்தூர்'))}</h1>
          <p className="place">{words(t('Chennai (East District), Tamil Nadu', 'சென்னை (கிழக்கு மாவட்டம்), தமிழ்நாடு'))}</p>
          <div className="actions">
            <Link className="btn gold" to="/#announcements">{t('Read announcements', 'அறிவிப்புகளைக் காண்க')}</Link>
            <Link className="btn" to="/#watch">{t('Watch interviews', 'நேர்காணல்களைக் காண்க')}</Link>
          </div>
        </div>
        <Socials />
        <Figures run={run} />
      </div>
    </section>
  );
}

function Announcements() {
  const { t, announcements, news } = useApp();
  const list = announcements.slice(0, HOME_NOTICES);
  return (
    <section className="section" id="announcements">
      <div className="wrap">
        <Row keep="notices" className="notices" head={<><h2>{t('Official latest announcements', 'அதிகாரப்பூர்வ அண்மை அறிவிப்புகள்')}</h2><p>{t('Latest Tamil Nadu government posts from @tndipr', '@tndipr பக்கத்தின் அண்மைத் தமிழ்நாடு அரசுப் பதிவுகள்')}</p></>}>{news === 'loading' ? <NoticeBlanks n={HOME_NOTICES} /> : list.map(a => <NoticeCard key={a.id} a={a} />)}</Row>
        <NewsState />
        <Link className="more" to="/announcements" hidden={news === 'failed'}><span>{t('View all announcements', 'அனைத்து அறிவிப்புகளையும் காண்க')}</span><Arrow /></Link>
      </div>
    </section>
  );
}

function Initiatives() {
  const { t, i, initiatives, upcoming } = useApp();
  const [cards, at] = useTurns(initiatives.map(x => x.photos.length), CARD_PHOTO_MS);
  return (
    <section className="section initiatives" id="initiatives">
      <Photo className="ribbons" size={1920} src="/assets/ribbons.webp" alt="" loading="lazy" />
      <div className="wrap">
        <Row as="ul" keep="live" arrows={false} inner={cards} className="init-cards" head={<><h2>{t('Our initiatives', 'நமது முன்னெடுப்புகள்')}</h2></>}>
          {initiatives.map((x, c) => <InitiativeCard key={x.id} tag={t('Live', 'நடப்பில்')} live at={at[c]} title={x.title[i]} text={x.aim[i]} photos={x.photos} to={'/initiatives/' + x.id} />)}
        </Row>
        <Row as="ul" keep="digital" arrows={false} className="init-cards" head={<><h2>{t('Digital Ambattur', 'டிஜிட்டல் அம்பத்தூர்')}</h2></>}>
          {upcoming.map(x => <InitiativeCard key={x.id} tag={t('upcoming', 'விரைவில்')} title={x.title[i]} text={x.value[i]} photos={x.photos} register={x.register} focus={x.focus} />)}
        </Row>
      </div>
    </section>
  );
}

function Watch() {
  const { t, videos } = useApp();
  if (!videos.length) return null;
  return (
    <section className="section watch" id="watch">
      <div className="wrap">
        <Row as="ul" keep="videos" className="cards videos" head={<h2>{t('Interviews & Events', 'நேர்காணல்களும் நிகழ்வுகளும்')}</h2>}>{videos.slice(0, HOME_VIDEOS).map(v => <VideoCard key={v.id} v={v} />)}</Row>
        <Link className="more" to="/videos"><span>{t('View all interviews & events', 'அனைத்து நேர்காணல்களையும் நிகழ்வுகளையும் காண்க')}</span><Arrow /></Link>
      </div>
    </section>
  );
}

// A short way into the scheme finder
function SchemesBand() {
  const { t } = useApp();
  return (
    <Reveal as="section" className="section schemes-band" id="schemes">
      <div className="wrap">
        <div>
          <div className="head"><h2>{t('Government schemes for you', 'உங்களுக்கான அரசுத் திட்டங்கள்')}</h2></div>
          <p>{t('Pensions, health cover, study support, business loans. Answer three short questions, by tapping or by voice, and see which schemes may suit your family.', 'ஓய்வூதியம், மருத்துவக் காப்பீடு, கல்வி உதவி, தொழில் கடன். மூன்று சிறு கேள்விகளுக்குத் தட்டியோ பேசியோ பதிலளித்து, உங்கள் குடும்பத்திற்குப் பொருந்தும் திட்டங்களைப் பாருங்கள்.')}</p>
          <Link className="find" to="/schemes/find">{t('Find my schemes', 'என் திட்டங்களைக் கண்டறி')}<Arrow /></Link>
        </div>
        <SchemeMap />
      </div>
    </Reveal>
  );
}

function AppBanner() {
  const { t } = useApp();
  return (
    <Reveal as="section" className="app" id="app">
      <div className="wrap app-in">
        <div>
          <h2>{t('Want to raise a complaint?', 'புகார் அளிக்க வேண்டுமா?')}</h2>
          <p>{t('Use our app, Namma MLA, or this website.', 'எங்கள் “நம்ம MLA” செயலியையோ இந்த இணையதளத்தையோ பயன்படுத்துங்கள்.')}</p>
        </div>
        <div className="app-links">
        <Link className="get line" to="/complaint">{t('Raise a complaint', 'புகார் அளிக்க')}</Link>
        <a className="get" href={APP_URL} target="_blank" rel="noopener" aria-label={t('Download Namma MLA on Google Play', 'Google Play-யில் நம்ம MLA-வைப் பதிவிறக்குக')}><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16 4v16M8.5 13.5 16 21l7.5-7.5M5 27.5h22" /></svg><span>{t('Download app', 'செயலியைப் பதிவிறக்குக')}</span></a>
        </div>
      </div>
    </Reveal>
  );
}

export default function Home() {
  return <><Hero /><Announcements /><Initiatives /><Watch /><SchemesBand /><AppBanner /></>;
}
