import type { ComponentType } from 'react';
import About from './pages/About';
import Contact from './pages/Contact';
import Demo from './pages/Demo';
import Home from './pages/Home';
import Privacy from './pages/Privacy';
import Scan from './pages/Scan';
import Upgrade from './pages/Upgrade';

/** Every page but the assessment (chart library) and insights (article bodies), which are loaded on their own. */
export const PAGES: Record<string, ComponentType> = { about: About, contact: Contact, demo: Demo, scan: Scan, upgrade: Upgrade, privacy: Privacy, '': Home };
