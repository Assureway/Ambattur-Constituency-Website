// Finds the answers to the scheme finder's questions in something the person said, in English or Tamil.
import { people, situationsFor } from '../data/schemes.js';

// Words for ages. Only the ten is needed, because the age groups change at 30 and 60
const words = [
  [70, /\b(seventy|eighty|ninety)|எழுப|எண்ப|தொண்ணூ/i], [60, /\bsixty|அறுப/i],
  [40, /\b(forty|fifty)|நாற்ப|நாப்ப|ஐம்ப|அம்ப/i], [30, /\bthirty|முப்ப/i],
  [20, /\b(twenty|eighteen|nineteen)|இருப|பதினெட்டு|பத்தொன்ப/i],
  [10, /\b(ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)\b|பதின|பன்னிர|பத்து/i]
];

export function ageFrom(text, asked) {
  const years = text.match(/(\d{1,3})\s*[- ]?\s*(years?|yrs?|வயது|வயசு)/i);
  const bare = [...text.matchAll(/\d{1,3}/g)].map(m => +m[0]).find(n => n < 120 && (asked || n >= 10));
  const n = years ? +years[1] : bare ?? words.find(([, w]) => w.test(text))?.[0];
  return n === undefined || n > 119 ? null : n < 18 ? 'child' : n < 30 ? 'young' : n < 60 ? 'adult' : 'senior';
}

export const whoFrom = text => people.map(p => [p.id, text.search(p.said)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0] || null;

export const isFrom = (text, a) => situationsFor(a).filter(s => s.said.test(text)).map(s => s.id)
  // "looking for work" also sounds like "working"
  .filter((id, _, all) => !(id === 'working' && all.includes('jobless')));

export const saysNone = text => /\b(none|no|nothing|nope)\b|இல்லை|எதுவும்/i.test(text);
