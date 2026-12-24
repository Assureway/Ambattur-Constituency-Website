import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';

// Replace the map position with the exact office location once it is confirmed.
const MAP = 'https://www.openstreetmap.org/export/embed.html?bbox=80.1300%2C13.0950%2C80.1800%2C13.1330&layer=mapnik&marker=13.1143%2C80.1548';

export default function Contact() {
  const { t } = useApp();
  const tbc = t('To be confirmed', 'உறுதிசெய்யப்பட வேண்டும்');
  return (
    <>
      <PageHead title={t('Contact', 'தொடர்பு')} />
      <div className="library"><div className="wrap contact-grid">
        <div>
          <dl className="facts">
            <dt>{t('Address', 'முகவரி')}</dt><dd>{t('MLA Office, Ambattur, Chennai 600 053 (to be confirmed)', 'ச.ம.உ. அலுவலகம், அம்பத்தூர், சென்னை 600 053 (உறுதிசெய்யப்பட வேண்டும்)')}</dd>
            <dt>{t('Phone', 'தொலைபேசி')}</dt><dd>{tbc}</dd>
            <dt>{t('Email', 'மின்னஞ்சல்')}</dt><dd>{tbc}</dd>
            <dt>{t('Hours', 'நேரம்')}</dt><dd>{t('Monday to Friday, 10 am to 5.30 pm', 'திங்கள் – வெள்ளி, காலை 10 – மாலை 5.30')}</dd>
          </dl>
        </div>
        <iframe className="map" title={t('Map of Ambattur', 'அம்பத்தூர் வரைபடம்')} src={MAP} loading="lazy" />
      </div></div>
    </>
  );
}
