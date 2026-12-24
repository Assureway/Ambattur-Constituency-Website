import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/app.jsx';
import NoticeCard from '../components/NoticeCard.jsx';
import { PageHead } from '../components/Common.jsx';

const PAGE_SIZE = 6;
const tabs = [['all', 'All', 'அனைத்தும்'], ['infra', 'Infrastructure', 'உள்கட்டமைப்பு'], ['util', 'Public utilities', 'பொதுப் பயன்பாடு'], ['health', 'Health', 'சுகாதாரம்'], ['education', 'Education', 'கல்வி'], ['community', 'Community', 'சமூகம்']];

export default function Announcements() {
  const { t, announcements } = useApp();
  const [cat, setCat] = useState('all'), [shown, setShown] = useState(PAGE_SIZE);
  const list = announcements.filter(a => cat === 'all' || a.type === cat);
  const box = useRef(), focusAt = useRef(null);
  useEffect(() => {
    if (focusAt.current == null) return;
    const el = box.current.children[focusAt.current]; focusAt.current = null;
    if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  }, [shown]);
  const n = list.length;
  return (
    <>
      <PageHead title={t('All announcements', 'அனைத்து அறிவிப்புகள்')} />
      <div className="library"><div className="wrap">
        <div className="list-bar">
          <div className="filters" role="group" aria-label="Filter announcements">
            {tabs.map(([k, en, ta]) => <button key={k} aria-pressed={cat === k} onClick={() => { setCat(k); setShown(PAGE_SIZE); }}>{t(en, ta)}</button>)}
          </div>
          <p className="count" id="count" role="status">{n + ' ' + t(n === 1 ? 'announcement' : 'announcements', n === 1 ? 'அறிவிப்பு' : 'அறிவிப்புகள்')}</p>
        </div>
        <div className="listing" id="notices" ref={box}>{list.slice(0, shown).map(a => <NoticeCard key={a.id} a={a} />)}</div>
        <button className="load-more" id="load-more" hidden={n <= shown} onClick={() => { focusAt.current = shown; setShown(shown + PAGE_SIZE); }}>{t('Show more announcements', 'மேலும் அறிவிப்புகளைக் காட்டு')}</button>
      </div></div>
    </>
  );
}
