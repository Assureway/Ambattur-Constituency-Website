import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { buildIndex, search } from '../lib/search.js';

export default function Search({ onPick }) {
  const { t, i, announcements, videos, initiatives, upcoming, schemes, helplines } = useApp();
  const [q, setQ] = useState('');
  const [openBox, setOpenBox] = useState(false);
  const box = useRef();
  const nav = useNavigate();
  const text = q.trim();

  useEffect(() => {
    const out = e => { if (!box.current?.contains(e.target)) setOpenBox(false); };
    const esc = e => e.key === 'Escape' && setOpenBox(false);
    document.addEventListener('click', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => setOpenBox(false), [i]);

  const index = useMemo(() => buildIndex({ announcements, videos, initiatives, upcoming, schemes, helplines }), [announcements, videos, initiatives, upcoming, schemes, helplines]);
  const hits = useMemo(() => text ? search(index, text) : [], [index, text]);

  return (
    <div className="search" ref={box}>
      <svg className="ico" aria-hidden="true" viewBox="0 0 32 32"><path d="M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM21 21l7 7" /></svg>
      <input id="q" type="search" value={q} placeholder={t('Search', 'தேடுக')} aria-label={t('Search this website', 'இந்த இணையதளத்தில் தேடுக')} autoComplete="off"
        onFocus={() => setOpenBox(true)} onChange={e => { setQ(e.target.value); setOpenBox(true); }} />
      <div id="results" className="results" hidden={!openBox || !text}>
        {hits.length ? hits.map(h => <button key={h.key} onClick={() => { setOpenBox(false); onPick?.(); nav(h.to); }}>{h.label[i]}</button>)
          : <p>{t('Nothing found. Try another word.', 'எதுவும் கிடைக்கவில்லை. வேறு சொல்லை முயலவும்.')}</p>}
      </div>
    </div>
  );
}
