import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import Photo from './Photo.jsx';

// Instagram captions keep their own language, whatever the site is set to
const langOf = s => /[\u0B80-\u0BFF]/.test(s) ? 'ta' : 'en';

// Cards show four lines: a headline in bold, then the text. A long caption without a headline is not bold;
// one that opens with a short exclamation or question is split after it.
function split(title, text) {
  if (text) return title.length > 110 ? ['', title + ' ' + text] : [title, text];
  const m = /^([^!?]{8,80}[!?])\s+([^]+)$/.exec(title);
  return m ? [m[1], m[2]] : title.length > 110 ? ['', title] : [title, ''];
}

// Picture, date, four lines and "Read more"
export default function NoticeCard({ a }) {
  const { t, i, fmtDate } = useApp();
  const [bold, rest] = split(a.title[i], a.text[i]);
  return (
    <article>
      <div className="poster"><Photo loading="lazy" className={a.plain ? 'plain' : undefined} alt="" src={a.image || '/assets/banner-' + a.type + '.svg'} style={a.focus ? { objectPosition: a.focus } : undefined} /></div>
      <time dateTime={a.date}>{fmtDate(a.date)}</time>
      <div className="cap" lang={langOf(bold + rest)}>
        <h3><Link className={'stretch' + (bold ? '' : ' plain')} to={'/announcements/' + a.id}>{bold || rest}</Link></h3>
        {bold && rest && <p>{rest}</p>}
      </div>
      <span className="read" aria-hidden="true">{t('Read more', 'மேலும் படிக்க')}</span>
    </article>
  );
}
