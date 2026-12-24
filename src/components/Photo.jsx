import { useState } from 'react';
// An image that simply disappears if the file is missing
export default function Photo({ src, ...p }) {
  const [bad, setBad] = useState(false);
  return bad ? null : <img src={src} onError={() => setBad(true)} {...p} />;
}
