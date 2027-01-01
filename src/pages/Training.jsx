import Photo from '../components/Photo.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import { form as f, interests, paths, programme as p, statuses } from '../data/training.js';
import { cleanName, cleanPhone } from '../lib/fields.js';
import { check, isMinor, MAX_INTERESTS, NOT_SURE, register, resumeProblem, takesResume } from '../lib/training.js';

const icons = {
  place: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  weeks: 'M4 6h16v14H4zM4 10.5h16M8 3v4M16 3v4M8 14.5h2M14 14.5h2',
  sunday: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
  demo: 'M3 4h18v12H3zM9 20h6M12 16v4M10.5 7.5v5l4-2.5z',
  product: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  career: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  clip: 'M20 11.5 11.5 20a5.3 5.3 0 0 1-7.5-7.5l9-9a3.5 3.5 0 0 1 5 5l-9 9a1.8 1.8 0 0 1-2.5-2.5l8-8',
  check: 'M5 12.5l4.5 4.5L19 7.5'
};
const Icon = ({ name }) => <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name]} /></svg>;

const EMPTY = { name: '', mobile: '', email: '', age: '', guardianName: '', guardianMobile: '', guardianConsent: false, area: '', status: '', resume: null, education: '', interests: [], consent: false, website: '' };

function About() {
  const { i } = useApp();
  const go = () => { const h = document.getElementById('register'); h.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); };
  return (
    <>
      <div className="course">
        <Photo src={p.photo} alt="" />
        <div>
          <span className="course-tag">{p.project[i]}</span>
          <p className="course-lead">{p.intro[i]}</p>
          <p className="course-by">{p.by[i]}</p>
          <button type="button" className="find" onClick={go}>{p.register[i]}</button>
        </div>
      </div>
      <ul className="course-facts">{p.facts.map(([icon, text]) => <li key={icon}><Icon name={icon} />{text[i]}</li>)}</ul>
      <h2>{p.learnTitle[i]}</h2>
      <ul className="course-learn">{p.learn.map(([icon, title, text]) => <li key={icon}><span><Icon name={icon} /></span><h3>{title[i]}</h3><p>{text[i]}</p></li>)}</ul>
      <div className="course-steps">
        <h3>{p.stepsTitle[i]}</h3>
        <ol>{p.steps.map((s, n) => <li key={n}><b aria-hidden="true">{n + 1}</b>{s[i]}</li>)}</ol>
      </div>
      <div className="course-paths">
        <h3>{p.pathsTitle[i]}</h3>
        <ul>{paths.map(x => <li key={x.value}><Icon name="check" />{x.name[i]}</li>)}</ul>
      </div>
    </>
  );
}

