import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app.jsx';

export const Arrow = () => <svg className="ico" aria-hidden="true" viewBox="0 0 32 32"><path d="M5 16h22M18 7l9 9-9 9" /></svg>;

// Opens a video's own page, or says it has not been added yet
export function usePlay() {
  const nav = useNavigate(), { t, toast } = useApp();
  return v => v.url ? nav('/videos/' + v.id) : toast(t('This video has not been added yet.', 'இந்தக் காணொளி இன்னும் சேர்க்கப்படவில்லை.'));
}

export function PageHead({ title, to = '/', back = ['Back to home', 'முகப்புக்குத் திரும்பு'] }) {
  const { i } = useApp();
  return (
    <div className="page-head">
      <div className="wrap">
        <Link className="back" to={to}>{back[i]}</Link>
        <h1>{title}</h1>
      </div>
    </div>
  );
}
