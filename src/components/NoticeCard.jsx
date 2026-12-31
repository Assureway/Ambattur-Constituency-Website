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

// Empty cards of the same size while the posts are loading. The words are for screen readers
export const NoticeBlanks = ({ n }) => Array.from({ length: n }, (_, k) => (
  <article key={k} className="blank" aria-hidden="true"><div className="poster"></div><i></i><i></i><i></i></article>
));
export function NewsState() {
  const { t, news } = useApp();
  if (news === 'loading') return <p className="unseen" role="status">{t('Loading announcements', 'அறிவிப்புகள் ஏற்றப்படுகின்றன')}</p>;
  if (news !== 'failed') return null;
  return <p className="no-news" role="status">{t('Announcements cannot be shown right now. Please try again later, or see ', 'அறிவிப்புகளை இப்போது காட்ட இயலவில்லை. பிறகு முயலவும், அல்லது இங்கே காணவும்: ')}<a href="https://www.instagram.com/tndipr/" target="_blank" rel="noopener">@tndipr {t('on Instagram', '(Instagram)')}</a>.</p>;
}

// Picture, date, four lines and "Read more"
export default function NoticeCard({ a }) {
  const { t, i, fmtDate } = useApp();
  const [bold, rest] = split(a.title[i], a.text[i]);
  return (
    <article>
      <div className="poster"><Photo loading="lazy" className={a.plain ? 'plain' : undefined} alt="" src={a.image} /></div>
      <time dateTime={a.date}>{fmtDate(a.date)}</time>
      <div className="cap" lang={langOf(bold + rest)}>
        <h3><Link className={'stretch' + (bold ? '' : ' plain')} to={'/announcements/' + a.id}>{bold || rest}</Link></h3>
        {bold && rest && <p>{rest}</p>}
      </div>
      <span className="read" aria-hidden="true">{t('Read more', 'மேலும் படிக்க')}</span>
    </article>
  );
}
