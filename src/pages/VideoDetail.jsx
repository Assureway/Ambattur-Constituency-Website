import { useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { kinds } from '../data/content.js';
import { PageHead } from '../components/Common.jsx';
import NotFound from './NotFound.jsx';

// YouTube links play inside the page; direct video files use the browser player
function embed(url) {
  try {
    const u = new URL(url);
    const yt = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.hostname.includes('youtube.com') ? (u.searchParams.get('v') || u.pathname.split('/').pop()) : null;
    if (yt) return { frame: 'https://www.youtube-nocookie.com/embed/' + yt };
  } catch {}
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url) ? { file: url } : { link: url };
}

export default function VideoDetail() {
  const { id } = useParams();
  const { t, i, videos, fmtDate } = useApp();
  const v = videos.find(x => x.id === id);
  if (!v) return <NotFound />;
  const e = v.url ? embed(v.url) : {};
  return (
    <>
      <PageHead title={v.title[i]} to="/videos" back={['Back to all videos', 'அனைத்துக் காணொளிகளுக்கும் திரும்பு']} />
      <div className="library"><div className="wrap"><article className="detail">
        <p className="meta">{v.date && <time dateTime={v.date}>{fmtDate(v.date)}</time>}<span>{kinds[v.type][i]}</span></p>
        {e.frame && <iframe className="video-frame" src={e.frame} title={v.title[i]} allow="encrypted-media; picture-in-picture" allowFullScreen />}
        {e.file && <video className="video-frame" src={e.file} controls preload="metadata" />}
        {e.link && <p className="detail-text"><a href={e.link} target="_blank" rel="noopener">{t('Watch this video', 'இந்தக் காணொளியைக் காண்க')}</a></p>}
        {!v.url && <p className="detail-text">{t('This video has not been added yet.', 'இந்தக் காணொளி இன்னும் சேர்க்கப்படவில்லை.')}</p>}
        {v.text && <p className="detail-text">{v.text[i]}</p>}
      </article></div></div>
    </>
  );
}
