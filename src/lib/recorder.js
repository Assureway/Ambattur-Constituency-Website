import { useEffect, useRef, useState } from 'react';

const MAX = 300; // seconds
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
// Android lets only one of them use the microphone, and the recording matters more than the text
export const canTranscribe = !!Speech && !!navigator.mediaDevices && !/Android/i.test(navigator.userAgent);

// Records from the microphone. With onText, the words are also written out while speaking, where the browser can do it.
// state: idle, asking (waiting for permission), recording, done
export function useRecorder({ active, lang, onText }) {
  const [state, setState] = useState('idle');
  const [secs, setSecs] = useState(0);
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const now = useRef({});

  const stop = () => {
    const n = now.current;
    clearInterval(n.timer);
    n.listening = false;
    n.speech?.stop();
    if (n.rec?.state === 'recording') n.rec.stop();
  };
  const clear = () => { stop(); setFile(null); setUrl(''); setSecs(0); setFailed(false); setState('idle'); };

  function listen() {
    const n = now.current, speech = new Speech();
    let before = '', said = '';
    Object.assign(speech, { lang, continuous: true, interimResults: true });
    speech.onresult = e => { said = Array.from(e.results, r => r[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); onText([before, said].filter(Boolean).join(' ')); };
    speech.onerror = e => { if (e.error !== 'no-speech') n.listening = false; };
    // Browsers stop listening after a silence: carry on until the recording ends
    speech.onend = () => { if (!n.listening) return; before = [before, said].filter(Boolean).join(' '); said = ''; try { speech.start(); } catch {} };
    n.speech = speech; n.listening = true;
    try { speech.start(); } catch { n.listening = false; }
  }

  async function start() {
    const n = now.current;
    setFailed(false); setState('asking');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const off = () => stream.getTracks().forEach(k => k.stop());
      if (n.gone || n.away) { off(); setState('idle'); return; }
      const rec = new MediaRecorder(stream), parts = [];
      rec.ondataavailable = e => e.data.size && parts.push(e.data);
      rec.onstop = () => {
        off();
        if (n.gone) return;
        const type = (rec.mimeType || 'audio/webm').split(';')[0];
        const f = new File(parts, `voice-complaint-${Date.now()}.${type.includes('mp4') ? 'm4a' : type.split('/')[1]}`, { type });
        // Under 1,000 bytes there is no sound in it: the microphone gave nothing
        if (f.size < 1000) { setFailed(true); setState('idle'); return; }
        setFile(f); setUrl(URL.createObjectURL(f)); setState('done');
      };
      n.rec = rec;
      rec.start();
      const from = Date.now();
      setSecs(0); setState('recording');
      n.timer = setInterval(() => { const s = Math.floor((Date.now() - from) / 1000); setSecs(Math.min(s, MAX)); if (s >= MAX) stop(); }, 250);
      if (onText && canTranscribe) listen();
    } catch { setFailed(true); setState('idle'); }
  }

  useEffect(() => { now.current.away = !active; if (!active) stop(); }, [active]);
  useEffect(() => { now.current.gone = false; return () => { now.current.gone = true; stop(); }; }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const clock = [Math.floor(secs / 60), secs % 60].map(x => String(x).padStart(2, '0')).join(':');
  return { state, clock, file, url, failed, start, stop, clear };
}
