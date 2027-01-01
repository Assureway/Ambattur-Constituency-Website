import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { PageHead } from '../components/Common.jsx';
import { grievances, statuses, wards } from '../data/complaint.js';
import { submitComplaint, trackComplaint } from '../lib/complaints.js';
import { findDetails, openPage, readPage } from '../lib/letter.js';
import { canTranscribe, useRecorder } from '../lib/recorder.js';
import { cleanName, cleanPhone, cleanTicket, nameOk, phoneOk, ticketOk } from '../lib/fields.js';
import { forgetTicket, keepTicket, myTickets } from '../lib/tickets.js';

const OTHER = '__other__';
const MAX_FILES = 5, MAX_MB = 25, MAX_PAGES = 3;

const icons = {
  file: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',
  letter: 'M3 6h18v13H3zM3 7l9 7 9-7',
  camera: 'M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4zM12 10a3.300 3.300 0 1 1 0 6.600 3.300 3.300 0 0 1 0-6.600z',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11v1a6.5 6.5 0 0 0 13 0v-1M12 18.5V22',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5',
  pin: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  clip: 'M20 11.5 11.5 20a5.3 5.3 0 0 1-7.5-7.500l9-9a3.5 3.5 0 0 1 5 5l-9 9a1.8 1.8 0 0 1-2.5-2.500l8-8',
  stop: 'M7 7h10v10H7z',
  check: 'M5 12.500l4.5 4.500L19 7.5'
};
const Icon = ({ name }) => <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name]} /></svg>;

function Field({ id, label, need, error, wide, children }) {
  return (
    <div className={'field' + (wide ? ' wide' : '') + (error ? ' bad' : '')}>
      <label htmlFor={id}>{label}{need && <span className="need" aria-hidden="true"> *</span>}</label>
      {children}
      {error && <p className="field-error" id={id + '-error'}>{error}</p>}
    </div>
  );
}

// Name, phone, address, ward and street: the same in every form, but not required in all of them
function useFields(prefix, start) {
  const [v, setV] = useState(start);
  const [errors, setErrors] = useState({});
  const set = (k, value) => { setV(o => ({ ...o, [k]: value })); setErrors(({ [k]: _, ...rest }) => rest); };
  const bind = k => ({ id: prefix + k, value: v[k], onChange: e => set(k, e.target.value), 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? prefix + k + '-error' : undefined });
  const field = (k, label, need) => ({ id: prefix + k, label, need, error: errors[k] });
  // Shows the messages and moves to the first field that needs attention
  const show = found => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) setTimeout(() => document.getElementById(prefix + first)?.focus(), 0);
    return !first;
  };
  const clear = k => setErrors(({ [k]: _, ...rest }) => rest);
  const warn = (k, message) => setErrors(o => ({ ...o, [k]: message }));
  return { v, set, errors, bind, field, show, clear, warn };
}

const nameHelp = t => t('Use only letters, spaces, dots, hyphens and apostrophes', 'எழுத்துகள், இடைவெளி, புள்ளி, இணைப்புக்குறி (-), மேற்கோள் குறி (\') மட்டும் பயன்படுத்தவும்');
const phoneHelp = t => t('Enter a 10-digit mobile number that starts with 6, 7, 8 or 9', '6, 7, 8 அல்லது 9 இல் தொடங்கும் 10 இலக்கக் கைபேசி எண்ணை உள்ளிடவும்');
// What does not belong in the box is not let in; a message says why
const nameInput = (f, t) => ({ ...f.bind('name'), type: 'text', autoComplete: 'name', maxLength: 100,
  onChange: e => { const typed = e.target.value, x = cleanName(typed); f.set('name', x); if (x !== typed) f.warn('name', nameHelp(t)); } });
const phoneInput = (f, t) => ({ ...f.bind('phone'), type: 'tel', inputMode: 'tel', autoComplete: 'tel-national',
  onChange: e => f.set('phone', cleanPhone(e.target.value)),
  onBlur: () => { if (f.v.phone && !phoneOk(f.v.phone)) f.warn('phone', phoneHelp(t)); } });

function Person({ f, need }) {
  const { t } = useApp();
  return (
    <>
      <Field {...f.field('name', t('Full name', 'முழுப் பெயர்'), need)}><input {...nameInput(f, t)} required={need} placeholder={t('Your full name', 'உங்கள் முழுப் பெயர்')} /></Field>
      <Field {...f.field('phone', t('Mobile number', 'கைபேசி எண்'), need)}><input {...phoneInput(f, t)} required={need} placeholder={t('10-digit mobile number', '10 இலக்கக் கைபேசி எண்')} /></Field>
      <Field wide {...f.field('address', t('Address', 'முகவரி'), need)}><input {...f.bind('address')} type="text" autoComplete="street-address" required={need} placeholder={t('House no., street, area, landmark', 'வீட்டு எண், தெரு, பகுதி, அடையாளம்')} /></Field>
    </>
  );
}

function Place({ f, need }) {
  const { t } = useApp();
  return (
    <>
      <Field {...f.field('ward', t('Ambattur ward', 'அம்பத்தூர் வார்டு'), need)}>
        <select {...f.bind('ward')} required={!!need}>
          <option value="">{t('Select your ward', 'உங்கள் வார்டைத் தேர்ந்தெடுக்கவும்')}</option>
          {wards.map(w => <option key={w} value={w}>{t('Ward', 'வார்டு')} {w}</option>)}
        </select>
      </Field>
      <Field {...f.field('street', t('Street', 'தெரு'), need === true)}><input {...f.bind('street')} type="text" required={need === true} placeholder={t('Type your street name', 'தெருப் பெயரை உள்ளிடவும்')} /></Field>
    </>
  );
}

