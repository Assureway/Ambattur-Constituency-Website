import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';

export default function NotFound() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t('Page not found', 'பக்கம் கிடைக்கவில்லை')} />
      <div className="library"><div className="wrap"><p className="detail-text">{t('This page does not exist. ', 'இந்தப் பக்கம் இல்லை. ')}<Link to="/">{t('Go to the home page', 'முகப்புப் பக்கத்திற்குச் செல்க')}</Link></p></div></div>
    </>
  );
}
