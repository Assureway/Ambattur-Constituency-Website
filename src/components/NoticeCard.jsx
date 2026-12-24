import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { noticeTypes } from '../data/content.js';
import Photo from './Photo.jsx';

export default function NoticeCard({ a }) {
  const { i, fmtDate } = useApp();
  return (
    <article id={'notice-' + a.id}>
      <Photo alt="" src={a.image || '/assets/banner-' + a.type + '.svg'} style={a.focus ? { objectPosition: a.focus } : undefined} />
      <div className="banner-text">
        <p className="meta"><time dateTime={a.date}>{fmtDate(a.date)}</time><span>{noticeTypes[a.type][i]}</span></p>
        <h3><Link className="stretch" to={'/announcements/' + a.id}>{a.title[i]}</Link></h3>
        <p className="text">{a.text[i]}</p>
      </div>
    </article>
  );
}
