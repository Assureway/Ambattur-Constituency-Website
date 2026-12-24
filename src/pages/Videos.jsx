import { useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { kinds } from '../data/content.js';
import { PageHead, usePlay } from '../components/Common.jsx';

export default function Videos() {
  const { t, i, videos } = useApp();
  const play = usePlay();
  const [f, setF] = useState('all');
  const tabs = [['all', 'All', 'அனைத்தும்'], ['speech', 'MLA speeches', 'ச.ம.உ. உரைகள்'], ['event', 'Event videos', 'நிகழ்வுக் காணொளிகள்']];
  return (
    <>
      <PageHead title={t('All videos', 'அனைத்துக் காணொளிகள்')} />
      <div className="library"><div className="wrap">
        <div className="filters" role="group" aria-label="Filter videos">
          {tabs.map(([k, en, ta]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{t(en, ta)}</button>)}
        </div>
        <ul className="cards" id="cards">
          {videos.filter(v => f === 'all' || v.type === f).map(v => (
            <li key={v.id}><button data-type={v.type} onClick={() => play(v)}>
              <span className={'thumb' + (v.type === 'speech' ? ' person' : '')}>{v.image && <img src={v.image} alt="" loading="lazy" />}<span className="play" aria-hidden="true"></span></span>
              <b>{v.title[i]}</b><span className="kind">{kinds[v.type][i]}</span>
            </button></li>
          ))}
        </ul>
      </div></div>
    </>
  );
}
