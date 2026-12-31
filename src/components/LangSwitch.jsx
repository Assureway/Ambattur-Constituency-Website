import { useApp } from '../lib/app.jsx';

// Tamil on the left, English on the right; the white capsule slides to the language in use
export default function LangSwitch() {
  const { lang, setLang } = useApp();
  const ta = lang === 'ta';
  return (
    <button className="lang-switch" role="switch" aria-checked={ta} aria-label="தமிழ் (Tamil)" onClick={() => setLang(ta ? 'en' : 'ta')}>
      <span lang="ta">தமிழ்</span><span lang="en">English</span>
    </button>
  );
}
