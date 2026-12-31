// Asking questions aloud and listening to the answers, with what the browser itself offers.
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!Speech;

export const hush = () => window.speechSynthesis?.cancel();

// Reads the text aloud. Many devices have no Tamil voice: then it is only shown, not spoken
export function say(text, lang) {
  return new Promise(done => {
    const voice = window.speechSynthesis?.getVoices().find(v => v.lang.toLowerCase().startsWith(lang));
    if (!voice) return done();
    const u = new SpeechSynthesisUtterance(text);
    const end = () => { clearTimeout(limit); done(); };
    const limit = setTimeout(end, 2000 + text.length * 120);
    Object.assign(u, { voice, lang: voice.lang, onend: end, onerror: end });
    hush(); speechSynthesis.speak(u);
  });
}

// Listens until the person pauses. Returns { result, stop }; the result is { text } or { error: 'mic' | 'service' }
export function hear(lang, onText) {
  const r = new Speech();
  let text = '', error;
  const result = new Promise(done => {
    Object.assign(r, { lang: lang + '-IN', interimResults: true });
    r.onresult = e => { text = Array.from(e.results, x => x[0].transcript).join(' ').trim(); onText(text); };
    r.onerror = e => { if (!['no-speech', 'aborted'].includes(e.error)) error = ['not-allowed', 'audio-capture'].includes(e.error) ? 'mic' : 'service'; };
    r.onend = () => done(error ? { error } : { text });
    try { r.start(); } catch { done({ error: 'service' }); }
  });
  return { result, stop: () => r.stop() };
}
