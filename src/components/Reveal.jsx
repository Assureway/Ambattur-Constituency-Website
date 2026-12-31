import { useEffect, useRef, useState } from 'react';

// Plays the animation of the section heading inside it once, when it is first scrolled into view (see "Motion" in extra.css)
export default function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const box = useRef();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(box.current.querySelector('h2') || box.current);
    return () => io.disconnect();
  }, []);
  return <Tag ref={box} className={`${className} reveal${seen ? ' in' : ''}`.trim()} {...rest}>{children}</Tag>;
}
