import { useState } from 'react';
import { useService, useT } from '../lib';
import { useSeen } from './useSeen';

/** Illustration of how sources feed one inventory. It shows no real scan data. */
function Flow() {
  const { t } = useT();
  const { ref, live } = useSeen<HTMLDivElement>();
  const nodes: [string, string][] = [
    [t('Servers', 'Serveurs'), t('TLS endpoints: protocol versions, key exchange and certificates.', 'Points d’accès TLS : versions du protocole, échange de clés et certificats.')],
    [t('Source code', 'Code source'), t('References to cryptographic algorithms in your code. A reference is not proof that the code runs.', 'Références à des algorithmes cryptographiques dans votre code. Une référence ne prouve pas que le code est exécuté.')],
    [t('Libraries', 'Bibliothèques'), t('Dependencies and cryptographic libraries your applications use.', 'Dépendances et bibliothèques cryptographiques utilisées par vos applications.')],
    [t('OT devices', 'Équipements TO'), t('Operational technology devices, in plans that include the OT module.', 'Équipements de technologie opérationnelle, dans les forfaits qui comprennent le module TO.')],
    [t('Traffic', 'Trafic réseau'), t('Analysis of captured traffic (PCAP), in plans that include the OT module.', 'Analyse du trafic capturé (PCAP), dans les forfaits qui comprennent le module TO.')],
    [t('Certificates', 'Certificats'), t('Certificates, their algorithms and key sizes.', 'Les certificats, leurs algorithmes et la taille de leurs clés.')],
  ];
  const [active, setActive] = useState(0);
  const at = (i: number) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + 37 * Math.cos(angle), y: 50 + 39 * Math.sin(angle) };
  };
  return (
    <div ref={ref} className={live ? '' : 'paused'}>
      <div className="relative mx-auto aspect-square w-full max-w-md" role="group" aria-label={t('Illustration: several sources combined into one cryptographic bill of materials', 'Illustration : plusieurs sources regroupées dans un seul inventaire cryptographique')}>
        <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full">
          {nodes.map(([name], i) => {
            const p = at(i);
            return (
              <g key={name}>
                <line x1="50" y1="50" x2={p.x} y2={p.y} stroke={active === i ? '#5eead4' : '#334155'} strokeWidth="0.4" />
                {[0, 1.2].map((delay) => <circle key={delay} className="packet" cx="50" cy="50" r="0.9" fill="#5eead4" style={{ '--dx': `${p.x - 50}px`, '--dy': `${p.y - 50}px`, animationDelay: `${delay + i * 0.35}s` } as React.CSSProperties} />)}
              </g>
            );
          })}
          <circle cx="50" cy="50" r="14" fill="#0f766e" />
          <text x="50" y="50" textAnchor="middle" fontSize="5" fontWeight="700" fill="#fff">CBOM</text>
          <text x="50" y="55.5" textAnchor="middle" fontSize="3" fill="#ccfbf1">CycloneDX</text>
        </svg>
        {nodes.map(([name], i) => {
          const p = at(i);
          return (
            <button key={name} type="button" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-pressed={active === i} aria-describedby="cbom-note" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
              className={`absolute w-[27%] -translate-x-1/2 -translate-y-1/2 rounded-full border px-1 py-2 text-xs font-semibold leading-tight ${active === i ? 'border-teal-300 bg-teal-300 text-slate-950' : 'border-teal-700 bg-slate-900 text-slate-100'}`}>{name}</button>
          );
        })}
      </div>
      <p id="cbom-note" aria-live="polite" className="mx-auto mt-3 min-h-[5.5rem] max-w-md rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-sm text-slate-200"><b className="text-teal-300">{nodes[active][0]}.</b> {nodes[active][1]}</p>
    </div>
  );
}

export default function Hero() {
  const { t, to } = useT();
  const online = useService();
  return (
    <section className="hero text-white">
      <div className="wrap grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-300">{t('Post-quantum migration readiness', 'Préparation à la migration post-quantique')}</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl xl:text-6xl">{t('See your cryptography. Migrate before the deadline.', 'Cartographiez votre cryptographie. Migrez avant l’échéance.')}</h1>
          <p className="mt-5 text-lg text-slate-300">{t('From discovery and inventory to a supplier register, a roadmap and progress reports: one place to run your post-quantum migration, on your own servers if you need to.', 'Découverte, inventaire, suivi des fournisseurs, feuille de route et rapports d’avancement : pilotez toute votre migration post-quantique au même endroit, au besoin sur vos propres serveurs.')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className="btn-primary !bg-teal-300 !text-slate-950 hover:!bg-teal-200" href={to('/assessment/')}>{t('Start the free assessment', 'Faire l’évaluation gratuite')}</a>
            <a className="btn-secondary !border-slate-300 !bg-white !text-ink" href={to('/demo/')}>{t('Book a demo', 'Réserver une démo')}</a>
            <a className="btn-secondary !border-slate-500 !bg-transparent !text-white" href={to('/upgrade/')}>{t('See plans', 'Voir les forfaits')}</a>
            {online && <a className="btn-secondary !border-slate-500 !bg-transparent !text-white" href={to('/scan/')}>{t('Try 5 Free Scans', 'Profiter de 5 analyses gratuites')}</a>}
          </div>
        </div>
        <Flow />
      </div>
    </section>
  );
}