function Position({ f }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const { at } = f.v;
  const messages = {
    0: t('Your browser cannot share a location. Please try on another device.', 'உங்கள் உலாவியால் இருப்பிடத்தைப் பகிர இயலாது. வேறு சாதனத்தில் முயலவும்.'),
    1: t('Location access was refused. Allow it in your browser settings and try again.', 'இருப்பிட அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதித்து மீண்டும் முயலவும்.'),
    2: t('Your location could not be found. Turn on location and try again.', 'உங்கள் இருப்பிடம் கிடைக்கவில்லை. இருப்பிட வசதியை இயக்கி மீண்டும் முயலவும்.'),
    3: t('Finding your location took too long. Please try again.', 'இருப்பிடம் கண்டறிய அதிக நேரமாகிறது. மீண்டும் முயலவும்.')
  };
  function find() {
    setProblem('');
    if (!navigator.geolocation) return setProblem(0);
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      p => { setBusy(false); f.set('at', { lat: p.coords.latitude, lng: p.coords.longitude }); },
      e => { setBusy(false); setProblem(e.code); },
      { timeout: 30000, enableHighAccuracy: true, maximumAge: 0 });
  }
  const error = problem !== '' ? messages[problem] : '';
  return (
    <div className={'field wide' + (error ? ' bad' : '')}>
      <span className="label" id="c-at-label">{t('Your location', 'உங்கள் இருப்பிடம்')} <small>{t('optional', 'விருப்பம்')}</small></span>
      <p className="hint">{t('If you are at the place of the problem now, sharing your location helps us find it.', 'பிரச்சினை உள்ள இடத்தில் இப்போது இருந்தால், இருப்பிடத்தைப் பகிர்வது அதைக் கண்டறிய உதவும்.')}</p>
      <button type="button" id="c-at" className="tool" onClick={find} disabled={busy} aria-describedby="c-at-status"><Icon name="pin" />{busy ? t('Finding your location…', 'இருப்பிடம் கண்டறியப்படுகிறது…') : at ? t('Update location', 'இருப்பிடத்தைப் புதுப்பி') : t('Use my location', 'என் இருப்பிடத்தைப் பயன்படுத்து')}</button>
      <div id="c-at-status" role="status">
        {error ? <p className="field-error">{error}</p> : at && <p className="good">{t('Location added', 'இருப்பிடம் சேர்க்கப்பட்டது')} ({at.lat.toFixed(5)}, {at.lng.toFixed(5)})</p>}
      </div>
    </div>
  );
}

const MicError = () => <p className="field-error" role="alert">{useApp().t('The microphone could not be used. Allow microphone access and try again.', 'ஒலிவாங்கியைப் பயன்படுத்த முடியவில்லை. அனுமதி அளித்து மீண்டும் முயலவும்.')}</p>;

function Attachments({ files, setFiles, rec }) {
  const { t } = useApp();
  return (
    <>
      <div className="field wide">
        <span className="label">{t('Voice note', 'குரல் பதிவு')} <small>{t('optional, up to 5 minutes', 'விருப்பம், 5 நிமிடம் வரை')}</small></span>
        {(rec.state === 'idle' || rec.state === 'asking') && <button type="button" className="tool" onClick={rec.start} disabled={rec.state === 'asking'}><Icon name="mic" />{t('Start recording', 'பதிவைத் தொடங்கு')}</button>}
        {rec.state === 'recording' && <div className="recording"><i className="live" aria-hidden="true" /><b>{rec.clock}</b><span>{t('Recording…', 'பதிவாகிறது…')}</span><button type="button" className="tool" onClick={rec.stop}><Icon name="stop" />{t('Stop', 'நிறுத்து')}</button></div>}
        {rec.state === 'done' && <Playback rec={rec} />}
        {rec.failed && <MicError />}
      </div>
      <Files files={files} setFiles={setFiles} />
    </>
  );
}

function Files({ files, setFiles, label }) {
  const { t } = useApp();
  const input = useRef();
  const [refused, setRefused] = useState(false);
  function add(e) {
    const picked = [...e.target.files];
    e.target.value = '';
    const good = picked.filter(x => /^image\/(jpeg|png|webp|gif|heic|heif|avif|bmp)$|^audio\/|^video\/mp4$/.test(x.type) && x.size > 0 && x.size <= MAX_MB * 1048576);
    const all = [...files, ...good];
    setRefused(good.length < picked.length || all.length > MAX_FILES);
    setFiles(all.slice(0, MAX_FILES));
  }
  return (
    <div className="field wide">
      <span className="label">{label || t('Photos, video or audio', 'புகைப்படம், காணொளி, ஒலி')} <small>{t(`optional, up to ${MAX_FILES} files of ${MAX_MB} MB each`, `விருப்பம், ${MAX_FILES} கோப்புகள் வரை, ஒவ்வொன்றும் ${MAX_MB} MB`)}</small></span>
      <button type="button" className="tool drop" onClick={() => input.current.click()}><Icon name="clip" />{t('Add photo, video or audio', 'புகைப்படம், காணொளி அல்லது ஒலி சேர்க்க')}</button>
      <input ref={input} type="file" multiple hidden accept="image/*,video/mp4,audio/*" onChange={add} />
      {refused && <p className="field-error" role="alert">{t(`Some files were not added. Use photos, MP4 video or audio, up to ${MAX_FILES} files of ${MAX_MB} MB each.`, `சில கோப்புகள் சேர்க்கப்படவில்லை. புகைப்படம், MP4 காணொளி அல்லது ஒலி மட்டும்; ${MAX_FILES} கோப்புகள் வரை, ஒவ்வொன்றும் ${MAX_MB} MB.`)}</p>}
      {files.length > 0 && <ul className="files">{files.map((x, n) => <li key={n}><span>{x.name}</span><small>{(x.size / 1048576).toFixed(1)} MB</small><button type="button" className="remove" aria-label={t('Remove', 'நீக்கு') + ' ' + x.name} onClick={() => { setRefused(false); setFiles(files.filter((_, k) => k !== n)); }}>{t('Remove', 'நீக்கு')}</button></li>)}</ul>}
    </div>
  );
}

