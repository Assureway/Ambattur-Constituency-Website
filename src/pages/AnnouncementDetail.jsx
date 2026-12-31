import Extras from '../components/Extras.jsx';
import { useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import NoticeCard, { NewsState, NoticeBlanks } from '../components/NoticeCard.jsx';
import Photo from '../components/Photo.jsx';
import Reveal from '../components/Reveal.jsx';
import NotFound from './NotFound.jsx';

export default function AnnouncementDetail() {
  const { id } = useParams();
  const { t, i, announcements, news, fmtDate } = useApp();
  const a = announcements.find(x => x.id === id);
  if (news !== 'ready') return (
    <>
      <PageHead title={t('Announcement', 'அறிவிப்பு')} parent="/announcements" />
      <div className="library"><div className="wrap"><NewsState />{news === 'loading' && <div className="posters"><NoticeBlanks n={4} /></div>}</div></div>
    </>
  );
  if (!a) return <NotFound />;
  const more = announcements.filter(x => x !== a).slice(0, 4);
  return (
    <>
      <PageHead title={a.title[i]} parent="/announcements" />
      <div className="library"><div className="wrap"><article className="detail notice">
        <Photo className="detail-img" alt="" src={a.image} />
        <div>
        <p className="meta"><time dateTime={a.date}>{fmtDate(a.date)}</time><span>@tndipr</span></p>
        {a.text[i] && <p className="detail-text">{a.text[i]}</p>}
        <Extras list={a.extras} />
        {a.link && <p className="detail-text"><a href={a.link} target="_blank" rel="noopener">{a.video ? t('Watch the video on Instagram', 'காணொளியை Instagram-இல் காண்க') : t('View the original post on Instagram', 'மூலப் பதிவை Instagram-இல் காண்க')}</a></p>}
        </div>
      </article>
        <Reveal><div className="head"><h2>{t('More announcements', 'மேலும் அறிவிப்புகள்')}</h2></div>
          <div className="posters">{more.map(x => <NoticeCard key={x.id} a={x} />)}</div></Reveal>
      </div></div>
    </>
  );
}
