import { useApp } from '../lib/app.jsx';
import { useKept } from '../lib/back.js';
import VideoCard from '../components/VideoCard.jsx';
import { PageHead } from '../components/Common.jsx';

export default function Videos() {
  const { t, videos } = useApp();
  const [f, setF] = useKept('filter', 'all');
  const tabs = [['all', 'All', 'அனைத்தும்'], ['speech', 'Interviews', 'நேர்காணல்கள்'], ['event', 'Events', 'நிகழ்வுகள்']];
  return (
    <>
      <PageHead title={t('All videos', 'அனைத்துக் காணொளிகள்')} />
      <div className="library"><div className="wrap">
        <div className="filters" role="group" aria-label="Filter videos">
          {tabs.map(([k, en, ta]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{t(en, ta)}</button>)}
        </div>
        <ul className="cards" id="cards">
          {videos.filter(v => f === 'all' || v.type === f).map(v => <VideoCard key={v.id} v={v} />)}
        </ul>
      </div></div>
    </>
  );
}
