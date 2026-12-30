import { useState } from 'react';
import { useT } from '../lib';
import { useSeen } from './useSeen';

/** Mosca's theorem as recalled in NIST IR 8547, on invented assets. The wave cut-offs are this example's own. */
export default function Mosca() {
  const { t } = useT();
  const [z, setZ] = useState(10);
  const { ref, seen } = useSeen<HTMLDivElement>();
  const assets: [string, number, number][] = [
    [t('Health records archive', 'Archives de dossiers de santé'), 20, 4],
    [t('Engineering designs', 'Plans d’ingénierie'), 12, 5],
    [t('Partner VPN', 'RPV des partenaires'), 8, 4],
    [t('Public website', 'Site Web public'), 1, 2],
  ];
  const waves = [t('Wave 1: start now', 'Vague 1 : commencer maintenant'), t('Wave 2: next', 'Vague 2 : ensuite'), t('Wave 3: with normal renewal', 'Vague 3 : au renouvellement normal')];
  const waveOf = (x: number, y: number) => (x + y - z >= 5 ? 0 : x + y > z ? 1 : 2);
  return (
    <div ref={ref} className="card space-y-4">
      <p className="example">{t('Illustrative example: invented assets and wave cut-offs.', 'Exemple illustratif : actifs et seuils de vagues fictifs.')}</p>
      <p>{t('Add X, the years your data must stay secret, to Y, the years your migration will take. If X + Y is greater than Z, the years until a computer can break today’s public-key cryptography, you are already late for that asset.', 'Additionnez X, le nombre d’années pendant lesquelles vos données doivent rester secrètes, et Y, la durée de votre migration. Si X + Y dépasse Z, le nombre d’années avant qu’un ordinateur puisse casser la cryptographie à clé publique actuelle, vous êtes déjà en retard pour cet actif.')}</p>
      <label className="block text-sm font-semibold">{t(`Your assumption for Z: ${z} years. Nobody knows this number.`, `Votre hypothèse pour Z : ${z} ans. Personne ne connaît ce chiffre.`)}
        <input type="range" min="3" max="25" value={z} onChange={(e) => setZ(Number(e.target.value))} className="mt-2 block w-full max-w-sm accent-teal-700" />
      </label>
      <div className="grid gap-3 md:grid-cols-3">
        {waves.map((title, wave) => (
          <section key={title} className="rounded-xl border border-slate-200 bg-paper p-3">
            <h3 className="text-sm font-bold">{title}</h3>
            <ul className="mt-2 min-h-[9rem] space-y-2">
              {assets.filter(([, x, y]) => waveOf(x, y) === wave).map(([name, x, y], i) => (
                <li key={name} className={`rounded-lg border-l-4 bg-white p-2 text-sm shadow-sm ${['border-red-700', 'border-amber-500', 'border-teal-700'][wave]} ${seen ? 'arrive' : ''}`} style={{ animationDelay: `${i * 120}ms` }}>
                  <b className="block">{name}</b><span className="tabular-nums text-slate-600">X {x} + Y {y} = {x + y} {x + y > z ? '>' : '≤'} Z {z}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
