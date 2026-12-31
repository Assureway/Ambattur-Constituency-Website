// Photos of a complaint letter: checks that they are clear, reads the text on the person's own device, and finds the details in it.
// The reader is Tesseract.js, a free library. It reads print and very neat writing; most handwriting, above all in Tamil, it cannot
// read, and then it writes nonsense with a low confidence. Text below MIN_CONFIDENCE is therefore thrown away: the office reads the photo.
import { grievanceWords, wards } from '../data/complaint.js';

const MIN_CONFIDENCE = 65; // on the sample letters: neat English 87, handwritten Tamil 27 to 34
const WIDTH = 1500;        // width in pixels at which the text is read
const LONGEST = 2400;      // longest side in pixels of the photo that is sent

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const pen = c => c.getContext('2d', { willReadFrequently: true });
const greys = (c, w = c.width, h = c.height) => {
  const d = pen(c).getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
  for (let k = 0; k < g.length; k++) g[k] = .3 * d[k * 4] + .59 * d[k * 4 + 1] + .11 * d[k * 4 + 2];
  return g;
};
const drawn = (img, w) => { const c = canvas(w, img.naturalHeight * w / img.naturalWidth); pen(c).drawImage(img, 0, 0, c.width, c.height); return c; };
const at = (list, share) => Float32Array.from(list).sort()[Math.floor((list.length - 1) * share)];

// 'dark', 'blur' or ''. In a sharp photo the edge of a pen stroke is about one or two pixels wide; in a blurred one it is spread over more
function problem(img) {
  const c = drawn(img, 1000), g = greys(c), w = c.width;
  const paper = at(g, .8);
  if (paper < 90) return 'dark';
  const sharp = [];
  for (let y = 2; y < c.height - 2; y++) for (let x = 2; x < w - 3; x++) {
    const k = y * w + x, wide = Math.abs(g[k + 2] - g[k - 1]);
    if (wide > paper * .15) sharp.push(Math.abs(g[k + 1] - g[k]) / wide);
  }
  return sharp.length < 1000 || at(sharp, .75) < .42 ? 'blur' : '';
}

