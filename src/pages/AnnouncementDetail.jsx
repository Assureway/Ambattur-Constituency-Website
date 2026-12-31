import { useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { noticeTypes } from '../data/content.js';
import { PageHead } from '../components/Common.jsx';
import NoticeCard from '../components/NoticeCard.jsx';
import Photo from '../components/Photo.jsx';
import Reveal from '../components/Reveal.jsx';
import NotFound from './NotFound.jsx';

export default function AnnouncementDetail() {
  const { id } = useParams();
  const { t, i, announcements, fmtDate } = useApp();
  const a = announcements.find(x => x.id === id);
  if (!a) return <NotFound />;
  const more = announcements.filter(x => x !== a).slice(0, 4);
  return (
    <>
      <PageHead title={a.title[i]} parent="/announcements" />
      <div className="library"><div className="wrap"><article className="detail notice">
        <Photo className="detail-img" alt="" src={a.image || '/assets/banner-' + a.type + '.svg'} style={a.focus ? { objectPosition: a.focus } : undefined} />
        <div>
        <p className="meta"><time dateTime={a.date}>{fmtDate(a.date)}</time><span>{a.link ? '@tndipr' : noticeTypes[a.type][i]}</span></p>
        {a.text[i] && <p className="detail-text">{a.text[i]}</p>}
        {a.link && <p className="detail-text"><a href={a.link} target="_blank" rel="noopener">{a.video ? t('Watch the video on Instagram', 'காணொளியை Instagram-இல் காண்க') : t('View the original post on Instagram', 'மூலப் பதிவை Instagram-இல் காண்க')}</a></p>}
        </div>
      </article>
        <Reveal><div className="head"><h2>{t('More announcements', 'மேலும் அறிவிப்புகள்')}</h2></div>
          <div className="posters">{more.map(x => <NoticeCard key={x.id} a={x} />)}</div></Reveal>
      </div></div>
    </>
  );
}
