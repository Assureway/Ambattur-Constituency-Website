import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { useApp } from '../lib/app.jsx';

export default function Layout() {
  const { t, toastMsg } = useApp();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 0);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <a className="skip" href="#main">{t('Skip to content', 'உள்ளடக்கத்திற்குச் செல்லவும்')}</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
      <div className="toast" id="toast" role="status" hidden={!toastMsg}>{toastMsg}</div>
    </>
  );
}
