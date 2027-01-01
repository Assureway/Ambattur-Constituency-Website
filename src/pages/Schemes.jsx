import Extras from '../components/Extras.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { Arrow, PageHead } from '../components/Common.jsx';
import { ages, fits, link, own, people, situations, situationsFor } from '../data/schemes.js';
import { canListen, hear, hush, say } from '../lib/speech.js';
import { ageFrom, isFrom, saysNone, whoFrom } from '../lib/understand.js';

// The answers travel in the browser's history, not in the web address, because they can be sensitive
const EMPTY = { who: '', age: '', is: [] };

const icons = {
  woman: 'M12 3a3.2 3.2 0 1 1 0 6.400A3.2 3.2 0 0 1 12 3zM12 11.5 6.5 21h11z',
  man: 'M12 3a3.2 3.2 0 1 1 0 6.400A3.2 3.2 0 0 1 12 3zM6 21v-3.500a6 6 0 0 1 12 0V21z',
  money: 'M3 6.500h18v11H3zM12 9.500a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM6 12h.01M18 12h.01',
  health: 'M12 20.500S4 15.5 4 9.500a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11zM12 9.500v5M9.5 12h5',
  study: 'M12 5 2 9.5 12 14l10-4.500zM6 11.500V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.500M22 9.500V15',
  work: 'M3 8h18v11H3zM8.5 8V5h7v3M3 13h18',
  home: 'M3.5 11.5 12 4l8.5 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20',
  travel: 'M4 5h16v12H4zM4 11h16M7 17v2.500M17 17v2.500M7.5 14h.01M16.5 14h.01',
  other: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',
  papers: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11v1a6.5 6.5 0 0 0 13 0v-1M12 18.500V22',
  check: 'M5 12.500l4.5 4.500L19 7.5',
  down: 'M6 9.500l6 6 6-6'
};
const Icon = ({ name }) => <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name] || icons.other} /></svg>;

