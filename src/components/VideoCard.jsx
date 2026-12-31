import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { embed } from '../lib/embed.js';
import { kinds } from '../data/content.js';
import Photo from './Photo.jsx';

// YouTube videos show their own YouTube thumbnail; others show v.image.
// The video sits on top and plays inside the card; its title and description are below
export default function VideoCard({ v }) {
  const { t, i, toast } = useApp();
  const nav = useNavigate();
  const [playing, setPlaying] = useState(false);
  const e = v.url ? embed(v.url) : {};
  const cover = v.smallCover && e.smallCover || e.cover;
  const play = () => {
    if (!v.url) toast(t('This video has not been added yet.', 'இந்தக் காணொளி இன்னும் சேர்க்கப்படவில்லை.'));
    else if (e.link) nav('/videos/' + v.id);
    else setPlaying(true);
  };
  return (
    <li data-type={v.type}>
      {playing && e.frame ? <iframe className="card-video" src={e.frame + '?autoplay=1'} title={v.title[i]} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : playing ? <video className="card-video" src={e.file} controls autoPlay />
        : <button onClick={play} aria-label={t('Play: ', 'இயக்கு: ') + v.title[i]}>
            <span className={'thumb' + (v.type === 'speech' && !cover ? ' person' : '')}>{(cover || v.image) && <Photo src={cover || v.image} backup={e.smallCover} alt="" loading="lazy" />}<span className="play" aria-hidden="true"></span></span>
          </button>}
      <h3>{v.url ? <Link to={'/videos/' + v.id}>{v.title[i]}</Link> : v.title[i]}</h3>
      <span className="kind">{kinds[v.type][i]}</span>
      {v.text && <p>{v.text[i]}</p>}
    </li>
  );
}
