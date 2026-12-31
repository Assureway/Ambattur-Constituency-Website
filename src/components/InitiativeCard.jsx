import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import Photo from './Photo.jsx';
import { Arrow } from './Common.jsx';

// The photos of a card lie on top of each other; photo number `at` is on show and slides in as the one before it leaves.
// lib/turns.js decides when they move.
function Slider({ photos, title, at, focus }) {
  const many = photos.length > 1, out = (at + photos.length - 1) % photos.length;
  const moved = useRef(false); // no movement when the page opens
  if (at) moved.current = true;
  return (
    <div className={'slider' + (moved.current ? ' moved' : '')}>
      {photos.map((p, n) => (
        <div key={p} className={'shot' + (n === at ? ' on' : many && n === out ? ' out' : '')} aria-hidden={n !== at}>
          <Photo src={p} alt={many ? `${title} (${n + 1}/${photos.length})` : title} loading="lazy" style={focus ? { objectPosition: focus } : undefined} />
        </div>))}
      {many && <span className="at" aria-hidden="true">{at + 1} / {photos.length}</span>}
    </div>
  );
}

export default function InitiativeCard({ title, text, photos, to, tag, live, register, focus, at = 0 }) {
  const { t } = useApp();
  return (
    <li className="init-card">
      <Slider photos={photos} title={title} at={at} focus={focus} />
      <span className={'tag' + (live ? ' live-tag' : '')}>{tag}</span>
      {register && <Link className="register" to={register}>{t('Register now', 'பதிவு செய்க')}</Link>}
      <div className="init-body">
        <h3>{to ? <Link className="stretch" to={to}>{title}</Link> : title}</h3>
        <p>{text}</p>
      </div>
      {to && <Link className="go" to={to} aria-hidden="true" tabIndex={-1}><Arrow /></Link>}
    </li>
  );
}