// Talks the person through whatever has not been answered yet
function VoiceGuide({ start }) {
  const { t, lang } = useApp();
  const nav = useNavigate();
  const [state, setState] = useState('off'); // off, asking, listening
  const [question, setQuestion] = useState('');
  const [heard, setHeard] = useState('');
  const [note, setNote] = useState('');
  const run = useRef(0);
  const ear = useRef(null);
  const end = () => { run.current++; ear.current?.stop(); ear.current = null; hush(); };
  useEffect(() => end, []);
  useEffect(() => { end(); setState('off'); setQuestion(''); setHeard(''); setNote(''); }, [lang]);

  async function talk() {
    const mine = ++run.current, stopped = () => run.current !== mine;
    let a = { ...start }, missed = 0, opening = !a.who && !a.age, more = true;
    setNote(''); setHeard('');
    while (more) {
      const step = !a.who ? 'who' : !a.age ? 'age' : 'is';
      const ask = opening ? t('Who are you checking for? You can say it all together, for example: a man, 35 years old, working professional.', 'யாருக்காகப் பார்க்கிறீர்கள்? எல்லாவற்றையும் சேர்த்தே சொல்லலாம். எடுத்துக்காட்டு: ஆண், 35 வயது, பணிபுரிபவர்.')
        : step === 'who' ? t('Is it for a woman or a man?', 'பெண்ணுக்கா, ஆணுக்கா?')
        : step === 'age' ? t('How old are they?', 'அவருடைய வயது என்ன?')
        : t('What do they do? For example: working, studying, looking for work, or running a business. You can also say none.', 'அவர் என்ன செய்கிறார்? எடுத்துக்காட்டு: பணிபுரிகிறார், படிக்கிறார், வேலை தேடுகிறார், தொழில் செய்கிறார். எதுவும் இல்லை என்றும் சொல்லலாம்.');
      setQuestion(ask); setState('asking');
      await say((missed ? t('Sorry, I did not catch that. ', 'மன்னிக்கவும், புரியவில்லை. ') : '') + ask, lang);
      if (stopped()) return;
      setHeard(''); setState('listening');
      ear.current = hear(lang, x => stopped() || setHeard(x));
      const { text, error } = await ear.current.result;
      if (stopped()) return;
      if (error) {
        setState('off'); setQuestion('');
        return setNote(error === 'mic' ? t('The microphone is off. Allow it in your browser, or use the buttons.', 'ஒலிவாங்கி அனுமதிக்கப்படவில்லை. உலாவியில் அனுமதிக்கவும், அல்லது பொத்தான்களைப் பயன்படுத்தவும்.') : t('Voice is not working in this browser just now. Please use the buttons.', 'இந்த உலாவியில் குரல் வசதி இப்போது இயங்கவில்லை. பொத்தான்களைப் பயன்படுத்தவும்.'));
      }
      const next = { who: a.who || whoFrom(text) || '', age: a.age || ageFrom(text, step === 'age') || '', is: a.is };
      if (next.who && next.age) next.is = [...new Set([...a.is, ...isFrom(text, next)])];
      // Something said before the age was known is still remembered
      else next.is = [...new Set([...a.is, ...situations.filter(s => s.said.test(text)).map(s => s.id)])];
      const got = next.who !== a.who || next.age !== a.age || next.is.length > a.is.length || (step === 'is' && saysNone(text));
      if (next.who && next.age) { const ok = situationsFor(next).map(s => s.id); next.is = next.is.filter(x => ok.includes(x) && !(x === 'working' && next.is.includes('jobless'))); }
      missed = got ? 0 : missed + 1;
      a = next; opening = opening && !got;
      if (missed === 2) { setState('off'); return nav('/schemes/find', { state: { a, step: !a.who ? 0 : !a.age ? 1 : 2, quiet: true } }); }
      more = !(a.who && a.age && (a.is.length || (step === 'is' && got)));
    }
    nav('/schemes/results', { state: { a, spoken: true } });
  }

  if (!canListen) return <div className="guide"><p>{t('Voice answers are not available in this browser. Please use the buttons.', 'இந்த உலாவியில் குரல் வசதி இல்லை. பொத்தான்களைப் பயன்படுத்தவும்.')}</p></div>;
  const on = state !== 'off';
  return (
    <div className="guide">
      <button type="button" className={'mic' + (state === 'listening' ? ' on' : '')} aria-label={on ? t('Stop', 'நிறுத்து') : t('Answer by voice', 'குரலில் பதிலளிக்க')} onClick={() => { if (on) { end(); setState('off'); setQuestion(''); } else talk(); }}><Icon name="mic" /></button>
      <div className="guide-text" aria-live="polite">
        <b>{on ? question : t('Prefer to talk?', 'பேச விரும்புகிறீர்களா?')}</b>
        <p>{state === 'listening' ? heard || t('Listening…', 'கேட்கிறது…') : on ? t('Tap the microphone to stop.', 'நிறுத்த ஒலிவாங்கியைத் தட்டவும்.') : note || t('Tap the microphone and answer in English. For Tamil, switch the website to தமிழ்.', 'ஒலிவாங்கியைத் தட்டித் தமிழில் பதிலளிக்கவும். ஆங்கிலத்திற்கு இணையதளத்தை English என மாற்றவும்.')}</p>
      </div>
      <small>{t('Your browser may send the sound to its own speech service. We do not keep it.', 'உலாவி ஒலியைத் தன் பேச்சுச் சேவைக்கு அனுப்பலாம். நாங்கள் சேமிப்பதில்லை.')}</small>
    </div>
  );
}

const EveryScheme = () => {
  const { t } = useApp();
  return <p className="every"><Link to="/schemes/all">{t('Or see every scheme', 'அல்லது அனைத்துத் திட்டங்களையும் காண்க')}<Arrow /></Link></p>;
};

