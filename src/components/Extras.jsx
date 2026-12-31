import { useApp } from '../lib/app.jsx';
import Photo from './Photo.jsx';

// Extra "label: value" rows an admin added to an item (see src/admin/Content.jsx)
export default function Extras({ list }) {
  const { i, fmtDate } = useApp();
  if (!list?.length) return null;
  return (
    <dl className="extras">
      {list.map((x, n) => (
        <div key={n}>
          <dt>{x.label[i]}</dt>
          <dd>
            {x.type === 'link' ? <a href={x.value[0]} target="_blank" rel="noopener">{x.value[i] === x.value[0] ? x.value[0].replace(/^https?:\/\//, '') : x.value[i]}</a>
              : x.type === 'photo' ? <Photo src={x.value[0]} alt="" loading="lazy" />
              : x.type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(x.value[0]) ? fmtDate(x.value[0])
              : x.value[i]}
          </dd>
        </div>
      ))}
    </dl>
  );
}
