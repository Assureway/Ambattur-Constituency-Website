import { useEffect, useRef } from 'react';
import { useApp } from '../lib/app.jsx';
import { useKept } from '../lib/back.js';
import NoticeCard, { NewsState, NoticeBlanks } from '../components/NoticeCard.jsx';
import { PageHead } from '../components/Common.jsx';

const PAGE_SIZE = 12;

export default function Announcements() {
  const { t, announcements, news } = useApp();
  const [shown, setShown] = useKept('shown', PAGE_SIZE);
  const box = useRef(), focusAt = useRef(null);
  useEffect(() => {
    if (focusAt.current == null) return;
    const el = box.current.children[focusAt.current]; focusAt.current = null;
    if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  }, [shown]);
  const n = announcements.length;
  return (
    <>
      <PageHead title={t('All announcements', 'அனைத்து அறிவிப்புகள்')} />
      <div className="library"><div className="wrap">
        <NewsState />
        <div className="list-bar" hidden={news !== 'ready'}>
          <p className="count" id="count" role="status">{n + ' ' + t(n === 1 ? 'announcement' : 'announcements', n === 1 ? 'அறிவிப்பு' : 'அறிவிப்புகள்')}</p>
        </div>
        <div className="posters" id="notices" ref={box}>{news === 'loading' ? <NoticeBlanks n={shown} /> : announcements.slice(0, shown).map(a => <NoticeCard key={a.id} a={a} />)}</div>
        <button className="load-more" id="load-more" hidden={n <= shown} onClick={() => { focusAt.current = shown; setShown(shown + PAGE_SIZE); }}>{t('Show more announcements', 'மேலும் அறிவிப்புகளைக் காட்டு')}</button>
      </div></div>
    </>
  );
}
