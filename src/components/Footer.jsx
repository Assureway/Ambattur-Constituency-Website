import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';

export default function Footer() {
  const { t } = useApp();
  return (
    <footer className="footer" id="contact">
      <div className="wrap foot-grid">
        <div className="foot-name">
          <h2>{t('Ambattur Constituency', 'அம்பத்தூர் தொகுதி')}</h2>
          <p>{t('Chennai District, Tamil Nadu', 'சென்னை மாவட்டம், தமிழ்நாடு')}</p>
        </div>
        <div>
          <h3>{t('Constituency office', 'தொகுதி அலுவலகம்')}</h3>
          <dl>
            <dt>{t('Address', 'முகவரி')}</dt><dd>{t('MLA Office, Ambattur, Chennai 600 053 (to be confirmed)', 'ச.ம.உ. அலுவலகம், அம்பத்தூர், சென்னை 600 053 (உறுதிசெய்யப்பட வேண்டும்)')}</dd>
            <dt>{t('Hours', 'நேரம்')}</dt><dd>{t('Monday to Friday, 10 am to 5.30 pm', 'திங்கள் – வெள்ளி, காலை 10 – மாலை 5.30')}</dd>
            <dt>{t('Phone and email', 'தொலைபேசி, மின்னஞ்சல்')}</dt><dd>{t('To be confirmed', 'உறுதிசெய்யப்பட வேண்டும்')}</dd>
          </dl>
        </div>
        <nav aria-label="Quick links">
          <h3>{t('Quick links', 'விரைவு இணைப்புகள்')}</h3>
          <ul>
            <li><Link to="/announcements">{t('Announcements', 'அறிவிப்புகள்')}</Link></li>
            <li><Link to="/videos">{t('Speeches and videos', 'உரைகளும் காணொளிகளும்')}</Link></li>
            <li><Link to={{ pathname: '/', hash: '#initiatives' }}>{t('Initiatives', 'முன்னெடுப்புகள்')}</Link></li>
            <li><Link to="/contact">{t('Contact', 'தொடர்பு')}</Link></li>
            <li><Link to="/privacy">{t('Privacy', 'தனியுரிமை')}</Link></li>
            <li><Link to="/terms">{t('Terms of use', 'பயன்பாட்டு விதிமுறைகள்')}</Link></li>
          </ul>
        </nav>
        <nav aria-label="Government services">
          <h3>{t('Government services', 'அரசு சேவைகள்')}</h3>
          <ul>
            <li><a href="https://www.tn.gov.in">{t('Government of Tamil Nadu', 'தமிழ்நாடு அரசு')}</a></li>
            <li><a href="https://chennaicorporation.gov.in">{t('Greater Chennai Corporation', 'பெருநகர சென்னை மாநகராட்சி')}</a></li>
            <li><a href="https://chennai.nic.in">{t('Chennai District', 'சென்னை மாவட்டம்')}</a></li>
            <li><a href="https://www.tnesevai.tn.gov.in">{t('e-Sevai services', 'இ-சேவை')}</a></li>
            <li><a href="https://rtionline.tn.gov.in">{t('RTI information', 'தகவல் அறியும் உரிமை')}</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
