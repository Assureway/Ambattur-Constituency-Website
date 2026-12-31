import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './lib/app.jsx';
import App from './App.jsx';
import './styles.css';
import './extra.css';
import './design.css';
import './complaint.css';
import './schemes.css';
import './pages.css';
import './training.css';
import './mobile.css';

createRoot(document.getElementById('root')).render(<BrowserRouter><AppProvider><App /></AppProvider></BrowserRouter>);
