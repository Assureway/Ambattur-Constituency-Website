import { useNavigate } from 'react-router-dom';
import { A } from '../lib/host.js';
import TokenCard from './Instagram.jsx';

// The Instagram access token, opened from the Overview or from the warning banner
export default function InstagramToken() {
  const go = useNavigate();
  return (
    <>
      <button className="ad-backlink" onClick={() => go(A())}>← Back to overview</button>
      <div className="ad-head"><h1>Instagram access token</h1></div>
      <TokenCard />
    </>
  );
}
