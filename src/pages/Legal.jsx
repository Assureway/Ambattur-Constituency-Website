import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';

const privacy = [
  ['Who we are', 'நாங்கள் யார்', 'This website belongs to the office of the Member of the Legislative Assembly (MLA) for Ambattur Constituency, Chennai.', 'இந்த இணையதளம் சென்னை அம்பத்தூர் தொகுதிச் சட்டமன்ற உறுப்பினர் (ச.ம.உ.) அலுவலகத்திற்குச் சொந்தமானது.'],
  ['What we collect', 'நாங்கள் சேகரிப்பவை', 'We do not collect residents\' personal details. There is no sign-up, login or form on this website, and we do not ask for your name, phone number or address.', 'குடியிருப்பாளர்களின் தனிப்பட்ட விவரங்களை நாங்கள் சேகரிப்பதில்லை. இந்த இணையதளத்தில் பதிவு, உள்நுழைவு, படிவம் எதுவும் இல்லை; உங்கள் பெயர், தொலைபேசி எண், முகவரி ஆகியவற்றை நாங்கள் கேட்பதில்லை.'],
  ['Your settings', 'உங்கள் அமைப்புகள்', 'Your choice of language and text size is saved only in your own browser so that it is remembered on your next visit. It is never sent to us.', 'நீங்கள் தேர்ந்தெடுத்த மொழியும் எழுத்து அளவும் உங்கள் உலாவியில் மட்டுமே சேமிக்கப்படும்; அடுத்த வருகையில் நினைவில் இருக்கும். அவை எங்களுக்கு அனுப்பப்படுவதில்லை.'],
  ['Other services', 'பிற சேவைகள்', 'Pages load fonts from Google Fonts, the map on the Contact page from OpenStreetMap, and some videos from YouTube. These services may receive your device\'s address when a page loads. Links to government websites take you to sites we do not run.', 'எழுத்துருக்கள் Google Fonts இலிருந்தும், தொடர்புப் பக்கத்தின் வரைபடம் OpenStreetMap இலிருந்தும், சில காணொளிகள் YouTube இலிருந்தும் ஏற்றப்படுகின்றன. பக்கம் ஏற்றப்படும்போது இச்சேவைகள் உங்கள் சாதன முகவரியைப் பெறலாம். அரசு இணையதளங்களுக்கான இணைப்புகள் எங்களால் நடத்தப்படாத தளங்களுக்குக் கொண்டு செல்லும்.'],
  ['Complaints', 'புகார்கள்', 'Complaints are not handled on this website. Please use the separate mobile app.', 'புகார்கள் இந்த இணையதளத்தில் கையாளப்படுவதில்லை. தனி மொபைல் செயலியைப் பயன்படுத்தவும்.']
];
const terms = [
  ['Use of this website', 'இணையதளப் பயன்பாடு', 'This website gives the public information about announcements, speeches, videos and initiatives in Ambattur Constituency. You may read and share it for personal and community use.', 'இந்த இணையதளம் அம்பத்தூர் தொகுதியின் அறிவிப்புகள், உரைகள், காணொளிகள், முன்னெடுப்புகள் பற்றிய தகவல்களைப் பொதுமக்களுக்கு வழங்குகிறது. தனிப்பட்ட, சமூகப் பயன்பாட்டிற்கு நீங்கள் இதைப் படிக்கவும் பகிரவும் செய்யலாம்.'],
  ['Accuracy', 'துல்லியம்', 'We try to keep the information correct and up to date. Dates, plans and events may change. For anything official, please contact the MLA office.', 'தகவல்களைச் சரியாகவும் புதியதாகவும் வைத்திருக்க முயல்கிறோம். தேதிகள், திட்டங்கள், நிகழ்வுகள் மாறலாம். அதிகாரப்பூர்வத் தகவலுக்கு ச.ம.உ. அலுவலகத்தைத் தொடர்புகொள்ளவும்.'],
  ['Photos, videos and the emblem', 'புகைப்படங்கள், காணொளிகள், அரசு சின்னம்', 'Content on this website may not be copied for commercial use or used to suggest approval by the MLA or the Government of Tamil Nadu. The State emblem may be used only as the law allows.', 'இந்த இணையதளத்தின் உள்ளடக்கத்தை வணிகப் பயன்பாட்டிற்கு நகலெடுக்கவோ, ச.ம.உ. அல்லது தமிழ்நாடு அரசின் ஒப்புதல் உள்ளது போலக் காட்டவோ கூடாது. மாநிலச் சின்னத்தைச் சட்டம் அனுமதிக்கும் அளவிலேயே பயன்படுத்த வேண்டும்.'],
  ['External links', 'வெளி இணைப்புகள்', 'We are not responsible for the content of websites we link to.', 'நாங்கள் இணைக்கும் இணையதளங்களின் உள்ளடக்கத்திற்கு நாங்கள் பொறுப்பல்ல.'],
  ['Changes', 'மாற்றங்கள்', 'These terms may be updated from time to time. The version on this page is the current one.', 'இந்த விதிமுறைகள் அவ்வப்போது புதுப்பிக்கப்படலாம். இந்தப் பக்கத்தில் உள்ளதே தற்போதைய பதிப்பு.']
];

function Legal({ title, rows }) {
  const { t, i } = useApp();
  return (
    <>
      <PageHead title={t(...title)} />
      <div className="library"><div className="wrap"><article className="detail">
        {rows.map(([he, ht, be, bt], n) => <section key={n}><h2 className={'detail-sub' + (n ? '' : ' first')}>{t(he, ht)}</h2><p className="detail-text">{t(be, bt)}</p></section>)}
      </article></div></div>
    </>
  );
}
export const Privacy = () => <Legal title={['Privacy', 'தனியுரிமை']} rows={privacy} />;
export const Terms = () => <Legal title={['Terms of use', 'பயன்பாட்டு விதிமுறைகள்']} rows={terms} />;