function Playback({ rec, onClear }) {
  const { t } = useApp();
  return (
    <div className="playback">
      <audio controls src={rec.url} aria-label={t('Your recording', 'உங்கள் குரல் பதிவு')} />
      <button type="button" className="remove" onClick={() => { rec.clear(); onClear?.(); }}>{t('Delete and record again', 'நீக்கி மீண்டும் பதிவு செய்')}</button>
    </div>
  );
}

function Submit({ busy, failed, ready = true, children }) {
  const { t } = useApp();
  return (
    <>
      {failed && <p className="field-error" role="alert">{failed === 'limit' ? t('Too many complaints were sent from this number today. Please try again tomorrow.', 'இந்த எண்ணிலிருந்து இன்று அதிகப் புகார்கள் அனுப்பப்பட்டுள்ளன. நாளை மீண்டும் முயலவும்.') : t('Your complaint could not be sent. Check your internet connection and try again. What you entered is still here.', 'புகாரை அனுப்ப முடியவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும். நீங்கள் உள்ளிட்டவை இங்கேயே உள்ளன.')}</p>}
      <button type="submit" className="load-more send" disabled={busy || !ready}>{busy ? t('Submitting…', 'அனுப்பப்படுகிறது…') : children}</button>
    </>
  );
}

// Sends the complaint and holds its ticket ID
function useSend(onSent) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const last = useRef({});
  const send = async details => {
    setBusy(true); setFailed('');
    // The same form sent again keeps its key, so it can never become two complaints
    const text = JSON.stringify(details, (_, x) => x instanceof File ? [x.name, x.size, x.lastModified] : x);
    if (last.current.text !== text) last.current = { text, key: crypto.randomUUID() };
    try { const { id } = await submitComplaint({ ...details, key: last.current.key }); keepTicket(id, details.kind); onSent(id); } catch (e) { setFailed(e?.message === 'limit' ? 'limit' : 'error'); setBusy(false); }
  };
  return { busy, failed, send };
}

function Written({ active, onSent }) {
  const { t, i } = useApp();
  const f = useFields('c-', { name: '', phone: '', address: '', ward: '', street: '', at: null, grievance: '', otherGrievance: '', category: '', otherCategory: '', subject: '', description: '' });
  const [files, setFiles] = useState([]);
  const rec = useRecorder({ active });
  const { busy, failed, send } = useSend(onSent);
  const { v } = f;
  const chosen = grievances.find(g => g.id === v.grievance);
  const other = v.grievance === 'other';

  function submit(e) {
    e.preventDefault();
    const missing = {
      name: t('Enter your full name', 'முழுப் பெயரை உள்ளிடவும்'), phone: phoneHelp(t),
      address: t('Enter your address', 'முகவரியை உள்ளிடவும்'), ward: t('Select your ward', 'வார்டைத் தேர்ந்தெடுக்கவும்'), street: t('Enter your street', 'தெருவை உள்ளிடவும்'),
      grievance: t('Select a grievance', 'குறையின் வகையைத் தேர்ந்தெடுக்கவும்'),
      otherGrievance: t('Say what the grievance is about', 'குறை எதைப் பற்றியது என்று குறிப்பிடவும்'), category: t('Select a category', 'பிரிவைத் தேர்ந்தெடுக்கவும்'), otherCategory: t('Type the category', 'பிரிவை உள்ளிடவும்'),
      subject: t('Enter a subject', 'பொருளை உள்ளிடவும்'), description: t('Describe your complaint', 'புகாரை விவரிக்கவும்')
    };
    const wrong = k => k === 'phone' ? !phoneOk(v.phone) : k === 'name' ? !nameOk(v.name) : k === 'otherGrievance' ? other && !v[k].trim() : k === 'category' ? !other && !v[k] : k === 'otherCategory' ? v.category === OTHER && !v[k].trim() : !v[k].trim();
    if (!f.show(Object.fromEntries(Object.entries(missing).filter(([k]) => wrong(k))))) return;
    if (rec.state === 'recording') return rec.stop();
    const { otherGrievance, otherCategory, ...rest } = v;
    send({ ...rest, kind: 'written', ward: Number(v.ward), otherGrievance: other ? otherGrievance.trim() : '', category: other ? otherGrievance.trim() : v.category === OTHER ? otherCategory.trim() : v.category, files, voice: rec.file });
  }
  const count = Object.keys(f.errors).length;

  return (
    <form noValidate onSubmit={submit}>
      <p className="hint">{t('Fields marked * are required. You will get a ticket ID when you submit.', '* குறியிட்டவை கட்டாயம். சமர்ப்பித்ததும் புகார் எண் வழங்கப்படும்.')}</p>
      <fieldset><legend>{t('Your details', 'உங்கள் விவரங்கள்')}</legend><Person f={f} need /></fieldset>
      <fieldset><legend>{t('Location', 'இடம்')}</legend><Place f={f} need /><Position f={f} /></fieldset>
      <fieldset>
        <legend>{t('Complaint details', 'புகார் விவரங்கள்')}</legend>
        <Field {...f.field('grievance', t('Grievance', 'குறை'), true)}>
          <select {...f.bind('grievance')} required onChange={e => { f.set('grievance', e.target.value); f.set('category', ''); f.set('otherCategory', ''); }}>
            <option value="">{t('Select grievance type', 'குறையின் வகையைத் தேர்ந்தெடுக்கவும்')}</option>
            {grievances.map(g => <option key={g.id} value={g.id}>{g.name[i]}</option>)}
          </select>
        </Field>
        {other
          ? <Field {...f.field('otherGrievance', t('What is it about?', 'எதைப் பற்றியது?'), true)}><input {...f.bind('otherGrievance')} type="text" required /></Field>
          : <Field {...f.field('category', t('Category', 'பிரிவு'), true)}>
              <select {...f.bind('category')} required disabled={!chosen}>
                <option value="">{t('Select category', 'பிரிவைத் தேர்ந்தெடுக்கவும்')}</option>
                {chosen?.items.map(c => <option key={c[0]} value={c[0]}>{c[i]}</option>)}
                <option value={OTHER}>{t('Other', 'மற்றவை')}</option>
              </select>
            </Field>}
        {v.category === OTHER && <Field wide {...f.field('otherCategory', t('Type the category', 'பிரிவை உள்ளிடவும்'), true)}><input {...f.bind('otherCategory')} type="text" required /></Field>}
        <Field wide {...f.field('subject', t('Subject', 'பொருள்'), true)}><input {...f.bind('subject')} type="text" maxLength="150" required placeholder={t('Brief subject of your complaint', 'புகாரின் சுருக்கம்')} /></Field>
        <Field wide {...f.field('description', t('Description', 'விவரம்'), true)}><textarea {...f.bind('description')} rows="5" maxLength="3000" required placeholder={t('Describe your complaint in detail', 'உங்கள் புகாரை விரிவாக எழுதவும்')} /></Field>
      </fieldset>
      <fieldset><legend>{t('Attachments', 'இணைப்புகள்')}</legend><Attachments files={files} setFiles={setFiles} rec={rec} /></fieldset>
      {count > 0 && <p className="field-error" role="alert">{t(`Please check the ${count} marked field(s) above.`, `மேலே குறியிட்ட ${count} விவரங்களைச் சரிபார்க்கவும்.`)}</p>}
      <Submit busy={busy} failed={failed}>{t('Submit complaint', 'புகாரைச் சமர்ப்பி')}</Submit>
    </form>
  );
}

