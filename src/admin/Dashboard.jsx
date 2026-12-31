import { A } from '../lib/host.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { fmtDate, tokenStatus, useTokenDate } from '../lib/admin.js';
import { grievances, statuses } from '../data/complaint.js';
import { useFigures } from '../lib/figures.js';
import Icon from './Icons.jsx';

const rank = statuses.map(s => s[0]);
const label = s => statuses.find(x => x[0] === s)?.[1][0] || s;
const kindName = { written: 'Written complaint', voice: 'Voice complaint', letter: 'Letter' };
const about = c => c.subject || grievances.find(g => g.id === c.grievance)?.name[0] || kindName[c.kind] || 'Complaint';
const current = () => 'received';

const count = async (table, published) => {
  const { count: n, error } = await supabase.from(table).select('*', { count: 'exact', head: true }).eq('published', published);
  if (error) throw error;
  return n;
};

export default function Dashboard({ email }) {
  const [d, setD] = useState(null), [err, setErr] = useState('');
  const token = useTokenDate();
  const fig = useFigures();
  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.from('complaints')
          .select('id, ticket_id, name, ward, subject, grievance, kind, created_at, complaint_updates(status)')
          .order('created_at', { ascending: false }).limit(5000);
        if (error) throw error;
        const by = { received: 0, assigned: 0, in_progress: 0, resolved: 0 };
        data.forEach(c => { by[current(c)]++; });
        const content = {};
        for (const t of ['announcements', 'videos', 'initiatives']) content[t] = [await count(t, true), await count(t, false)];
        // On the website, announcements are the Instagram posts that have not been removed, plus the published ones added by hand
        const [posts, hidden] = await Promise.all([supabase.from('instagram_posts').select('id').limit(300), supabase.from('instagram_edits').select('post_id').eq('hidden', true)]);
        const off = new Set((hidden.data || []).map(x => x.post_id));
        content.announcements[0] += (posts.data || []).filter(x => !off.has(x.id)).length;
        setD({ by, total: data.length, recent: data.slice(0, 6), content });
      } catch (e) { setErr(e.message || 'Could not load'); }
    })();
  }, []);
  const s = tokenStatus(token.value);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = (email || '').split('@')[0];


  return (
    <>
      <header className="ad-hello">
        <div>
          <h1>{hello}{name ? `, ${name}` : ''}</h1>
          <p className="ad-muted">Here is what needs attention on the Ambattur Constituency website today.</p>
        </div>
        <Link className="ad-btn" to={A('/announcements')}><Icon n="plus" size={18} /> New announcement</Link>
      </header>
      {err && <p className="ad-err">{err}</p>}

      <section aria-labelledby="h-c">
        <div className="ad-sec"><h2 id="h-c">Complaints</h2><Link to={A('/complaints')}>View all</Link></div>
        <div className="ad-stats three">
          <div className="ad-stat static st-received">
            <span className="ad-ico"><Icon n="inbox" /></span>
            <b>{fig.registered.toLocaleString('en-IN')}</b><span className="ad-stat-t">Complaints registered</span>
          </div>
          <div className="ad-stat static st-resolved">
            <span className="ad-ico"><Icon n="check" /></span>
            <b>{fig.resolved.toLocaleString('en-IN')} <em className="ad-share">{fig.rate}%</em></b><span className="ad-stat-t">Complaints resolved</span>
          </div>
          <div className="ad-stat static st-in_progress">
            <span className="ad-ico"><Icon n="tool" /></span>
            <b>{fig.inProgress.toLocaleString('en-IN')}</b><span className="ad-stat-t">In progress</span>
          </div>
        </div>
      </section>

      <div className="ad-cols">
        <section aria-labelledby="h-r">
          <div className="ad-sec"><h2 id="h-r">Latest complaints</h2></div>
          {!d ? <div className="ad-skel" /> : d.recent.length === 0 ? <p className="ad-muted">No complaints yet.</p> : (
            <ul className="ad-list">
              {d.recent.map(c => (
                <li key={c.id}>
                  <Link to={A('/complaints?open=' + c.id)}>
                    <span className="ad-list-main"><b>{about(c)}</b><small>{c.ticket_id}{c.ward ? ` · Ward ${c.ward}` : ''}{c.name ? ` · ${c.name}` : ''}</small></span>
                    <span className="ad-list-side"><span className={'ad-pill st-' + current(c)}>{label(current(c))}</span><small>{fmtDate(c.created_at)}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="ad-stack">
          <section aria-labelledby="h-t">
            <div className="ad-sec"><h2 id="h-t">Instagram token</h2><Link to={A('/announcements')}>Manage</Link></div>
            <Link to={A('/announcements')} className={'ad-token-card ' + s.level}>
              <span className="ad-ico"><Icon n="clock" /></span>
              <div>
                <b>{s.days === null ? 'Not recorded yet' : s.left <= 0 ? 'Expired' : `${s.left} days left`}</b>
                <small>{s.days === null ? 'Save the date to get a warning before it expires.' : `Made ${s.days} day${s.days === 1 ? '' : 's'} ago. You are warned from day 50.`}</small>
              </div>
            </Link>
          </section>

          <section aria-labelledby="h-w">
            <div className="ad-sec"><h2 id="h-w">Website content</h2></div>
            {!d ? <div className="ad-skel" /> : (
              <ul className="ad-content">
                {[['announcements', 'Announcements', 'megaphone'], ['videos', 'Videos', 'video'], ['initiatives', 'Initiatives', 'target']].map(([k, t, icon]) => (
                  <li key={k}><Link to={A('/' + k)}>
                    <span className="ad-ico sm"><Icon n={icon} size={18} /></span>
                    <span><b>{t}</b><small>{d.content[k][0]} live{d.content[k][1] ? `, ${d.content[k][1]} draft${d.content[k][1] === 1 ? '' : 's'}` : ''}</small></span>
                  </Link></li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
