import { Link, useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { noticeTypes } from '../data/content.js';
import { PageHead } from '../components/Common.jsx';
import Photo from '../components/Photo.jsx';
import NotFound from './NotFound.jsx';

export default function AnnouncementDetail() {
  const { id } = useParams();
  const { t, i, announcements, fmtDate } = useApp();
  const a = announcements.find(x => x.id === id);
  if (!a) return <NotFound />;
  const more = announcements.filter(x => x !== a).slice(0, 3);
  return (
    <>
      <PageHead title={a.title[i]} to="/announcements" back={['Back to all announcements', 'அனைத்து அறிவிப்புகளுக்கும் திரும்பு']} />
      <div className="library"><div className="wrap"><article className="detail">
        <p className="meta"><time dateTime={a.date}>{fmtDate(a.date)}</time><span>{noticeTypes[a.type][i]}</span></p>
        <Photo className="detail-img" alt="" src={a.image || '/assets/banner-' + a.type + '.svg'} style={a.focus ? { objectPosition: a.focus } : undefined} />
        <p className="detail-text">{a.text[i]}</p>
        <h2 className="detail-sub">{t('More announcements', 'மேலும் அறிவிப்புகள்')}</h2>
        <ul className="related">{more.map(x => <li key={x.id}><Link to={'/announcements/' + x.id}>{x.title[i]}</Link><span>{fmtDate(x.date)}</span></li>)}</ul>
      </article></div></div>
    </>
  );
}