function Voice({ active, onSent }) {
  const { t, lang } = useApp();
  const f = useFields('v-', { name: '', phone: '', address: '', ward: '', street: '', text: '' });
  const [spoken, setSpoken] = useState(lang);
  const rec = useRecorder({ active, lang: spoken + '-IN', onText: x => f.set('text', x) });
  const { busy, failed, send } = useSend(onSent);
  const { v } = f;
  const on = rec.state === 'recording';

  function submit(e) {
    e.preventDefault();
    const found = {};
    if (v.name.trim() && !nameOk(v.name)) found.name = nameHelp(t);
    if (v.phone && !phoneOk(v.phone)) found.phone = phoneHelp(t);
    if (!f.show(found)) return;
    const { text, ...rest } = v;
    send({ ...rest, kind: 'voice', ward: v.ward ? Number(v.ward) : null, transcript: text.trim(), language: spoken, voice: rec.file });
  }

  return (
    <form noValidate onSubmit={submit}>
      <div className="speak">
        <p>{t('Speak your complaint in Tamil or English. Tap the microphone to start.', 'உங்கள் புகாரைத் தமிழிலோ ஆங்கிலத்திலோ பேசுங்கள். தொடங்க ஒலிவாங்கியைத் தட்டவும்.')}</p>
        <div className="speak-lang" role="group" aria-label={t('Language you will speak', 'பேசும் மொழி')}>
          {[['ta', 'தமிழ்'], ['en', 'English']].map(([k, name]) => <button key={k} type="button" lang={k} aria-pressed={spoken === k} disabled={on || rec.state === 'asking'} onClick={() => setSpoken(k)}>{name}</button>)}
        </div>
        {rec.state !== 'done' && <>
          <button type="button" className={'mic' + (on ? ' on' : '')} disabled={rec.state === 'asking'} onClick={on ? rec.stop : rec.start} aria-label={on ? t('Stop recording', 'பதிவை நிறுத்து') : t('Start recording', 'பதிவைத் தொடங்கு')}><Icon name={on ? 'stop' : 'mic'} /></button>
          {on ? <p><b className="clock">{rec.clock}</b> {t('Tap to stop', 'நிறுத்தத் தட்டவும்')}</p> : <p>{t('Tap to speak, up to 5 minutes', 'பேசத் தட்டவும், 5 நிமிடம் வரை')}</p>}
        </>}
        {rec.state === 'done' && <Playback rec={rec} onClear={() => f.set('text', '')} />}
        {rec.failed && <MicError />}
      </div>
      {(on && canTranscribe || rec.state === 'done') && <Field id="v-text" label={t('Your complaint in words', 'உங்கள் புகார் எழுத்தில்')}>
        <textarea {...f.bind('text')} rows="4" readOnly={on} placeholder={on ? t('Your words will appear here…', 'உங்கள் சொற்கள் இங்கே தோன்றும்…') : t('You can type what you said here, if you like', 'விரும்பினால், நீங்கள் பேசியதை இங்கே எழுதலாம்')} />
        {rec.state === 'done' && v.text && <p className="hint">{t('Written automatically. Please correct any mistakes.', 'தானாக எழுதப்பட்டது. பிழைகள் இருந்தால் திருத்தவும்.')}</p>}
      </Field>}
      {canTranscribe && <p className="hint">{t('To write out your words, your browser may send the sound to its own speech service.', 'உங்கள் பேச்சை எழுத்தாக்க, உலாவி ஒலியைத் தன் பேச்சுச் சேவைக்கு அனுப்பலாம்.')}</p>}
      <fieldset><legend>{t('Your details', 'உங்கள் விவரங்கள்')} <small>{t('optional, helps us follow up', 'விருப்பம், தொடர்ந்து உதவ எங்களுக்குப் பயன்படும்')}</small></legend><Person f={f} /><Place f={f} /></fieldset>
      {!rec.file && <p className="hint">{t('Record your complaint first, then submit.', 'முதலில் புகாரைப் பதிவு செய்து, பிறகு சமர்ப்பிக்கவும்.')}</p>}
      <Submit busy={busy} failed={failed} ready={!!rec.file}>{t('Submit voice complaint', 'குரல் புகாரைச் சமர்ப்பி')}</Submit>
    </form>
  );
}

