import { Link, useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import Photo from '../components/Photo.jsx';
import NotFound from './NotFound.jsx';

export default function InitiativeDetail() {
  const { id } = useParams();
  const { t, i, initiatives } = useApp();
  const x = initiatives.find(n => n.id === id);
  if (!x) return <NotFound />;
  return (
    <>
      <PageHead title={x.title[i]} to={{ pathname: '/', hash: '#initiatives' }} back={['Back to initiatives', 'முன்னெடுப்புகளுக்குத் திரும்பு']} />
      <div className="library"><div className="wrap"><article className="detail">
        <h2 className="detail-sub first">{t('Aim', 'நோக்கம்')}</h2>
        <p className="detail-text">{x.aim[i]}</p>
        <h2 className="detail-sub">{t('Progress', 'முன்னேற்றம்')}</h2>
        <p className="detail-text">{x.progress[i]}</p>
        <h2 className="detail-sub">{t('Photos', 'புகைப்படங்கள்')}</h2>
        <ul className="photos">{x.photos.map(p => <li key={p}><Photo src={p} alt="" loading="lazy" /></li>)}</ul>
        <h2 className="detail-sub">{t('Other initiatives', 'பிற முன்னெடுப்புகள்')}</h2>
        <ul className="related">{initiatives.filter(n => n !== x).map(n => <li key={n.id}><Link to={'/initiatives/' + n.id}>{n.title[i]}</Link></li>)}</ul>
      </article></div></div>
    </>
  );
}
