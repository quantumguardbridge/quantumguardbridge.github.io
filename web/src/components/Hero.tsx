import { motion, useReducedMotion } from 'framer-motion';
import { useService, useT } from '../lib';

/** Illustration of the product's flow. It shows no real scan data. */
function Orbit({ label, nodes }: { label: string; nodes: string[] }) {
  const still = useReducedMotion();
  const points = nodes.map((name, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return { name, x: 240 + 170 * Math.cos(angle), y: 210 + 150 * Math.sin(angle) };
  });
  return (
    <svg viewBox="0 0 480 420" role="img" aria-label={label} className="h-auto w-full">
      <ellipse cx="240" cy="210" rx="170" ry="150" fill="none" stroke="#334155" strokeDasharray="3 7" />
      {points.map((p, i) => (
        <g key={p.name}>
          <line x1="240" y1="210" x2={p.x} y2={p.y} stroke="#334155" />
          {!still && <motion.circle r="4" fill="#5eead4" initial={{ cx: p.x, cy: p.y, opacity: 0 }} animate={{ cx: [p.x, 240], cy: [p.y, 210], opacity: [0, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }} />}
          <rect x={p.x - 52} y={p.y - 18} width="104" height="36" rx="18" fill="#0f172a" stroke="#5eead4" />
          <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fill="#e2e8f0">{p.name}</text>
        </g>
      ))}
      <circle cx="240" cy="210" r="62" fill="#0f766e" />
      <text x="240" y="206" textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">CBOM</text>
      <text x="240" y="226" textAnchor="middle" fontSize="11" fill="#ccfbf1">CycloneDX</text>
    </svg>
  );
}

export default function Hero() {
  const { t, to } = useT();
  const online = useService();
  return (
    <section className="bg-slate-950 text-white">
      <div className="wrap grid items-center gap-8 py-16 lg:grid-cols-2">
        <div>
          <h1 className=" text-4xl font-bold leading-tight sm:text-6xl">{t('See your cryptography. Migrate before the deadline.', 'Cartographiez votre cryptographie. Migrez avant l’échéance.')}</h1>
          <p className="mt-5 text-lg text-slate-300">{t('From discovery and inventory to a supplier register, a roadmap and progress reports: one place to run your post-quantum migration, on your own servers if you need to.', 'Découverte, inventaire, suivi des fournisseurs, feuille de route et rapports d’avancement : pilotez toute votre migration post-quantique au même endroit, au besoin sur vos propres serveurs.')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className="btn-primary !bg-teal-500 !text-slate-950 hover:!bg-teal-400" href={to('/assessment/')}>{t('Start the free assessment', 'Faire l’évaluation gratuite')}</a>
            <a className="btn-secondary !border-slate-300 !bg-white !text-ink" href={to('/demo/')}>{t('Book a demo', 'Réserver une démo')}</a>
            <a className="btn-secondary !border-slate-600 !bg-transparent !text-white" href={to('/upgrade/')}>{t('See plans', 'Voir les forfaits')}</a>
            {online && <a className="btn-secondary !border-slate-600 !bg-transparent !text-white" href={to('/scan/')}>{t('Try 5 Free Scans', 'Profiter de 5 analyses gratuites')}</a>}
          </div>
        </div>
        <Orbit label={t('Illustration: scan results from several sources combined into one cryptographic bill of materials', 'Illustration : les résultats de plusieurs sources regroupés dans un seul inventaire cryptographique')}
          nodes={[t('Servers', 'Serveurs'), t('Source code', 'Code source'), t('Libraries', 'Bibliothèques'), t('OT devices', 'Équipements TO'), t('Traffic', 'Trafic réseau'), t('Certificates', 'Certificats')]} />
      </div>
    </section>
  );
}