// One to three photos of a letter. The text is read on the person's own device while they fill in the form;
// whatever can be found is filled in for them, and the letter can always be sent without it
function Letter({ onSent }) {
  const { t, i } = useApp();
  const f = useFields('l-', { name: '', phone: '', address: '', ward: '', street: '', grievance: '', subject: '', description: '', text: '' });
  const [pages, setPages] = useState([]); // { id, file, url, problem, img, text }; text is undefined while the page is being read
  const [files, setFiles] = useState([]);
  const [filled, setFilled] = useState([]);
  const [opening, setOpening] = useState(false);
  const [refused, setRefused] = useState(false);
  const { busy, failed, send } = useSend(onSent);
  const camera = useRef(), chooser = useRef(), place = useRef(null), gone = useRef(false), touched = useRef(new Set()), now = useRef(pages);
  now.current = pages;
  const { v } = f;
  useEffect(() => { gone.current = false; return () => { gone.current = true; now.current.forEach(p => URL.revokeObjectURL(p.url)); }; }, []);

  // What the person typed is never replaced
  const own = { ...f, bind: k => { const b = f.bind(k); return { ...b, onChange: e => { touched.current.add(k); setFilled(x => x.filter(y => y !== k)); b.onChange(e); } }; } };
  own.set = (k, value) => { touched.current.add(k); setFilled(x => x.filter(y => y !== k)); f.set(k, value); };

  const reading = pages.some(p => p.text === undefined);
  const read = pages.some(p => p.text);
  useEffect(() => {
    if (reading) return;
    const text = pages.map((p, n) => p.text || (read ? t(`[Page ${n + 1}: please read the photo]`, `[பக்கம் ${n + 1}: புகைப்படத்தைப் படிக்கவும்]`) : '')).filter(Boolean).join('\n\n');
    const found = { ...findDetails(pages.map(p => p.text).filter(Boolean).join('\n')), text };
    const free = Object.entries(found).filter(([k]) => !touched.current.has(k));
    free.forEach(([k, x]) => f.set(k, k === 'name' ? cleanName(x).trim().slice(0, 100) : x));
    setFilled(free.filter(([k, x]) => x && k !== 'text').map(([k]) => k));
  }, [pages, reading]);

  async function add(e) {
    const picked = [...e.target.files], replace = place.current;
    e.target.value = ''; place.current = null;
    const good = picked.filter(x => /^image\/(jpeg|png|webp|gif|heic|heif|avif|bmp)$/.test(x.type) && x.size > 0 && x.size <= MAX_MB * 1048576);
    const room = replace ? 1 : MAX_PAGES - pages.length;
    setRefused(good.length < picked.length || good.length > room);
    if (!good.length) return;
    setOpening(true);
    const opened = [];
    for (const x of good.slice(0, room)) opened.push({ ...await openPage(x), id: crypto.randomUUID() });
    if (gone.current) return opened.forEach(p => URL.revokeObjectURL(p.url));
    setOpening(false);
    f.clear('pages');
    if (replace) { const old = pages.find(p => p.id === replace); if (old) URL.revokeObjectURL(old.url); }
    setPages(o => replace && o.some(p => p.id === replace) ? o.map(p => p.id === replace ? opened[0] : p) : [...o, ...opened].slice(0, MAX_PAGES));
    opened.forEach(p => readPage(p.img).then(text => gone.current || setPages(o => o.map(x => x.id === p.id ? { ...x, text } : x))));
  }
  const pick = (input, id = null) => { place.current = id; input.current.click(); };
  const remove = p => { URL.revokeObjectURL(p.url); setRefused(false); setPages(o => o.filter(x => x.id !== p.id)); };

  function submit(e) {
    e.preventDefault();
    const found = {};
    if (!pages.length) found.pages = t('Add a photo of your letter', 'உங்கள் கடிதத்தின் புகைப்படத்தைச் சேர்க்கவும்');
    if (!nameOk(v.name)) found.name = t('Enter your full name', 'முழுப் பெயரை உள்ளிடவும்');
    if (!phoneOk(v.phone)) found.phone = phoneHelp(t);
    if (!v.ward) found.ward = t('Select your ward', 'வார்டைத் தேர்ந்தெடுக்கவும்');
    if (!f.show(found)) return;
    const { text, ...rest } = v;
    send({ ...rest, kind: 'letter', ward: Number(v.ward), letterText: text.trim(), letter: pages.map((p, n) => new File([p.file], `letter-page-${n + 1}.${(p.file.name.match(/\.(\w+)$/) || [, 'jpg'])[1]}`, { type: p.file.type, lastModified: p.file.lastModified })), files });
  }
  const problems = { blur: t('This photo looks blurred. Hold the phone still and take it again.', 'இந்தப் புகைப்படம் தெளிவாக இல்லை. கைபேசியை அசைக்காமல் மீண்டும் எடுக்கவும்.'), dark: t('This photo is too dark. Take it again in better light.', 'இந்தப் புகைப்படம் இருட்டாக உள்ளது. நல்ல வெளிச்சத்தில் மீண்டும் எடுக்கவும்.') };
  const count = Object.keys(f.errors).length;

  return (
    <form noValidate onSubmit={submit}>
      <p className="hint">{t('Take a photo of your letter, in Tamil or English. Your details marked * are needed so that our team can contact you.', 'தமிழிலோ ஆங்கிலத்திலோ எழுதிய கடிதத்தைப் புகைப்படம் எடுக்கவும். எங்கள் குழு உங்களைத் தொடர்புகொள்ள * குறியிட்ட விவரங்கள் தேவை.')}</p>
      <fieldset>
        <legend>{t('Your letter', 'உங்கள் கடிதம்')} <small>{t(`up to ${MAX_PAGES} pages`, `${MAX_PAGES} பக்கங்கள் வரை`)}</small></legend>
        <div className={'field wide' + (f.errors.pages ? ' bad' : '')}>
          {pages.length > 0 && <ul className="pages">{pages.map((p, n) => (
            <li key={p.id}>
              <a href={p.url} target="_blank" rel="noreferrer" aria-label={t(`Open page ${n + 1}`, `பக்கம் ${n + 1} ஐத் திற`)}><img src={p.url} alt="" /></a>
              <div>
                <b>{t('Page', 'பக்கம்')} {n + 1}</b>
                {p.problem ? <p className="field-error" role="alert">{problems[p.problem]}</p> : p.img && <p className="good">{t('Clear photo', 'தெளிவான புகைப்படம்')}</p>}
                <span><button type="button" className="remove" onClick={() => pick(matchMedia('(pointer:coarse)').matches ? camera : chooser, p.id)}>{t('Take again', 'மீண்டும் எடு')}</button><button type="button" className="remove" onClick={() => remove(p)}>{t('Remove', 'நீக்கு')}</button></span>
              </div>
            </li>
          ))}</ul>}
          {pages.length < MAX_PAGES && <div className="page-tools">
            <button type="button" id="l-pages" className="tool drop take" disabled={opening} onClick={() => pick(camera)}><Icon name="camera" />{pages.length ? t('Take the next page', 'அடுத்த பக்கத்தை எடு') : t('Take a photo', 'புகைப்படம் எடு')}</button>
            <button type="button" className="tool drop" disabled={opening} onClick={() => pick(chooser)}><Icon name="clip" />{pages.length ? t('Add another page', 'மற்றொரு பக்கம் சேர்') : t('Choose a photo', 'புகைப்படத்தைத் தேர்ந்தெடு')}</button>
          </div>}
          <input ref={camera} type="file" hidden accept="image/*" capture="environment" onChange={add} />
          <input ref={chooser} type="file" hidden multiple accept="image/*" onChange={add} />
          {f.errors.pages && <p className="field-error">{f.errors.pages}</p>}
          {refused && <p className="field-error" role="alert">{t(`Some photos were not added. Add up to ${MAX_PAGES} photos of ${MAX_MB} MB each.`, `சில புகைப்படங்கள் சேர்க்கப்படவில்லை. ${MAX_PAGES} புகைப்படங்கள் வரை, ஒவ்வொன்றும் ${MAX_MB} MB.`)}</p>}
          <div role="status">
            {opening ? <p className="hint">{t('Checking the photo…', 'புகைப்படம் சரிபார்க்கப்படுகிறது…')}</p>
              : reading ? <p className="reading"><i className="live" aria-hidden="true" />{t('Reading your letter… You can fill in your details now, there is no need to wait.', 'கடிதம் படிக்கப்படுகிறது… காத்திருக்க வேண்டாம், உங்கள் விவரங்களை இப்போதே நிரப்பலாம்.')}</p>
              : pages.length > 0 && <p className="hint">{read ? t('Your letter was read. Please check the details below and correct any mistakes.', 'உங்கள் கடிதம் படிக்கப்பட்டது. கீழே உள்ள விவரங்களைச் சரிபார்த்து, பிழைகளைத் திருத்தவும்.') : t('Your letter is added. Our team will read it from the photo.', 'உங்கள் கடிதம் சேர்க்கப்பட்டது. எங்கள் குழு அதைப் புகைப்படத்திலிருந்து படிக்கும்.')}</p>}
          </div>
        </div>
        {!reading && read && <Field wide {...own.field('text', t('Text of your letter', 'கடிதத்தின் எழுத்து வடிவம்'))}><textarea {...own.bind('text')} rows="7" maxLength="12000" /><p className="hint">{t('Written automatically. Please correct any mistakes.', 'தானாக எழுதப்பட்டது. பிழைகள் இருந்தால் திருத்தவும்.')}</p></Field>}
      </fieldset>
      <fieldset>
        <legend>{t('Your details', 'உங்கள் விவரங்கள்')}</legend>
        {filled.length > 0 && <p className="preview wide">{t('Some details were filled in from your letter. Please check them.', 'சில விவரங்கள் உங்கள் கடிதத்திலிருந்து நிரப்பப்பட்டன. சரிபார்க்கவும்.')}</p>}
        <Field {...own.field('name', t('Full name', 'முழுப் பெயர்'), true)}><input {...nameInput(own, t)} required placeholder={t('Your full name', 'உங்கள் முழுப் பெயர்')} /></Field>
        <Field {...own.field('phone', t('Mobile number', 'கைபேசி எண்'), true)}><input {...phoneInput(own, t)} required placeholder={t('10-digit mobile number', '10 இலக்கக் கைபேசி எண்')} /></Field>
        <Place f={own} need="ward" />
        <Field wide {...own.field('address', t('Address', 'முகவரி'))}><input {...own.bind('address')} type="text" autoComplete="street-address" maxLength="500" placeholder={t('House no., street, area, landmark', 'வீட்டு எண், தெரு, பகுதி, அடையாளம்')} /></Field>
      </fieldset>
      <fieldset>
        <legend>{t('About the problem', 'பிரச்சினை பற்றி')} <small>{t('optional, helps us act faster', 'விருப்பம், விரைந்து செயல்பட உதவும்')}</small></legend>
        <Field {...own.field('grievance', t('Grievance', 'குறை'))}>
          <select {...own.bind('grievance')}>
            <option value="">{t('Select grievance type', 'குறையின் வகையைத் தேர்ந்தெடுக்கவும்')}</option>
            {grievances.map(g => <option key={g.id} value={g.id}>{g.name[i]}</option>)}
          </select>
        </Field>
        <Field {...own.field('subject', t('Subject', 'பொருள்'))}><input {...own.bind('subject')} type="text" maxLength="150" placeholder={t('Brief subject of your complaint', 'புகாரின் சுருக்கம்')} /></Field>
        <Field wide {...own.field('description', t('The problem in one or two lines', 'பிரச்சினை ஓரிரு வரிகளில்'))}><textarea {...own.bind('description')} rows="2" maxLength="500" placeholder={t('For example: The street light near our house has not worked for two weeks', 'எ.கா.: எங்கள் வீட்டருகே தெருவிளக்கு இரண்டு வாரமாக எரியவில்லை')} /></Field>
        <Files files={files} setFiles={setFiles} label={t('Photos of the problem', 'பிரச்சினையின் புகைப்படங்கள்')} />
      </fieldset>
      {count > 0 && <p className="field-error" role="alert">{t(`Please check the ${count} marked field(s) above.`, `மேலே குறியிட்ட ${count} விவரங்களைச் சரிபார்க்கவும்.`)}</p>}
      <Submit busy={busy} failed={failed} ready={!opening}>{t('Submit letter', 'கடிதத்தைச் சமர்ப்பி')}</Submit>
    </form>
  );
}