export function Schemes() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t('Schemes', 'திட்டங்கள்')} />
      <div className="library schemes"><div className="wrap narrow finder-start">
        <div>
          <h2>{t('Find the government support meant for you', 'உங்களுக்கான அரசு உதவியைக் கண்டறியுங்கள்')}</h2>
          <p className="lead">{t('Pensions, health cover, study support, business loans: answer three short questions and see which schemes may suit you or someone at home.', 'ஓய்வூதியம், மருத்துவக் காப்பீடு, கல்வி உதவி, தொழில் கடன்: மூன்று சிறு கேள்விகளுக்குப் பதிலளித்து, உங்களுக்கோ வீட்டில் உள்ளவருக்கோ பொருந்தும் திட்டங்களைப் பாருங்கள்.')}</p>
          <ul className="points">
            <li><Icon name="check" />{t('Takes about half a minute, and we never ask who you are', 'அரை நிமிடம் போதும்; நீங்கள் யார் என்று கேட்பதில்லை')}</li>
            <li><Icon name="check" />{t('Shows what each scheme gives and which papers to keep ready', 'ஒவ்வொரு திட்டத்தின் பயனும் தேவையான ஆவணங்களும் காட்டப்படும்')}</li>
            <li><Icon name="check" />{t('Takes you to the government website to apply', 'விண்ணப்பிக்க அரசு இணையதளத்திற்கு அழைத்துச் செல்லும்')}</li>
          </ul>
          <div className="start-actions">
            <Link className="find" to="/schemes/find">{t('Find my schemes', 'என் திட்டங்களைக் கண்டறி')}<Arrow /></Link>
          </div>
          <EveryScheme />
        </div>
        <VoiceGuide start={EMPTY} />
      </div></div>
    </>
  );
}

export function FindSchemes() {
  const { t, i } = useApp();
  const nav = useNavigate();
  const { state } = useLocation();
  const a = state?.a || EMPTY, step = state?.step || 0;
  const [is, setIs] = useState(a.is);
  const head = useRef();
  const first = useRef(true);
  useEffect(() => { setIs(a.is); }, [state]);
  useEffect(() => { if (first.current) first.current = false; else { head.current.focus({ preventScroll: true }); window.scrollTo(0, 0); } }, [step]);

  const go = (step, a) => nav('/schemes/find', { state: { a, step } });
  // Answers that no longer make sense after a change are dropped
  const tidy = x => ({ ...x, is: x.is.filter(id => situationsFor(x).some(s => s.id === id)) });
  const titles = [t('Who is this for?', 'இது யாருக்காக?'), t('How old are they?', 'அவருடைய வயது என்ன?'), t('What describes them?', 'அவருக்குப் பொருந்துபவை எவை?')];
  const hints = [t('Yourself, or anyone in your family.', 'உங்களுக்கோ குடும்பத்தில் ஒருவருக்கோ.'), t('A rough age is enough.', 'தோராயமான வயது போதும்.'), t('Choose all that fit. If none do, just continue.', 'பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும். எதுவும் இல்லையெனில் தொடரவும்.')];

  return (
    <>
      <PageHead title={t('Find my schemes', 'என் திட்டங்களைக் கண்டறி')} parent="/schemes" />
      <div className="library schemes"><div className="wrap narrow">
        {state?.quiet && <p className="preview" role="status">{t('We could not catch that. Please choose the answer here.', 'நீங்கள் சொன்னது புரியவில்லை. பதிலை இங்கே தேர்ந்தெடுக்கவும்.')}</p>}
        <p className="step-no">{t(`Question ${step + 1} of 3`, `கேள்வி ${step + 1} / 3`)}</p>
        <div className="progress" aria-hidden="true">{[0, 1, 2].map(n => <i key={n} className={n <= step ? 'on' : ''} />)}</div>
        <h2 ref={head} tabIndex="-1">{titles[step]}</h2>
        <p className="lead">{hints[step]}</p>
        {step === 0 && <div className="choices">{people.map(p => <button key={p.id} type="button" className="choice big" aria-pressed={a.who === p.id} onClick={() => go(1, { ...a, who: p.id })}><Icon name={p.id} />{p.name[i]}</button>)}</div>}
        {step === 1 && <div className="choices">{ages.map(g => <button key={g.id} type="button" className="choice" aria-pressed={a.age === g.id} onClick={() => go(2, tidy({ ...a, age: g.id }))}>{g.name[i]}</button>)}</div>}
        {step === 2 && <div className="choices">{situationsFor(a).map(s => <button key={s.id} type="button" className="choice pick" aria-pressed={is.includes(s.id)} onClick={() => setIs(is.includes(s.id) ? is.filter(x => x !== s.id) : [...is, s.id])}><span className="box"><Icon name="check" /></span>{s.name[i]}</button>)}</div>}
        <div className="step-actions">
          {step > 0 && <button type="button" className="plain-link" onClick={() => go(step - 1, { ...a, is })}>{t('Previous question', 'முந்தைய கேள்வி')}</button>}
          {step === 2 && <button type="button" className="find" onClick={() => nav('/schemes/results', { state: { a: { ...a, is } } })}>{t('Show my schemes', 'என் திட்டங்களைக் காட்டு')}<Arrow /></button>}
        </div>
        <EveryScheme />
        <VoiceGuide key={step} start={{ ...a, who: step > 0 ? a.who : '', age: step > 1 ? a.age : '', is: step > 1 ? is : [] }} />
      </div></div>
    </>
  );
}