// A page ready to send: { file, url, problem, img }. A photo this browser cannot open is sent as it is, without checks
export async function openPage(photo) {
  const url = URL.createObjectURL(photo), img = new Image();
  img.src = url;
  try { await img.decode(); } catch { return { file: photo, url, problem: '', img: null }; }
  const size = Math.max(img.naturalWidth, img.naturalHeight);
  let file = photo;
  if (size > LONGEST || !/^image\/(jpeg|png|webp)$/.test(photo.type)) {
    const c = drawn(img, img.naturalWidth * Math.min(1, LONGEST / size));
    const blob = await new Promise(done => c.toBlob(done, 'image/jpeg', .88));
    if (blob) file = new File([blob], photo.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg', lastModified: photo.lastModified });
  }
  return { file, url, problem: problem(img), img };
}

// Black writing on white: every spot is compared with the paper around it, so shadows disappear
function flat(img) {
  const c = drawn(img, WIDTH), { width: w, height: h } = c;
  const small = canvas(24, 24 * h / w), paper = canvas(w, h);
  pen(small).imageSmoothingQuality = 'high';
  pen(small).drawImage(c, 0, 0, small.width, small.height);
  pen(paper).drawImage(small, 0, 0, w, h);
  const g = greys(c), p = greys(paper), out = pen(c).createImageData(w, h);
  for (let k = 0; k < g.length; k++) { const v = Math.min(255, g[k] / Math.max(p[k], 1) * 235); out.data.set([v, v, v, 255], k * 4); }
  pen(c).putImageData(out, 0, 0);
  return c;
}

let reader, idle;
const stop = () => { clearTimeout(idle); const r = reader; reader = null; r?.then(w => w.terminate(), () => {}); };
// The files are on our own site, in public/ocr: nothing is sent to another service
function start() {
  clearTimeout(idle);
  const from = location.origin + import.meta.env.BASE_URL + 'ocr';
  const mine = import('tesseract.js').then(m => (m.createWorker || m.default.createWorker)(['tam', 'eng'], 1, { workerPath: from + '/worker.min.js', corePath: from, langPath: from, workerBlobURL: false, errorHandler() {} }));
  mine.catch(() => { if (reader === mine) reader = null; });
  return mine;
}

// The text of one page, or '' when it cannot be read well enough. Never fails and never takes longer than a minute
let queue = Promise.resolve();
export function readPage(img) {
  const one = queue.then(async () => {
    if (!img || navigator.connection?.saveData) return '';
    let late;
    try {
      reader ??= start();
      const { data } = await Promise.race([
        reader.then(w => w.recognize(flat(img))),
        new Promise((_, no) => { late = setTimeout(() => no(new Error('slow')), 60000); })
      ]);
      clearTimeout(idle); idle = setTimeout(stop, 30000); // gives the memory back
      // The reader puts invisible joining characters into Tamil words
      const text = data.text.replace(/[\u200b-\u200d]/g, '').split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
      return data.confidence >= MIN_CONFIDENCE && text.split(/\s+/).length >= 5 ? text : '';
    } catch { stop(); return ''; } finally { clearTimeout(late); }
  });
  queue = one;
  return one;
}

const TO = /^(to|பெறுநர்|பெறுனர்)\s*[:,.!-]*(\s|$)/i;
const DATE = /^(date|தேதி|நாள்)\s*[:.-]/i;
const SUBJECT = /^(subject|sub|பொருள்)\s*[:;.-]+\s*/i;
const GREETING = /^(respected|dear|sir|madam|ref|மதிப்பிற்குரிய|மரியாதைக்குரிய|ஐயா|அய்யா|அம்மா|வணக்கம்)/i;
const FROM = /^(from|அனுப்புநர்|அனுப்புனர்)\s*[:,.!-]*(\s+|$)/i;
const phones = text => [...new Set([...text.matchAll(/(?:^|\D)(?:\+?91[\s-]?|0)?([6-9]\d{4}[\s-]?\d{5})(?!\d)/g)].map(m => m[1].replace(/\D/g, '')))];

// What can be found by simple rules: { name, phone, address, ward, subject, grievance }, with '' for anything not found
export function findDetails(text) {
  const lines = text.split('\n'), out = { name: '', phone: '', address: '', ward: '', subject: '', grievance: '' };
  const n = lines.findIndex(x => FROM.test(x));
  let sender = [];
  if (n >= 0) {
    const rest = [lines[n].replace(FROM, ''), ...lines.slice(n + 1)].filter(Boolean);
    const end = rest.findIndex(x => TO.test(x) || DATE.test(x) || SUBJECT.test(x) || GREETING.test(x));
    sender = rest.slice(0, end < 0 ? 0 : Math.min(end, 8));
  }
  const clean = x => x.replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '');
  out.name = clean((sender[0] || '').replace(/^(name|பெயர்)\s*[:.-]/i, '')).slice(0, 200);
  out.address = clean(sender.slice(1).filter(x => !phones(x).length).map(clean).join(', ')).slice(0, 500);
  // A number elsewhere in the letter may be someone else's: it counts only when it is the only one
  const own = phones(sender.join('\n')), all = phones(text);
  out.phone = own[0] || (all.length === 1 ? all[0] : '');
  const ward = text.match(/(?:ward|வார்டு)\s*(?:number|no|எண்)?\s*[:.-]*\s*(\d{2,3})(?!\d)/i) || text.match(/(?:^|\D)(\d{2,3})\s*-?\s*(?:th|rd|nd|st|வது|ஆவது)\s*(?:ward|வார்டு|வட்டம்)/i);
  if (ward && wards.includes(Number(ward[1]))) out.ward = ward[1];
  const s = lines.findIndex(x => SUBJECT.test(x));
  if (s >= 0) {
    // A long subject goes on until the greeting
    const next = lines.slice(s + 1, s + 4), end = next.findIndex(x => GREETING.test(x));
    out.subject = clean([lines[s].replace(SUBJECT, ''), ...next.slice(0, Math.max(end, 0))].join(' ')).slice(0, 150);
  }
  // The type of problem: the one whose words come up most, words in the subject counting three times
  const body = text.toLowerCase(), subject = out.subject.toLowerCase();
  const points = Object.entries(grievanceWords).map(([id, words]) => [id, words.reduce((sum, w) => sum + body.split(w).length - 1 + 3 * (subject.split(w).length - 1), 0)]).sort((a, b) => b[1] - a[1]);
  if (points[0][1] > points[1][1]) out.grievance = points[0][0];
  return out;
}
