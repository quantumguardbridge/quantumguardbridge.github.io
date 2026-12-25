import type { ComponentType } from 'react';
import About from './pages/About';
import Contact from './pages/Contact';
import Demo from './pages/Demo';
import Home from './pages/Home';
import Insights from './pages/Insights';
import Privacy from './pages/Privacy';
import Scan from './pages/Scan';
import Upgrade from './pages/Upgrade';

/** Every page but the assessment, which carries the chart library and is loaded on its own. */
export const PAGES: Record<string, ComponentType> = { about: About, contact: Contact, demo: Demo, scan: Scan, upgrade: Upgrade, privacy: Privacy, insights: Insights, '': Home };
