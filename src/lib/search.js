// Everything the search box can find. Each entry: { key, label: [English, Tamil], more: other words that lead to it, to: address }
import { grievances } from '../data/complaint.js';
import { faqs } from '../data/faq.js';

const pages = [
  ['/complaint', ['Raise a complaint', 'புகார் அளிக்க'], 'complain grievance problem issue report new submit register குறை பிரச்சினை'],
  ['/complaint?tab=track', ['Track complaint', 'புகார் நிலை'], 'ticket id status check lost find my complaints கண்காணி புகார் எண் என் புகார்கள்'],
  ['/complaint?tab=voice', ['Voice complaint', 'குரல் புகார்'], 'speak record audio பேசு'],
  ['/complaint?tab=letter', ['Scan your letter', 'கடித ஸ்கேன்'], 'photo petition கடிதம் மனு'],
  ['/contact', ['Contact the MLA office', 'ச.ம.உ. அலுவலகத்தைத் தொடர்புகொள்ள'], 'phone number email mail address map directions location hours timing தொலைபேசி மின்னஞ்சல் முகவரி வரைபடம் நேரம் தொடர்பு'],
  ['/contact#numbers', ['Important numbers', 'முக்கிய எண்கள்'], 'helpline emergency phone அவசர உதவி'],
  ['/schemes', ['Government schemes', 'அரசுத் திட்டங்கள்'], 'scheme benefit welfare help உதவி திட்டம்'],
  ['/schemes/find', ['Find schemes for you', 'உங்களுக்கான திட்டங்களைக் கண்டறிய'], 'eligible eligibility தகுதி'],
  ['/schemes/all', ['All schemes', 'அனைத்துத் திட்டங்கள்'], 'list பட்டியல்'],
  ['/training-registration', ['AI Training & Career Guidance: register', 'செயற்கை நுண்ணறிவுப் பயிற்சி: பதிவு'], 'initiative 01 course class programme program job artificial intelligence பயிற்சி வேலை'],
  ['/announcements', ['All announcements', 'அனைத்து அறிவிப்புகள்'], 'news notice செய்தி'],
  ['/#initiatives', ['Initiatives', 'முன்னெடுப்புகள்'], 'work projects பணிகள்'],
  ['/videos', ['Interviews & Events: all videos', 'நேர்காணல்களும் நிகழ்வுகளும்: அனைத்துக் காணொளிகள்'], 'youtube watch speech function'],
  ['/faq', ['Frequently asked questions', 'அடிக்கடி கேட்கப்படும் கேள்விகள்'], 'faq help question உதவி'],
  ['/privacy', ['Privacy', 'தனியுரிமை'], 'data policy'],
  ['/terms', ['Terms of use', 'பயன்பாட்டு விதிமுறைகள்'], 'conditions']
];

const both = x => (x || []).join(' ');

export function buildIndex({ announcements, initiatives, upcoming, videos, schemes, helplines }) {
  return [
    ...pages.map(([to, label, more]) => ({ key: 'p' + to, label, more, to })),
    ...faqs.map(x => ({ key: 'q' + x.id, label: x.q, more: both(x.a), to: '/faq#' + x.id })),
    ...grievances.map(g => ({ key: 'g' + g.id, label: [`Complaint: ${g.name[0]}`, `புகார்: ${g.name[1]}`], more: g.items.map(both).join(' '), to: '/complaint' })),
    ...initiatives.map(x => ({ key: 'i' + x.id, label: x.title, more: both(x.aim), to: '/initiatives/' + x.id })),
    ...upcoming.map(x => ({ key: 'u' + x.id, label: x.title, more: both(x.value), to: x.register || '/#initiatives' })),
    ...helplines.flatMap(g => g.items.map(x => ({ key: 'h' + x.name[0] + x.phone, label: x.name.map(n => `${n}: ${x.phone}`), more: both(g.title) + ' ' + both(x.note), to: '/contact#numbers' }))),
    ...schemes.map(s => ({ key: 's' + s.id, label: s.name, more: both(s.gives) + ' ' + both(s.text) + ' scheme திட்டம்', to: '/schemes/all#scheme-' + s.id })),
    ...videos.filter(v => v.url).map(v => ({ key: 'v' + v.id, label: v.title, more: both(v.text) + ' video காணொளி', to: '/videos/' + v.id })),
    ...announcements.map(a => ({ key: 'a' + a.id, label: a.title, more: both(a.text), to: '/announcements/' + a.id }))
  ].map(x => ({ ...x, inLabel: ' ' + plain(both(x.label)), all: ' ' + plain(both(x.label) + ' ' + x.more) }));
}

// Small letters, with everything but letters, signs and digits turned into single spaces
const plain = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const small = new Set('a an and are at can do for how i in is it me my of on or the to what where who'.split(' '));
// English words match from their start ("ration" is not in "registration"); Tamil words join together, so they match anywhere
const has = (text, w) => text.includes(/^[a-z0-9]/.test(w) ? ' ' + w : w);

export function search(index, text, most = 12) {
  const typed = plain(text).split(' ').filter(Boolean);
  const words = typed.filter(w => !small.has(w)).length ? typed.filter(w => !small.has(w)) : typed;
  if (!words.length) return [];
  const scored = index.map(x => ({ x, found: words.filter(w => has(x.all, w)).length, named: words.filter(w => has(x.inLabel, w)).length }));
  // Entries with every word; if there are none, those with the most of them
  const best = Math.max(...scored.map(s => s.found));
  if (!best) return [];
  return scored.filter(s => s.found === best).sort((a, b) => b.named - a.named).slice(0, most).map(s => s.x);
}
