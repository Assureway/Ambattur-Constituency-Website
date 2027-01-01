import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import { mapPlace, tel } from '../data/contact.js';

const MAP = `https://www.google.com/maps?q=${encodeURIComponent(mapPlace)}&z=16&output=embed`;
const ROUTE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapPlace)}`;

const Phone = () => <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4h3l1.500 4-2 1.500a10 10 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z" /></svg>;
const Pin = () => <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z" /></svg>;

export default function Contact() {
  const { t, i, office, helplines } = useApp();
  return (
    <>
      <PageHead title={t('Contact', 'தொடர்பு')} />
      <div className="library contact"><div className="wrap">
        <div className="contact-grid">
          <div>
            <dl className="facts">
              <dt>{t('MLA office, Ambattur', 'ச.ம.உ. அலுவலகம், அம்பத்தூர்')}</dt><dd>{office.address[i]}<a className="tool route" href={ROUTE} target="_blank" rel="noopener"><Pin />{t('Get directions', 'வழி காட்டு')}</a></dd>
              <dt>{t('Phone', 'தொலைபேசி')}</dt><dd><a href={tel(office.phone)}>{office.phone}</a></dd>
              <dt>{t('Email', 'மின்னஞ்சல்')}</dt><dd><a href={'mailto:' + office.email}>{office.email}</a></dd>
              <dt>{t('Hours', 'நேரம்')}</dt><dd>{office.hours[i]}</dd>
            </dl>
          </div>
          <iframe className="map" title={t('Map: Ambattur MLA office', 'வரைபடம்: அம்பத்தூர் ச.ம.உ. அலுவலகம்')} src={MAP} loading="lazy" />
        </div>

        <section aria-labelledby="numbers">
          <div className="head"><h2 id="numbers">{t('Important numbers', 'முக்கிய எண்கள்')}</h2></div>
          <div className="lines">
            {helplines.map(group => (
              <div key={group.title[0]} className={'line-group' + (group.urgent ? ' urgent' : '')}>
                <h3>{group.title[i]}</h3>
                <ul>{group.items.map(x => (
                  <li key={x.name[0] + x.phone}><a href={tel(x.phone)}><span><b>{x.name[i]}</b>{x.note && <small>{x.note[i]}</small>}</span><strong><Phone />{x.phone}</strong></a></li>
                ))}</ul>
              </div>
            ))}
          </div>
        </section>
      </div></div>
    </>
  );
}
