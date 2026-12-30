import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';
import './index.css';
import App from './App';
import { PAGES } from './pages';
import { parsePath } from './routes';

const section = parsePath(window.location.pathname).path.split('/')[1];
// Wait for the assessment before rendering, so the pre-rendered page is not replaced by a placeholder.
const load = section === 'assessment' ? import('./pages/Assessment').then((m) => m.default)
  : section === 'insights' ? import('./pages/Insights').then((m) => m.default) : Promise.resolve(PAGES[section] ?? PAGES['']);
load.then((Page) => ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App Page={Page} pathname={window.location.pathname} /></React.StrictMode>));
