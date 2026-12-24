import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';

export default function Search({ onPick }) {
  const { t, i, announcements, videos, initiatives, toast } = useApp();
  const [q, setQ] = useState('');
  const [openBox, setOpenBox] = useState(false);
  const box = useRef();
  const nav = useNavigate();
  const text = q.trim().toLowerCase();

  useEffect(() => {
    const out = e => { if (!box.current?.contains(e.target)) setOpenBox(false); };
    const esc = e => e.key === 'Escape' && setOpenBox(false);
    document.addEventListener('click', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => setOpenBox(false), [i]);

  const hits = !text ? [] : [
    ...announcements.filter(a => [...a.title, ...a.text].join(' ').toLowerCase().includes(text)).map(a => ({ key: 'a' + a.id, label: a.title[i], run: () => nav('/announcements/' + a.id) })),
    ...initiatives.filter(x => x.title.join(' ').toLowerCase().includes(text)).map(x => ({ key: 'i' + x.id, label: x.title[i], run: () => nav('/initiatives/' + x.id) })),
    ...videos.filter(v => v.title.join(' ').toLowerCase().includes(text)).map(v => ({ key: 'v' + v.id, label: v.title[i], run: () => v.url ? nav('/videos/' + v.id) : toast(t('This video has not been added yet.', 'இந்தக் காணொளி இன்னும் சேர்க்கப்படவில்லை.')) }))
  ];

  return (
    <div className="search" ref={box}>
      <svg className="ico" aria-hidden="true" viewBox="0 0 32 32"><path d="M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM21 21l7 7" /></svg>
      <input id="q" type="search" value={q} placeholder={t('Search', 'தேடுக')} aria-label="Search announcements, videos and initiatives" autoComplete="off"
        onChange={e => { setQ(e.target.value); setOpenBox(true); }} />
      <div id="results" className="results" hidden={!openBox || !text}>
        {hits.length ? hits.map(h => <button key={h.key} onClick={() => { setOpenBox(false); onPick?.(); h.run(); }}>{h.label}</button>)
          : <p>{t('Nothing found. Try another word.', 'எதுவும் கிடைக்கவில்லை. வேறு சொல்லை முயலவும்.')}</p>}
      </div>
    </div>
  );
}