function Receipt({ id, kind, onAgain }) {
  const { t, toast } = useApp();
  const head = useRef();
  useEffect(() => { head.current.focus({ preventScroll: true }); head.current.scrollIntoView({ block: 'center' }); }, []);
  const copy = () => navigator.clipboard.writeText(id).then(() => toast(t('Ticket ID copied', 'புகார் எண் நகலெடுக்கப்பட்டது')), () => toast(t('Could not copy. Please write it down.', 'நகலெடுக்க முடியவில்லை. குறித்துக்கொள்ளவும்.')));
  return (
    <div className="receipt">
      <span className="tick"><Icon name="check" /></span>
      <h2 ref={head} tabIndex="-1">{t('Complaint submitted', 'புகார் சமர்ப்பிக்கப்பட்டது')}</h2>
      <p>{kind === 'letter' ? t('Your letter has been received. Save your ticket ID: you need it to track the complaint.', 'உங்கள் கடிதம் பெறப்பட்டது. புகார் எண்ணைச் சேமித்துக்கொள்ளவும்; புகாரைக் கண்காணிக்க அது தேவை.') : kind === 'voice' ? t('Your recording has been received. Save your ticket ID: you need it to track the complaint.', 'உங்கள் குரல் பதிவு பெறப்பட்டது. புகார் எண்ணைச் சேமித்துக்கொள்ளவும்; புகாரைக் கண்காணிக்க அது தேவை.') : t('Your complaint has been received. Save your ticket ID: you need it to track the complaint.', 'உங்கள் புகார் பெறப்பட்டது. புகார் எண்ணைச் சேமித்துக்கொள்ளவும்; புகாரைக் கண்காணிக்க அது தேவை.')}</p>
      <div className="ticket"><span>{t('Your ticket ID', 'உங்கள் புகார் எண்')}</span><b>{id}</b><button type="button" className="remove" onClick={copy}>{t('Copy ticket ID', 'புகார் எண்ணை நகலெடு')}</button></div>
      <div className="receipt-actions">
        <Link className="load-more" to={'/complaint?tab=track&id=' + id}>{t('Track this complaint', 'இந்தப் புகாரைக் கண்காணி')}</Link>
        <button type="button" className="tool" onClick={onAgain}>{t('Submit another', 'மற்றொரு புகார் அளி')}</button>
      </div>
    </div>
  );
}

