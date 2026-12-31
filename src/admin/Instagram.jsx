import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { ALERT_DAYS, TOKEN_DAYS, fmtDate, tokenStatus, useTokenDate } from '../lib/admin.js';
import Icon from './Icons.jsx';

const day = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const plus = (iso, n) => new Date(new Date(iso).getTime() + n * 864e5);

// The Instagram access token: days left, the renewal date and how to renew. Shown on the Announcements page.
export default function TokenCard() {
  const token = useTokenDate();
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA')), [msg, setMsg] = useState(''), [err, setErr] = useState('');
  // Start from the date already saved, so pressing Save without changing it keeps the count
  useEffect(() => { if (token.value) setDate(new Date(token.value).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })); }, [token.value]);
  const s = tokenStatus(token.value);
  const save = async () => {
    setErr(''); setMsg('');
    try { await token.save(new Date(date + 'T00:00:00+05:30').toISOString()); setMsg('Saved. The 60-day count starts from ' + date + '.'); }
    catch (e) { setErr(e.message || 'Could not save'); }
  };
  const pct = s.days === null ? 0 : Math.min(100, (s.days / TOKEN_DAYS) * 100);
  const warnAt = (ALERT_DAYS / TOKEN_DAYS) * 100;

  return (
    <>
      <p className="ad-muted">The website copies the newest posts of @tndipr every 30 minutes. This needs an access token from Meta, and the token stops working after {TOKEN_DAYS} days.</p>
      <div className="ad-igtop">
        <section className={'ad-card ad-token ' + s.level} aria-labelledby="h-tok">
          <div className="ad-tokhead">
            <span className="ad-ico"><Icon n="clock" /></span>
            <div>
              <h2 id="h-tok">Access token</h2>
              <p className="ad-big">{s.days === null ? 'Date not recorded' : s.left <= 0 ? `Expired ${-s.left} day${s.left === -1 ? '' : 's'} ago` : `${s.left} day${s.left === 1 ? '' : 's'} left`}</p>
            </div>
          </div>
          {token.error && <p className="ad-err">{token.error}</p>}

          <div className="ad-timeline" role="img" aria-label={s.days === null ? 'No date recorded' : `Token is ${s.days} days old of ${TOKEN_DAYS}`}>
            <div className="ad-track"><i style={{ width: pct + '%' }} /><b className="ad-mark" style={{ left: warnAt + '%' }} /></div>
            {token.value && (
              <ol className="ad-miles">
                <li><small>Made</small><b>{day(new Date(token.value))}</b></li>
                <li className="warn" style={{ left: warnAt + '%' }}><small>Warning starts · day {ALERT_DAYS}</small><b>{day(plus(token.value, ALERT_DAYS))}</b></li>
                <li className="end"><small>Stops working · day {TOKEN_DAYS}</small><b>{day(plus(token.value, TOKEN_DAYS))}</b></li>
              </ol>
            )}
          </div>

          <div className="ad-datebox">
            <label htmlFor="tdate">Token was made or renewed on</label>
            <div className="ad-filters">
              <input id="tdate" type="date" value={date} max={new Date().toLocaleDateString('en-CA')} onChange={e => setDate(e.target.value)} />
              <button className="ad-btn" onClick={save}>Save date</button>
            </div>
            <small>Change this only after you renew the token. Saving restarts the 60-day count.</small>
            {msg && <p className="ad-ok">{msg}</p>}{err && <p className="ad-err">{err}</p>}
          </div>
        </section>

        <details className="ad-card ad-acc">
          <summary><span>How to renew the token</span><span className="ad-chev" aria-hidden="true" /></summary>
          <ol className="ad-how">
            <li><span>1</span><div>Open <a href="https://developers.facebook.com/tools/explorer" target="_blank" rel="noopener">Meta Graph API Explorer</a>, choose the app, and generate a new user token with the same permissions as before.</div></li>
            <li><span>2</span><div>In the Access Token Debugger choose <b>Extend Access Token</b> to get a 60-day token.</div></li>
            <li><span>3</span><div>In Supabase, open Edge Functions → Secrets and replace <code>META_ACCESS_TOKEN</code>.</div></li>
            <li><span>4</span><div>Come back here and save today's date.</div></li>
          </ol>
          <p className="ad-muted ad-fine">A system-user token from Meta Business settings can be set to never expire, and then none of this is needed. The token itself is never entered on this page.</p>
        </details>
      </div>

    </>
  );
}