function Card({ s, open }) {
  const { t, i } = useApp();
  const box = useRef(), { hash, key } = useLocation();
  // A link from the search box, such as /schemes/all#scheme-apy, opens that scheme
  useEffect(() => { if (hash === '#scheme-' + s.id) box.current.open = true; }, [hash, key]);
  return (
    <div className="scheme" id={'scheme-' + s.id}>
      <details open={open} ref={box}>
        <summary><span className="kind-icon"><Icon name={s.kind} /></span><span><b>{s.name[i]}</b><span className="gives">{s.gives[i]}</span></span><Icon name="down" /></summary>
        <div className="scheme-body">
          <p>{s.text[i]}</p>
          {(s.ageMin != null || s.ageMax != null) && <p className="scheme-ages"><b>{t('Ages', 'வயது')}:</b> {s.ageMax == null ? t(`${s.ageMin} and above`, `${s.ageMin} மற்றும் அதற்கு மேல்`) : s.ageMin == null ? t(`up to ${s.ageMax}`, `${s.ageMax} வரை`) : t(`${s.ageMin} to ${s.ageMax}`, `${s.ageMin} முதல் ${s.ageMax} வரை`)}</p>}
          <Extras list={s.extras} />
          <h4>{t('Papers to keep ready', 'தயாராக வைக்க வேண்டிய ஆவணங்கள்')}</h4>
          <ul>{s.papers.map(p => <li key={p[0]}>{p[i]}</li>)}</ul>
        </div>
      </details>
      {/* Always in view, also while the card is closed */}
      <p className="scheme-links">
        <a className="check" href={link(s)} target="_blank" rel="noopener">{s.my ? t('Check details on myScheme', 'myScheme இல் விவரங்களைக் காண்க') : t('Open the official website', 'அதிகாரப்பூர்வ இணையதளத்தைத் திற')}<span className="unseen"> {s.name[i]}</span></a>
        {own(s) && <a href={own(s)} target="_blank" rel="noopener">{t('Department website', 'துறையின் இணையதளம்')}<span className="unseen"> {s.name[i]}</span></a>}
      </p>
    </div>
  );
}

