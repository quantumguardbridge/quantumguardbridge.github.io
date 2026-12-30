import { useState } from 'react';
import { useT } from '../lib';
import { useSeen } from './useSeen';

/** TLS 1.3 key exchange before and after RFC 10024. The change is made by the server owner or vendor, not by QGB. */
export default function Hybrid() {
  const { t } = useT();
  const [hybrid, setHybrid] = useState(false);
  const { ref, live } = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={`card space-y-4 ${live ? '' : 'paused'}`}>
      <div role="group" aria-label={t('Key exchange shown', 'Échange de clés affiché')} className="flex flex-wrap gap-2">
        {[t('Today: elliptic curve', 'Aujourd’hui : courbe elliptique'), t('Hybrid: X25519 + ML-KEM-768', 'Hybride : X25519 + ML-KEM-768')].map((label, i) => (
          <button key={label} type="button" className="chip" aria-pressed={hybrid === !!i} onClick={() => setHybrid(!!i)}>{label}</button>
        ))}
      </div>
      <svg viewBox="0 0 320 130" aria-hidden="true" className="mx-auto h-auto w-full max-w-xl">
        {[[8, t('Client', 'Client')], [242, t('Server', 'Serveur')]].map(([x, name]) => <g key={x}><rect x={x} y="40" width="70" height="50" rx="8" fill="#0b1f3a" /><text x={Number(x) + 35} y="69" textAnchor="middle" fontSize="12" fill="#fff">{name}</text></g>)}
        <path className="wire" d="M78 55C130 20 190 20 242 55" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
        <text x="160" y="20" textAnchor="middle" fontSize="11" fill="#1d4ed8">{hybrid ? 'X25519' : 'ECDHE (X25519)'}</text>
        <path className="wire" d="M78 75C130 112 190 112 242 75" fill="none" stroke="#0f766e" strokeWidth="2.5" opacity={hybrid ? 1 : 0} />
        <text x="160" y="122" textAnchor="middle" fontSize="11" fill="#0f766e" opacity={hybrid ? 1 : 0}>ML-KEM-768</text>
        <rect x="100" y="52" width="120" height="26" rx="13" fill={hybrid ? '#0f766e' : '#b45309'} /><text x="160" y="69" textAnchor="middle" fontSize="9.5" fill="#fff">{hybrid ? 'X25519MLKEM768' : 'x25519'}</text>
      </svg>
      <p aria-live="polite">{hybrid
        ? t('Both exchanges run and their secrets are combined, so recorded traffic is not protected by elliptic curves alone. The certificate and its signature stay RSA or ECDSA.', 'Les deux échanges ont lieu et leurs secrets sont combinés : le trafic enregistré n’est plus protégé par les seules courbes elliptiques. Le certificat et sa signature restent RSA ou ECDSA.')
        : t('The shared key comes from an elliptic-curve exchange. A large enough quantum computer could later recover it from recorded traffic. The server’s RSA or ECDSA certificate proves its identity.', 'La clé partagée provient d’un échange sur courbe elliptique. Un ordinateur quantique assez puissant pourrait la retrouver plus tard à partir du trafic enregistré. Le certificat RSA ou ECDSA du serveur prouve son identité.')}</p>
      <p className="text-sm text-slate-600">{t('You or your vendor make this change. The platform’s TLS scan shows what a server negotiates.', 'Ce changement revient à vous ou à votre fournisseur. L’analyse TLS de la plateforme montre ce qu’un serveur négocie.')} <a className="underline" href="https://www.rfc-editor.org/rfc/rfc10024" target="_blank" rel="noopener noreferrer">RFC 10024</a></p>
    </div>
  );
}
