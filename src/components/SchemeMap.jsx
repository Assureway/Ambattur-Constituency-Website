import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { sitePhoto } from '../lib/media.js';
import { outline, residents } from '../data/map.js';

const W = 520, H = 400, ZOOM = 1.75;
const SPOT = [.24, .66]; // where the person stands in the picture when the map has moved in
const PERSON_MS = 5400, ALL_MS = 6000, LEAVE_MS = 350;
const ALL = residents.length;

// AI-made portraits of invented people, not residents
const Face = ({ who }) => <img src={sitePhoto(`/assets/person-${who}.jpg`, 256).src} alt="" width="256" height="256" draggable="false" />;
const near = ([x, y]) => `translate(${(SPOT[0] - ZOOM * x / W) * 100}%, ${(SPOT[1] - ZOOM * y / H) * 100}%) scale(${ZOOM})`;
const at = ([x, y]) => ({ left: x / W * 100 + '%', top: y / H * 100 + '%' });

// The map of Ambattur visits one person at a time and shows a scheme that may suit them, then everyone together.
// Decoration only, so screen readers skip it. It waits while out of view, and stays on the last picture for visitors who prefer no motion.
export default function SchemeMap() {
  const { t, i } = useApp();
  const box = useRef();
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(ALL);
  const [leave, setLeave] = useState(false);
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion:reduce)');
    let seen = false;
    const check = () => { const go = seen && !still.matches; setOn(go); setLeave(false); setStep(go ? 0 : ALL); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; check(); }, { threshold: .25 });
    io.observe(box.current);
    still.addEventListener('change', check);
    return () => { io.disconnect(); still.removeEventListener('change', check); };
  }, []);
  useEffect(() => {
    if (!on) return;
    const ms = step === ALL ? ALL_MS : PERSON_MS;
    const a = setTimeout(() => setLeave(true), ms - LEAVE_MS);
    const b = setTimeout(() => { setLeave(false); setStep((step + 1) % (ALL + 1)); }, ms);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [on, step]);
  const one = residents[step];
  return (
    <div ref={box} className="scheme-map">
      <div className="sheet" aria-hidden="true">
        <div className="view">
          <div className="world" style={{ transform: one ? near(one.at) : 'none' }}>
            <svg viewBox={`0 0 ${W} ${H}`}>
              <path className="water" d={outline.water} />
              <path className="lane" d={outline.lane} />
              <path className="edge" strokeWidth="5" d={outline.mid} />
              <path className="edge" strokeWidth="9" d={outline.big} />
              <path className="road" strokeWidth="3.4" d={outline.mid} />
              <path className="road" strokeWidth="7" d={outline.big} />
              <path className="rail" d={outline.rail} />
              {one && residents.slice(0, step).map(r => <circle key={r.id} className="been" cx={r.at[0]} cy={r.at[1]} r="4.5" />)}
            </svg>
            <span className="lake-name" style={at([92, 300])}>{t('Ambattur Lake', 'அம்பத்தூர் ஏரி')}</span>
          </div>
        </div>
        <span className="town-name">{t('Ambattur', 'அம்பத்தூர்')}</span>
        <div key={step} className={'cast' + (leave ? ' leave' : '')}>
          {one ? <>
            <div className="person" style={{ left: SPOT[0] * 100 + '%', top: SPOT[1] * 100 + '%' }}><Face who={one.id} /></div>
            <div className="offer">
              <b>{one.name[i]}</b>
              <small>{t('May qualify for', 'இது பொருந்தலாம்')}</small>
              <strong><svg viewBox="0 0 24 24"><path d="m4 12.5 5.5 5.5L20 7" /></svg>{one.scheme[i]}</strong>
            </div>
          </> : <div className="everyone">
            {residents.map((r, k) => <div key={r.id} style={{ '--in': 1 + k * .2 + 's' }}><div className="person" style={at(r.at)}><Face who={r.id} /></div><span style={at(r.at)}>{r.scheme[i]}</span></div>)}
          </div>}
        </div>
      </div>
      <p className="map-credit">{t('Illustrative people', 'சித்தரிப்புக்கான நபர்கள்')} · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></p>
    </div>
  );
}
