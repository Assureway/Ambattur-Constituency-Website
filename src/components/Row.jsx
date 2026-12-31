import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { here } from '../lib/back.js';
import Reveal from './Reveal.jsx';
import { Arrow } from './Common.jsx';

// A heading and one row of cards that never wraps. Cards that do not fit are reached by swiping or with the arrows,
// which only appear when there is something to scroll. arrows={false} shows a small "Scroll" at the top right, which goes
// away at the last card, and a line under the cards instead: its dark part
// is the part of the row in view, and it can be pressed or dragged. Every row can also be dragged with the mouse.
// keep is a name under which the row's position is remembered for when the reader comes back to the page.
// inner is a second ref to the row. Card sizes are set in design.css.
export default function Row({ head, as: Tag = 'div', className, children, arrows = true, inner, keep }) {
  const { t } = useApp();
  const row = useRef(), bar = useRef();
  const [can, setCan] = useState({ prev: false, next: false });
  const check = () => {
    const el = row.current, prev = el.scrollLeft > 4, next = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    if (bar.current) {
      bar.current.style.width = el.clientWidth / el.scrollWidth * 100 + '%';
      bar.current.style.left = Math.max(0, Math.min(el.scrollLeft, el.scrollWidth - el.clientWidth)) / el.scrollWidth * 100 + '%';
    }
    setCan(c => c.prev === prev && c.next === next ? c : { prev, next });
  };
  useLayoutEffect(() => { const left = keep && here().kept[keep]; if (left) row.current.scrollTo({ left, behavior: 'instant' }); }, []);
  useEffect(() => { check(); }, [children]);
  useEffect(() => {
    const seen = new ResizeObserver(check);
    seen.observe(row.current);
    return () => seen.disconnect();
  }, []);
  // A row without arrows goes back to its first card once it has been seen and is completely off the screen,
  // so it always looks the same when the reader scrolls back to it
  useEffect(() => {
    if (arrows) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) seen = true;
      else if (seen) { seen = false; row.current.scrollTo({ left: 0, behavior: 'instant' }); }
    });
    io.observe(row.current);
    return () => io.disconnect();
  }, [arrows]);
  // Dragging with the mouse; touch screens scroll by themselves
  const drag = e => {
    const el = row.current;
    if (e.pointerType !== 'mouse' || e.button || el.scrollWidth <= el.clientWidth) return;
    const x = e.clientX, from = el.scrollLeft;
    let moved = false;
    const move = m => {
      if (!moved && Math.abs(m.clientX - x) < 6) return;
      moved = true;
      el.classList.add('dragging');
      el.scrollLeft = from - (m.clientX - x);
    };
    const stop = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop);
      if (!moved) return;
      // The click that ends a drag must not open the card under the pointer
      const block = c => { c.preventDefault(); c.stopPropagation(); };
      el.addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => { el.removeEventListener('click', block, true); el.classList.remove('dragging'); }, 0);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  };
  // Pressing or dragging the line brings that part of the row to the middle
  const slide = e => {
    if (e.button) return;
    const el = row.current, line = e.currentTarget.firstChild.getBoundingClientRect();
    const to = (x, behavior) => el.scrollTo({ left: (x - line.left) / line.width * el.scrollWidth - el.clientWidth / 2, behavior });
    const move = m => { el.classList.add('dragging'); to(m.clientX, 'instant'); };
    const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); el.classList.remove('dragging'); };
    e.preventDefault();
    if (e.target !== bar.current) to(e.clientX, 'smooth');
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  };
  const go = way => row.current.scrollBy({ left: way * row.current.clientWidth });
  return (
    <Reveal>
      <div className="head">
        <div>{head}</div>
        {arrows && <div className="row-nav" hidden={!can.prev && !can.next}>
          <button className="prev" disabled={!can.prev} aria-label={t('Previous', 'முந்தையவை')} onClick={() => go(-1)}><Arrow /></button>
          <button className="next" disabled={!can.next} aria-label={t('Next', 'அடுத்தவை')} onClick={() => go(1)}><Arrow /></button>
        </div>}
        {!arrows && <button className="row-hint" disabled={!can.next} onClick={() => go(1)}>{t('Scroll', 'நகர்த்து')}<Arrow /></button>}
      </div>
      <Tag className={'row ' + className} ref={el => { row.current = el; if (inner) inner.current = el; }} onPointerDown={drag} onDragStart={e => e.preventDefault()} tabIndex={arrows ? undefined : 0} onScroll={e => { if (e.target !== row.current) return; check(); if (keep) here().kept[keep] = row.current.scrollLeft; }}>{children}</Tag>
      {!arrows && <div className="row-line" aria-hidden="true" hidden={!can.prev && !can.next} onPointerDown={slide}><div><i ref={bar} /></div></div>}
    </Reveal>
  );
}
