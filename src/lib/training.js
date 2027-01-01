import { nameOk } from './fields.js';
import { interests } from '../data/training.js';

// Registrations for Initiative 01 go straight from the browser to a private Google Sheet, through this Google Apps Script.
// The script checks everything again, refuses a number that is already there, and never gives the list back.
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby8tjn9NAeMgwnWeFobH8sKasIzZSEyf3btMBzPyYq9j981FC90bG1MF-wHFkJnI4Nx/exec';
const WAIT_MS = 90000; // enough for a 2 MB resume on a slow phone
export const MAX_RESUME = 2 * 1024 * 1024;
export const MIN_AGE = 10, MAX_AGE = 60, MAX_INTERESTS = 3;
export const NOT_SURE = interests[interests.length - 1].value;

const tidy = text => text.trim().replace(/\s+/g, ' ');
// The 10 digits of an Indian mobile number typed in any usual way, or ''
const digits = text => /^\+?[\d\s().-]+$/.test(text.trim()) && text.replace(/\D/g, '').match(/^(?:91|0)?([6-9]\d{9})$/)?.[1] || '';
const ageOf = text => { const a = text.trim(); return /^\d{1,3}$/.test(a) && +a >= MIN_AGE && +a <= MAX_AGE ? +a : null; };
export const isMinor = v => { const a = ageOf(v.age); return a !== null && a < 18; };
export const takesResume = v => !!v.status && v.status !== 'School student';

export const resumeProblem = file => !/\.(pdf|docx?)$/i.test(file.name) ? 'resumeType' : file.size > MAX_RESUME ? 'resumeSize' : !file.size ? 'resume' : '';

// { field: name of its message }, in the order of the page
export function check(v) {
  const minor = isMinor(v), named = text => { const n = tidy(text).length; return n >= 2 && n <= 100; };
  const email = tidy(v.email);
  const wrong = {
    name: !nameOk(v.name),
    mobile: !digits(v.mobile),
    email: email && (email.length > 254 || !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email)),
    age: ageOf(v.age) === null,
    guardianName: minor && !nameOk(v.guardianName),
    guardianMobile: minor && !digits(v.guardianMobile),
    guardianConsent: minor && !v.guardianConsent,
    area: !named(v.area),
    status: !v.status,
    resume: takesResume(v) && v.resume && resumeProblem(v.resume),
    education: tidy(v.education).length > 200,
    interests: !v.interests.length || v.interests.length > MAX_INTERESTS,
    consent: !v.consent
  };
  return Object.fromEntries(Object.entries(wrong).filter(([, x]) => x).map(([k, x]) => [k, x === true ? k : x]));
}

const base64 = file => new Promise((done, fail) => {
  const r = new FileReader();
  r.onload = () => done(r.result.slice(r.result.indexOf(',') + 1));
  r.onerror = () => fail(new Error('resume'));
  r.readAsDataURL(file);
});

// Gives the script's reply: { ok: true } or { ok: false, code, fields }. Throws when there is no proper reply.
export async function register(v) {
  const minor = isMinor(v);
  const body = {
    name: tidy(v.name), mobile: digits(v.mobile), email: tidy(v.email), age: ageOf(v.age), area: tidy(v.area),
    status: v.status, education: tidy(v.education), interests: v.interests,
    guardianName: minor ? tidy(v.guardianName) : '', guardianMobile: minor ? digits(v.guardianMobile) : '', guardianConsent: minor && v.guardianConsent,
    consent: v.consent, website: v.website
  };
  if (takesResume(v) && v.resume) {
    try { body.resume = { name: v.resume.name, type: v.resume.type, data: await base64(v.resume) }; }
    catch { return { ok: false, code: 'INVALID', fields: ['resume'] }; } // the file was moved or changed since it was chosen
  }
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    // Apps Script cannot answer the browser's extra check (CORS), so this must stay a plain-text request without other headers
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow', credentials: 'omit', cache: 'no-store', signal: stop.signal
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally { clearTimeout(timer); }
}