// The complaints sent from this browser (see lib/tickets.js)
function MyComplaints({ now }) {
  const { t, fmtDate } = useApp();
  const [list, setList] = useState(myTickets);
  const kinds = { written: t('Complaint', 'புகார்'), voice: t('Voice complaint', 'குரல் புகார்'), letter: t('Letter', 'கடிதம்') };
  return (
    <div className="mine">
      <h2>{t('My complaints', 'என் புகார்கள்')}</h2>
      <p className="hint">{list.length
        ? t('Sent from this device. Choose one to see its details. If others use this device, remove the ones you do not want them to see.', 'இந்தச் சாதனத்திலிருந்து அனுப்பியவை. விவரங்களைக் காண ஒன்றைத் தேர்ந்தெடுக்கவும். இந்தச் சாதனத்தைப் பிறரும் பயன்படுத்தினால், அவர்கள் பார்க்கக் கூடாதவற்றை நீக்கவும்.')
        : t('Complaints you send from this device will be listed here.', 'இந்தச் சாதனத்திலிருந்து நீங்கள் அனுப்பும் புகார்கள் இங்கே பட்டியலிடப்படும்.')}</p>
      {list.length > 0 && <ul>{list.map(x => (
        <li key={x.id}>
          <Link to={'/complaint?tab=track&id=' + x.id} aria-current={x.id === now ? 'true' : undefined}><b>{x.id}</b><small>{kinds[x.kind]}{x.at ? ' · ' + fmtDate(new Date(x.at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })) : ''}</small></Link>
          <button type="button" className="remove" aria-label={t('Remove from this list: ', 'பட்டியலிலிருந்து நீக்கு: ') + x.id} onClick={() => setList(forgetTicket(x.id))}>{t('Remove', 'நீக்கு')}</button>
        </li>
      ))}</ul>}
      <p><Link className="plain-link" to="/faq#lost-ticket">{t('Lost your ticket ID?', 'புகார் எண்ணைத் தொலைத்துவிட்டீர்களா?')}</Link></p>
    </div>
  );
}

