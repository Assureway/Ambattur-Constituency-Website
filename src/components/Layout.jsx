import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { useApp } from '../lib/app.jsx';
import { here, track } from '../lib/back.js';

// Going back, or reloading, returns the reader to where they were on the page, even if the address ends in a section such as #initiatives
history.scrollRestoration = 'manual';
// The page is still growing while it loads, so the position is held for a moment, or until the reader scrolls
function hold(y) {
  const end = performance.now() + 1500, input = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  let id;
  const stop = () => { cancelAnimationFrame(id); input.forEach(k => removeEventListener(k, stop)); };
  const step = () => { scrollTo({ top: y, behavior: 'instant' }); performance.now() < end ? id = requestAnimationFrame(step) : stop(); };
  input.forEach(k => addEventListener(k, stop, { passive: true }));
  step();
  return stop;
}

export default function Layout() {
  const { t, toastMsg } = useApp();
  const place = useLocation(), action = useNavigationType();
  const { pathname, hash, key } = place;
  const page = useRef(pathname);
  track(place, action);
  // Before the page is painted, so that the place to return to is read before the browser moves the shorter or longer page
  useLayoutEffect(() => {
    const y = action === 'POP' ? here().y : undefined;
    const moved = page.current !== pathname;
    page.current = pathname;
    const save = () => { here().y = scrollY; };
    const stop = y === undefined ? null : hold(y);
    addEventListener('scroll', save, { passive: true });
    const end = () => { stop?.(); removeEventListener('scroll', save); };
    if (stop) return end;
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 0);
    else window.scrollTo({ top: 0, behavior: moved ? 'instant' : 'auto' });
    return end;
  }, [key]);
  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main').focus(); }}>{t('Skip to content', 'உள்ளடக்கத்திற்குச் செல்லவும்')}</a>
      <Header />
      <main id="main" tabIndex="-1"><Outlet /></main>
      <Footer />
      <div className="toast" id="toast" role="status" hidden={!toastMsg}>{toastMsg}</div>
    </>
  );
}