function Lists({ found, everyone, share }) {
  const { t, i } = useApp();
  const text = [t('Government schemes to check (Ambattur constituency website)', 'பார்க்க வேண்டிய அரசுத் திட்டங்கள் (அம்பத்தூர் தொகுதி இணையதளம்)'), '', ...[...found, ...everyone].map(s => `• ${s.name[i]}: ${s.gives[i]}\n${link(s)}`)].join('\n');
  return (
    <>
      {found.length > 0 && <section><h3>{share ? t('Matched to your answers', 'உங்கள் பதில்களுக்குப் பொருந்துபவை') : t('For particular people', 'குறிப்பிட்ட பிரிவினருக்கு')}</h3>{found.map((s, n) => <Card key={s.id} s={s} open={share && !n} />)}</section>}
      <section><h3>{t('Useful to every family', 'அனைத்துக் குடும்பங்களுக்கும் பயன்படுபவை')}</h3>{everyone.map(s => <Card key={s.id} s={s} />)}</section>
      <div className="step-actions">
        {share && <a className="find" href={'https://wa.me/?text=' + encodeURIComponent(text)} target="_blank" rel="noopener">{t('Send this list on WhatsApp', 'பட்டியலை WhatsApp இல் அனுப்பு')}</a>}
        <Link className="plain-link" to="/schemes/find">{share ? t('Check for someone else', 'வேறொருவருக்குப் பார்க்க') : t('Find my schemes', 'என் திட்டங்களைக் கண்டறி')}</Link>
      </div>
      <p className="fine">{t('Check the current benefits and rules on the official website before you apply. The final decision on who qualifies is made by the department that runs each scheme. You can also search all schemes on ', 'விண்ணப்பிக்கும் முன் தற்போதைய பயன்களையும் விதிகளையும் அதிகாரப்பூர்வ இணையதளத்தில் பார்க்கவும். தகுதி குறித்த இறுதி முடிவு அந்தந்தத் துறையுடையது. அனைத்துத் திட்டங்களையும் இங்கே தேடலாம்: ')}<a href="https://www.myscheme.gov.in" target="_blank" rel="noopener">myScheme</a>{t(', the Government of India website.', ' (இந்திய அரசு இணையதளம்).')}</p>
    </>
  );
}

export function SchemeResults() {
  const { t, i, lang, schemes } = useApp();
  const { state } = useLocation();
  const a = state?.a;
  const found = a?.who && a.age ? schemes.filter(s => fits(s, a)) : null;
  const head = found && (found.length === 1 ? t('1 scheme may suit you', '1 திட்டம் பொருந்தலாம்') : found.length ? t(`${found.length} schemes may suit you`, `${found.length} திட்டங்கள் பொருந்தலாம்`) : t('No special match, but these help everyone', 'தனிப் பொருத்தம் இல்லை; இவை அனைவருக்கும் உதவும்'));
  useEffect(() => { if (state?.spoken && head) say(head, lang); return hush; }, []);
  if (!found) return <Navigate to="/schemes/find" replace />;
  const name = (list, id) => list.find(x => x.id === id).name[i];
  return (
    <>
      <PageHead title={t('Your schemes', 'உங்கள் திட்டங்கள்')} parent="/schemes" />
      <div className="library schemes"><div className="wrap narrow">
        <h2>{head}</h2>
        <p className="answers">{[name(people, a.who), name(ages, a.age), ...a.is.map(x => name(situations, x))].map(x => <span key={x}>{x}</span>)}<Link className="plain-link" to="/schemes/find" state={{ a, step: 0 }}>{t('Change', 'மாற்று')}</Link></p>
        <Lists found={found} everyone={schemes.filter(s => s.all)} share />
      </div></div>
    </>
  );
}

export function AllSchemes() {
  const { t, schemes } = useApp();
  return (
    <>
      <PageHead title={t('All schemes', 'அனைத்துத் திட்டங்கள்')} parent="/schemes" />
      <div className="library schemes"><div className="wrap narrow">
        <Lists found={schemes.filter(s => !s.all)} everyone={schemes.filter(s => s.all)} />
      </div></div>
    </>
  );
}
