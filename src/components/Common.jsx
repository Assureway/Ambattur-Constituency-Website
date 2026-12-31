import { Fragment, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';
import { nameOf, previous } from '../lib/back.js';

export const Arrow = () => <svg className="ico" aria-hidden="true" viewBox="0 0 32 32"><path d="M5 16h22M18 7l9 9-9 9" /></svg>;

export const words = text => text.split(' ').map((w, k) => <Fragment key={k}><span className="w">{w}</span>{' '}</Fragment>);
// Numbers the lines as they are broken on this screen; each line then rises a little after the one above it (see "line-up" in design.css)
export function useLines(deps) {
  const box = useRef();
  useLayoutEffect(() => {
    let line = -1, top;
    box.current.querySelectorAll('.w').forEach(w => {
      const y = w.offsetTop;
      if (y !== top) { line++; top = y; }
      w.style.setProperty('--l', line);
    });
  }, deps);
  return box;
}

// Leads to the page the reader came from. Someone who opened this page directly is taken to `parent` instead.
function Back({ parent }) {
  const { i } = useApp();
  useLocation();
  const nav = useNavigate();
  const from = previous();
  const go = e => {
    if (!from || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    nav(from.steps);
  };
  return <Link className="back" to={from ? from.url : parent} replace={!from} onClick={go}><Arrow />{(from ? from.name : nameOf(parent))[i]}</Link>;
}

export function PageHead({ title, parent = '/' }) {
  const box = useLines([title]);
  return (
    <div className="page-head">
      <div className="wrap">
        <Back parent={parent} />
        <h1 key={title} ref={box} className={title.length > 70 ? 'long' : undefined}>{words(title)}</h1>
      </div>
    </div>
  );
}