function Form({ onDone }) {
  const { i } = useApp();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({}); // field: name of its message
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const sending = useRef(false), picker = useRef();

  const set = (k, value, problem) => {
    const next = { ...v, [k]: value };
    if (k === 'status' && !takesResume(next)) next.resume = null;
    setV(next);
    const left = { ...errors };
    delete left[k];
    if (k === 'status') delete left.resume;
    if (k === 'age' && !isMinor(next)) for (const g of ['guardianName', 'guardianMobile', 'guardianConsent']) delete left[g];
    if (problem) left[k] = problem;
    setErrors(left);
    if (!Object.keys(left).length) setNotice('');
  };
  // When someone leaves a box, what they typed there is checked at once. An empty box waits until Submit
  const leave = k => () => { const wrong = check(v)[k]; if (v[k].trim() && wrong) setErrors(o => ({ ...o, [k]: wrong })); };
  const clean = { name: cleanName, guardianName: cleanName, mobile: cleanPhone, guardianMobile: cleanPhone, age: x => x.replace(/\D/g, '').slice(0, 2), email: x => x.replace(/\s/g, '') };
  const typed = k => e => { const x = e.target.value, y = clean[k] ? clean[k](x) : x; set(k, y, clean[k] === cleanName && y !== x ? k : undefined); };
  // Up to MAX_INTERESTS, or "Not sure yet" on its own
  const choose = value => {
    const had = v.interests;
    if (had.includes(value)) return set('interests', had.filter(y => y !== value));
    if (value === NOT_SURE) return set('interests', [value]);
    const now = [...had.filter(y => y !== NOT_SURE), value];
    if (now.length <= MAX_INTERESTS) set('interests', interests.map(y => y.value).filter(y => now.includes(y)));
  };
  const full = v.interests.length >= MAX_INTERESTS;
  // Shows the messages and moves to the first field that needs attention
  const show = (found, message) => {
    setErrors(found);
    setNotice(message);
    const first = Object.keys(found)[0];
    if (first) setTimeout(() => document.getElementById('r-' + first)?.focus(), 0);
  };
  async function send(e) {
    e.preventDefault();
    if (sending.current) return;
    const found = check(v);
    if (Object.keys(found).length) return show(found, 'fix');
    sending.current = true;
    setBusy(true);
    setNotice('');
    let reply;
    try { reply = await register(v); } catch { reply = null; }
    sending.current = false;
    setBusy(false);
    if (reply?.ok === true) return onDone();
    if (reply?.code === 'DUPLICATE') return show({ mobile: 'duplicate' }, 'duplicate');
    if (reply?.code === 'BUSY') return setNotice('busy');
    // Only fields that are on the page now, in its order
    const listed = reply?.code === 'INVALID' && Array.isArray(reply.fields) ? Object.keys(EMPTY).filter(k => reply.fields.includes(k) && f.errors[k] && document.getElementById('r-' + k)) : [];
    if (listed.length) return show(Object.fromEntries(listed.map(k => [k, k])), 'fix');
    setNotice('failed');
  }
  function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const problem = resumeProblem(file);
    if (problem) { setV({ ...v, resume: null }); return setErrors({ ...errors, resume: problem }); }
    set('resume', file);
  }

  const mark = need => <small className={need ? 'must' : undefined}>{(need ? f.required : f.optional)[i]}</small>;
  const described = k => [f.hints[k] && `r-${k}-hint`, errors[k] && `r-${k}-error`].filter(Boolean).join(' ') || undefined;
  const hint = k => f.hints[k] && <p className="hint" id={`r-${k}-hint`}>{f.hints[k][i]}</p>;
  const error = k => errors[k] && <p className="field-error" id={`r-${k}-error`}>{f.errors[errors[k]][i]}</p>;
  const state = k => ({ 'aria-invalid': !!errors[k], 'aria-describedby': described(k) });
  // These three make elements directly (not components), so a field keeps its focus while someone types
  const text = (k, need, more, wide) => (
    <div className={'field' + (wide ? ' wide' : '') + (errors[k] ? ' bad' : '')}>
      <label htmlFor={'r-' + k}>{f.labels[k][i]} {mark(need)}</label>
      {hint(k)}
      <input id={'r-' + k} type="text" value={v[k]} onChange={typed(k)} onBlur={leave(k)} aria-required={need} {...state(k)} {...more} />
      {error(k)}
    </div>
  );
  const tick = k => (
    <div className={'field wide' + (errors[k] ? ' bad' : '')}>
      <label className="pick"><input id={'r-' + k} type="checkbox" checked={v[k]} onChange={e => set(k, e.target.checked)} aria-required {...state(k)} /><span>{f.labels[k][i]} {mark(true)}</span></label>
      {error(k)}
    </div>
  );
  const choices = (k, type, list) => (
    <fieldset className={'field wide picks' + (errors[k] ? ' bad' : '')} aria-describedby={described(k)}>
      <legend>{f.labels[k][i]} {mark(true)}</legend>
      {hint(k)}
      <div>{list.map((x, n) => {
        const on = type === 'radio' ? v[k] === x.value : v[k].includes(x.value);
        return <label key={x.value} className="pick"><input id={n ? undefined : 'r-' + k} type={type} name={'r-' + k} value={x.value} checked={on} disabled={type === 'checkbox' && full && !on && x.value !== NOT_SURE} aria-invalid={!!errors[k]}
          onChange={() => type === 'radio' ? set(k, x.value) : choose(x.value)} /><span>{x.name[i]}</span></label>;
      })}</div>
      {error(k)}
    </fieldset>
  );

  return (
    <form onSubmit={send} noValidate>
      <h2 id="register" tabIndex="-1">{f.title[i]}</h2>
      <p className="hint">{f.lead[i]}</p>
      <fieldset>
        <legend>{f.you[i]}</legend>
        {text('name', true, { autoComplete: 'name', maxLength: 100 }, true)}
        {text('mobile', true, { type: 'tel', autoComplete: 'tel' }, true)}
        {text('email', false, { type: 'email', autoComplete: 'email' }, true)}
        {text('age', true, { inputMode: 'numeric', autoComplete: 'off' })}
      </fieldset>
      {isMinor(v) && <fieldset>
        <legend>{f.guardian[i]}</legend>
        <p className="hint wide">{f.guardianLead[i]}</p>
        {text('guardianName', true, { autoComplete: 'off' }, true)}
        {text('guardianMobile', true, { type: 'tel', autoComplete: 'off' }, true)}
        {tick('guardianConsent')}
      </fieldset>}
      <fieldset>
        <legend>{f.about[i]}</legend>
        {text('area', true, { autoComplete: 'address-level3' }, true)}
        {choices('status', 'radio', statuses)}
        {takesResume(v) && <div className={'field wide' + (errors.resume ? ' bad' : '')}>
          <span className="label" id="r-resume-label">{f.labels.resume[i]} {mark(false)}</span>
          {hint('resume')}
          {v.resume && <ul className="files"><li><span id="r-resume-name">{v.resume.name}</span><small>{(v.resume.size / 1048576).toFixed(1)} MB</small><button type="button" className="remove" onClick={() => { set('resume', null); document.getElementById('r-resume').focus(); }}>{f.removeFile[i]}</button></li></ul>}
          <button type="button" id="r-resume" className="tool drop" aria-labelledby="r-resume-label r-resume" aria-describedby={described('resume')} onClick={() => picker.current.click()}><Icon name="clip" />{(v.resume ? f.changeFile : f.chooseFile)[i]}</button>
          <input ref={picker} type="file" hidden accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={pick} />
          <div role="status">{error('resume')}</div>
        </div>}
        {text('education', false, { autoComplete: 'off' }, true)}
        {choices('interests', 'checkbox', interests)}
      </fieldset>
      {/* A trap for robots: people never see it */}
      <div className="trap" aria-hidden="true"><label htmlFor="r-website">Website</label><input id="r-website" name="website" type="text" tabIndex="-1" autoComplete="off" value={v.website} onChange={e => setV({ ...v, website: e.target.value })} /></div>
      <div className="agree">{tick('consent')}</div>
      <p className="preview">{f.note[i]}</p>
      <div role="alert">{notice && <p className="field-error">{f.notices[notice][i]}</p>}</div>
      <button type="submit" className="load-more send" disabled={busy}>{(busy ? f.sending : f.submit)[i]}</button>
    </form>
  );
}

function Done() {
  const { i } = useApp();
  const head = useRef();
  useEffect(() => { head.current.focus({ preventScroll: true }); head.current.scrollIntoView({ block: 'center' }); }, []);
  return (
    <div className="receipt">
      <span className="tick"><Icon name="check" /></span>
      <h2 ref={head} id="register" tabIndex="-1">{f.done[i]}</h2>
      <p>{f.doneNote[i]}</p>
      <div className="receipt-actions"><Link className="load-more" to="/">{f.home[i]}</Link></div>
    </div>
  );
}

export default function Training() {
  const { i } = useApp();
  const [done, setDone] = useState(false);
  return (
    <>
      <PageHead title={p.title[i]} />
      <div className="library complaint training"><div className="wrap">
        <About />
        <section>{done ? <Done /> : <Form onDone={() => setDone(true)} />}</section>
      </div></div>
    </>
  );
}
