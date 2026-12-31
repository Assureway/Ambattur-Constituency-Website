import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import { helplines, office, people, samplePeople, tel } from '../data/contact.js';

// Replace the map position with the exact office location once it is confirmed.
const MAP = 'https://www.openstreetmap.org/export/embed.html?bbox=80.1300%2C13.0950%2C80.1800%2C13.1330&layer=mapnik&marker=13.1143%2C80.1548';

const Phone = () => <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4h3l1.500 4-2 1.500a10 10 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z" /></svg>;

export default function Contact() {
  const { t, i } = useApp();
  const tbc = !office.confirmed && <small className="tbc">{t('to be confirmed', 'உறுதிசெய்யப்பட வேண்டும்')}</small>;
  return (
    <>
      <PageHead title={t('Contact', 'தொடர்பு')} />
      <div className="library contact"><div className="wrap">
        <div className="contact-grid">
          <div>
            <dl className="facts">
              <dt>{t('MLA office, Ambattur', 'ச.ம.உ. அலுவலகம், அம்பத்தூர்')}</dt><dd>{office.address[i]}</dd>
              <dt>{t('Phone', 'தொலைபேசி')} {tbc}</dt><dd><a href={tel(office.phone)}>{office.phone}</a></dd>
              <dt>{t('Email', 'மின்னஞ்சல்')} {tbc}</dt><dd><a href={'mailto:' + office.email}>{office.email}</a></dd>
              <dt>{t('Hours', 'நேரம்')}</dt><dd>{office.hours[i]}</dd>
            </dl>
          </div>
          <iframe className="map" title={t('Map of Ambattur', 'அம்பத்தூர் வரைபடம்')} src={MAP} loading="lazy" />
        </div>

        <section aria-labelledby="numbers">
          <div className="head"><h2 id="numbers">{t('Important numbers', 'முக்கிய எண்கள்')}</h2></div>
          <div className="lines">
            {helplines.map(group => (
              <div key={group.title[0]} className={'line-group' + (group.urgent ? ' urgent' : '')}>
                <h3>{group.title[i]}</h3>
                <ul>{group.items.map(x => (
                  <li key={x.phone}><a href={tel(x.phone)}><span><b>{x.name[i]}</b>{x.note && <small>{x.note[i]}</small>}</span><strong><Phone />{x.phone}</strong></a></li>
                ))}</ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="people">
          <div className="head"><h2 id="people">{t('Key people in your ward', 'உங்கள் வார்டின் முக்கிய நபர்கள்')}</h2></div>
          {samplePeople && <p className="preview">{t('Sample names and numbers. The real details will be added soon.', 'மாதிரிப் பெயர்களும் எண்களும். உண்மையான விவரங்கள் விரைவில் சேர்க்கப்படும்.')}</p>}
          <ul className="people">{people.map(x => (
            <li key={x.ward}><i aria-hidden="true">{x.ward}</i><span><b>{x.name[i]}</b><small>{t('Ward', 'வார்டு')} {x.ward}</small></span>{samplePeople ? <strong>{x.phone}</strong> : <a href={tel(x.phone)}><Phone />{x.phone}</a>}</li>
          ))}</ul>
        </section>
      </div></div>
    </>
  );
}