function Track({ id }) {
  const { t, i, lang } = useApp();
  const [, setParams] = useSearchParams();
  const [text, setText] = useState(id);
  const [wrong, setWrong] = useState(false); // not written like a ticket ID
  const [found, setFound] = useState(null); // { id, ticket } or { id, failed }
  useEffect(() => {
    setText(id); setWrong(false);
    if (!id) return setFound(null);
    if (!ticketOk(id)) { setFound(null); return setWrong(true); }
    let old = false;
    trackComplaint(id).then(ticket => old || setFound({ id, ticket }), () => old || setFound({ id, failed: true }));
    return () => { old = true; };
  }, [id]);
  const go = e => { e.preventDefault(); const x = text.trim().toUpperCase(); if (ticketOk(x)) setParams({ tab: 'track', id: x }); else { setWrong(true); document.getElementById('t-id').focus(); } };
  const when = at => new Date(at).toLocaleString(lang + '-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const c = found?.ticket;
  const kind = c && grievances.find(g => g.id === c.grievance);
  const category = c && (kind?.items.find(x => x[0] === c.category)?.[i] || c.category);

  return (
    <div className="track-page">
      <form className="track-form" noValidate onSubmit={go}>
        <Field id="t-id" label={t('Ticket ID', 'புகார் எண்')}><input id="t-id" type="text" value={text} onChange={e => { setText(cleanTicket(e.target.value)); setWrong(false); }} aria-invalid={wrong} aria-describedby={wrong ? 't-id-error' : undefined} placeholder="AMB-RM-2026-7K4M9QX2" autoComplete="off" autoCapitalize="characters" spellCheck="false" /></Field>
        <button className="load-more">{t('Track', 'கண்காணி')}</button>
      </form>
      <p className="hint">{t('You were shown the ticket ID after submitting your complaint.', 'புகாரைச் சமர்ப்பித்த பிறகு புகார் எண் காட்டப்பட்டது.')}</p>
      {wrong && <p className="field-error" id="t-id-error" role="alert">{t('Enter the full ticket ID. It looks like AMB-RM-2026-7K4M9QX2.', 'முழுப் புகார் எண்ணை உள்ளிடவும். அது AMB-RM-2026-7K4M9QX2 போல இருக்கும்.')}</p>}
      <div role="status">
        {found?.failed && <p className="field-error">{t('Something went wrong. Please try again.', 'பிழை ஏற்பட்டது. மீண்டும் முயலவும்.')}</p>}
        {found && !found.failed && !c && <div className="none"><b>{t('Ticket not found', 'புகார் எண் கிடைக்கவில்லை')}</b><p>{t('Check the ID and try again. Capital or small letters both work.', 'எண்ணைச் சரிபார்த்து மீண்டும் முயலவும்.')}</p></div>}
        {c && <article className="status">
          <h2>{c.id}</h2>
          <dl className="facts">
            <dt>{t('Grievance', 'குறை')}</dt><dd>{c.kind === 'voice' ? t('Voice complaint', 'குரல் புகார்') : [kind?.name[i] || t('Complaint by letter', 'கடிதப் புகார்'), category].filter(Boolean).join(', ')}</dd>
            {c.subject && <><dt>{t('Subject', 'பொருள்')}</dt><dd>{c.subject}</dd></>}
            {c.description && <><dt>{t('Description', 'விவரம்')}</dt><dd className="long-text">{c.description}</dd></>}
            {c.street && <><dt>{t('Street', 'தெரு')}</dt><dd>{c.street}</dd></>}
            {(c.voice || c.pages > 0 || c.files > 0) && <><dt>{t('Attached', 'இணைப்புகள்')}</dt><dd>{[c.pages > 0 && t(`Letter, ${c.pages} page(s)`, `கடிதம், ${c.pages} பக்கம்`), c.voice && t('Voice recording', 'குரல் பதிவு'), c.files > 0 && t(`${c.files} file(s)`, `${c.files} கோப்பு(கள்)`)].filter(Boolean).join(', ')}</dd></>}
            {c.ward && <><dt>{t('Ward', 'வார்டு')}</dt><dd>{c.ward}</dd></>}
            <dt>{t('Submitted on', 'சமர்ப்பித்த நாள்')}</dt><dd>{when(c.history[0].at)}</dd>
          </dl>
          <h3>{t('Status', 'நிலை')}</h3>
          <ol className="steps">
            {statuses.map(([key, name]) => {
              const step = c.history.find(h => h.status === key);
              const current = c.history[c.history.length - 1].status === key;
              return <li key={key} className={step ? 'done' : ''} aria-current={current ? 'step' : undefined}><span className="dot">{step && <Icon name="check" />}</span><div><b>{name[i]}</b><small>{step ? when(step.at) : t('Not yet', 'இன்னும் இல்லை')}</small></div></li>;
            })}
          </ol>
        </article>}
      </div>
      <MyComplaints now={id} />
    </div>
  );
}

export default function Complaint() {
  const { t } = useApp();
  const [params] = useSearchParams();
  const tab = ['voice', 'letter', 'track'].includes(params.get('tab')) ? params.get('tab') : 'written';
  const [sent, setSent] = useState({});
  const [round, setRound] = useState({ written: 0, voice: 0, letter: 0 });
  const tabs = [
    ['written', '/complaint', 'file', t('Complaint', 'புகார்')],
    ['voice', '/complaint?tab=voice', 'mic', t('Voice complaint', 'குரல் புகார்')],
    ['letter', '/complaint?tab=letter', 'letter', t('Scan your letter', 'கடித ஸ்கேன்')],
    ['track', '/complaint?tab=track', 'search', t('Track complaint', 'புகார் நிலை')]
  ];
  const forms = { written: Written, voice: Voice, letter: Letter };
  return (
    <>
      <PageHead title={t('Raise a complaint', 'புகார் அளிக்க')} />
      <div className="library complaint"><div className="wrap">
        <nav className="tabs" aria-label={t('Complaint options', 'புகார் வழிகள்')}>
          {tabs.map(([key, to, icon, name]) => <Link key={key} to={to} aria-current={tab === key ? 'page' : undefined}><Icon name={icon} /><span>{name}</span></Link>)}
        </nav>
        {/* The forms stay on the page, so nothing typed is lost when changing tabs */}
        {Object.entries(forms).map(([key, Form]) => (
          <section key={key} hidden={tab !== key}>
            {sent[key]
              ? <Receipt id={sent[key]} kind={key} onAgain={() => { setSent({ ...sent, [key]: null }); setRound({ ...round, [key]: round[key] + 1 }); }} />
              : <Form key={round[key]} active={tab === key} onSent={id => setSent(o => ({ ...o, [key]: id }))} />}
          </section>
        ))}
        {tab === 'track' && <section><Track id={(params.get('id') || '').trim().toUpperCase()} /></section>}
      </div></div>
    </>
  );
}
