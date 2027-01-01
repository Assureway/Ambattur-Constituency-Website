import Extras from '../components/Extras.jsx';
import { useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { embed } from '../lib/embed.js';
import { kinds } from '../data/content.js';
import { PageHead } from '../components/Common.jsx';
import Player from '../components/Player.jsx';
import NotFound from './NotFound.jsx';

export default function VideoDetail() {
  const { id } = useParams();
  const { t, i, videos, fmtDate } = useApp();
  const v = videos.find(x => x.id === id);
  if (!v) return <NotFound />;
  const e = v.url ? embed(v.url) : {};
  return (
    <>
      <PageHead title={v.title[i]} parent="/videos" />
      <div className="library"><div className="wrap"><article className="detail">
        <p className="meta">{v.date && <time dateTime={v.date}>{fmtDate(v.date)}</time>}<span>{kinds[v.type][i]}</span></p>
        {(e.frame || e.file) && <Player key={v.id} e={e} title={v.title[i]} className="video-frame" />}
        {e.link && <p className="detail-text"><a href={e.link} target="_blank" rel="noopener">{t('Watch this video', 'இந்தக் காணொளியைக் காண்க')}</a></p>}
        {!v.url && <p className="detail-text">{t('This video has not been added yet.', 'இந்தக் காணொளி இன்னும் சேர்க்கப்படவில்லை.')}</p>}
        {v.text && <p className="detail-text">{v.text[i]}</p>}
        <Extras list={v.extras} />
      </article></div></div>
    </>
  );
}
