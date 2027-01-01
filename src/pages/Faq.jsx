import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import { faqs } from '../data/faq.js';

export default function Faq() {
  const { t, i } = useApp();
  const { hash, key } = useLocation();
  // A link such as /faq#lost-ticket opens that answer
  useEffect(() => { const d = hash && document.getElementById(hash.slice(1)); if (d?.tagName === 'DETAILS') d.open = true; }, [hash, key]);
  return (
    <>
      <PageHead title={t('Frequently asked questions', 'அடிக்கடி கேட்கப்படும் கேள்விகள்')} />
      <div className="library"><div className="wrap faq">
        {faqs.map(x => (
          <details key={x.id} id={x.id}>
            <summary><h2>{x.q[i]}</h2><svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6" /></svg></summary>
            <div><p>{x.a[i]}</p>{x.link && <p><Link to={x.link[0]}>{x.link[1][i]}</Link></p>}</div>
          </details>
        ))}
      </div></div>
    </>
  );
}
