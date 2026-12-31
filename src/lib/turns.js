import { useEffect, useRef, useState } from 'react';

// Cards in a row show their photos one card at a time. counts[c] is the number of photos in card c.
// Only cards that are on the screen take a turn, and a card with a single photo is passed over at once.
// When a card has shown its last photo it returns to its first and the next card starts; after the last card it begins again.
// Returns a ref for the element that holds the cards, and the photo on show in each card.
export function useTurns(counts, ms) {
  const box = useRef();
  const [seen, setSeen] = useState([]);
  const [turn, setTurn] = useState(-1);
  const [at, setAt] = useState({});
  const many = counts.join();

  useEffect(() => {
    const cards = [...box.current.querySelectorAll('.init-card')];
    const io = new IntersectionObserver(list => setSeen(old => {
      const now = new Set(old);
      for (const e of list) now[e.intersectionRatio >= .6 ? 'add' : 'delete'](cards.indexOf(e.target));
      return [...now].sort((a, b) => a - b);
    }), { threshold: [0, .6] });
    cards.forEach(c => io.observe(c));
    return () => { io.disconnect(); setSeen([]); };
  }, [many]);

  useEffect(() => {
    const order = seen.filter(c => counts[c] > 1);
    if (!order.length) { setTurn(-1); return; }
    if (!order.includes(turn)) { setTurn(order.find(c => c > turn) ?? order[0]); return; }
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const id = setTimeout(() => {
      const next = ((at[turn] || 0) + 1) % counts[turn];
      setAt(old => ({ ...old, [turn]: next }));
      if (next === 0) setTurn(order.find(c => c > turn) ?? order[0]);
    }, ms);
    return () => clearTimeout(id);
  }, [seen, turn, at, many, ms]);

  return [box, at];
}
