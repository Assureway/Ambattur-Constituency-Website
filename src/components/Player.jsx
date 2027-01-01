import { useEffect, useRef } from 'react';

// Only one video plays at a time: when one starts, the others are paused where they are.
// YouTube players are told and heard through messages, as in YouTube's own player API (enablejsapi=1).
const YT = 'https://www.youtube-nocookie.com';
let playing = null;
const tell = (frame, message) => frame.contentWindow?.postMessage(JSON.stringify(message), YT);

function pauseOthers(mine) {
  document.querySelectorAll('[data-player]').forEach(p => {
    if (p === mine) return;
    if (p.tagName === 'VIDEO') p.pause();
    else tell(p, { event: 'command', func: 'pauseVideo', args: [] });
  });
}
addEventListener('message', e => {
  if (e.origin !== YT) return;
  let m;
  try { m = JSON.parse(e.data); } catch { return; }
  const state = m?.event === 'onStateChange' ? m.info : m?.info?.playerState;
  if (state !== 1) return; // 1: playing
  const frame = [...document.querySelectorAll('iframe[data-player]')].find(f => f.contentWindow === e.source);
  // YouTube repeats this message while a video plays; only the start counts
  if (frame && playing !== frame) { playing = frame; pauseOthers(frame); }
});

// e: the result of embed(). start: play at once
export default function Player({ e, title, className, start }) {
  const box = useRef();
  useEffect(() => {
    const el = box.current;
    if (start) { playing = el; pauseOthers(el); }
    return () => { if (playing === el) playing = null; };
  }, []);
  if (e.file) return <video ref={box} data-player className={className} src={e.file} controls autoPlay={start} preload="metadata" onPlay={x => { playing = x.target; pauseOthers(x.target); }} />;
  return <iframe ref={box} data-player className={className} src={`${e.frame}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}${start ? '&autoplay=1' : ''}`} title={title}
    onLoad={x => tell(x.target, { event: 'listening', id: title, channel: 'widget' })}
    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen />;
}
