import { useParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import InitiativeCard from '../components/InitiativeCard.jsx';
import Extras from '../components/Extras.jsx';
import Photo from '../components/Photo.jsx';
import Row from '../components/Row.jsx';
import NotFound from './NotFound.jsx';

export default function InitiativeDetail() {
  const { id } = useParams();
  const { t, i, initiatives } = useApp();
  const x = initiatives.find(n => n.id === id);
  if (!x) return <NotFound />;
  return (
    <>
      <PageHead title={x.title[i]} parent="/#initiatives" />
      <div className="library"><div className="wrap"><article className="detail">
        <h2 className="detail-sub first">{t('Aim', 'நோக்கம்')}</h2>
        <p className="detail-text">{x.aim[i]}</p>
        <h2 className="detail-sub">{t('Progress', 'முன்னேற்றம்')}</h2>
        <p className="detail-text">{x.progress[i]}</p>
        <Extras list={x.extras} />
        <h2 className="detail-sub">{t('Photos', 'புகைப்படங்கள்')}</h2>
        <ul className="photos">{x.photos.map(p => <li key={p}><Photo src={p} alt="" loading="lazy" /></li>)}</ul>
      </article></div></div>
      <section className="section initiatives">
        <Photo className="ribbons" size={1920} src="/assets/ribbons.webp" alt="" loading="lazy" />
        <div className="wrap">
          <Row key={id} as="ul" arrows={false} className="init-cards" head={<h2>{t('Other initiatives', 'பிற முன்னெடுப்புகள்')}</h2>}>
            {initiatives.filter(n => n !== x).map(n => <InitiativeCard key={n.id} tag={t('Live', 'நடப்பில்')} live title={n.title[i]} text={n.aim[i]} photos={n.photos} to={'/initiatives/' + n.id} />)}
          </Row>
        </div>
      </section>
    </>
  );
}
