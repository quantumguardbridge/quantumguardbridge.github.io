import { R } from '../articles/refs';
import { useT } from '../lib';
import { useSeen } from './useSeen';

const IR = ['NIST IR 8547', R.ir8547.url] as const;
const CCCS = ['ITSM.40.001', R.itsm.url] as const;
const NCSC = ['UK NCSC', 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines'] as const;
const EU = ['EU roadmap (PDF)', 'https://ec.europa.eu/newsroom/dae/redirection/document/117507'] as const;

export default function Deadlines() {
  const { t } = useT();
  const { ref, seen } = useSeen<HTMLOListElement>(0.05);
  const years: [string, (readonly [string, readonly [string, string]])[]][] = [
    ['2027', [[t('US National Security Systems: new acquisitions must be CNSA 2.0 compliant from January 1, unless an exception is noted.', 'Systèmes de sécurité nationale des États-Unis : les nouvelles acquisitions doivent être conformes à CNSA 2.0 dès le 1er janvier, sauf exception indiquée.'), ['NSA CNSA 2.0 FAQ', R.cnsaFaq.url]], [t('Canada: April, annual departmental progress report (yearly from April 2026).', 'Canada : avril, rapport d’avancement annuel des ministères (chaque année depuis avril 2026).'), CCCS]]],
    ['2028', [[t('United Kingdom: finish discovery and assessment.', 'Royaume-Uni : terminer le repérage et l’évaluation.'), NCSC]]],
    ['2030', [
      [t('US federal: TLS 1.3 by January 2.', 'Fédéral américain : TLS 1.3 au plus tard le 2 janvier.'), IR],
      [t('US federal high value and high impact systems: post-quantum key establishment by December 31.', 'Systèmes fédéraux américains de grande valeur ou à incidence élevée : établissement de clés post-quantique au plus tard le 31 décembre.'), IR],
      [t('EU: high-risk use cases migrated by December 31.', 'UE : cas d’usage à risque élevé migrés au plus tard le 31 décembre.'), EU],
      [t('NIST: RSA, ECDSA, EdDSA, DH and ECDH deprecated after 2030.', 'NIST : RSA, ECDSA, EdDSA, DH et ECDH désuets après 2030.'), IR]]],
    ['2031', [
      [t('US federal high value and high impact systems: post-quantum signatures by December 31.', 'Systèmes fédéraux américains de grande valeur ou à incidence élevée : signatures post-quantiques au plus tard le 31 décembre.'), IR],
      [t('Canada: high-priority federal systems migrated by the end of the year.', 'Canada : systèmes fédéraux hautement prioritaires migrés d’ici la fin de l’année.'), CCCS],
      [t('United Kingdom: highest-priority migration complete.', 'Royaume-Uni : migrations les plus prioritaires terminées.'), NCSC]]],
    ['2035', [
      [t('NIST: those algorithms disallowed after 2035.', 'NIST : ces algorithmes interdits après 2035.'), IR],
      [t('Canada: remaining federal systems migrated.', 'Canada : autres systèmes fédéraux migrés.'), CCCS],
      [t('United Kingdom: migration complete.', 'Royaume-Uni : migration terminée.'), NCSC],
      [t('EU: medium-risk use cases done, low-risk as far as feasible.', 'UE : cas à risque moyen terminés, cas à faible risque dans la mesure du possible.'), EU]]],
  ];
  return (
    <>
      <ol ref={ref} className={`deadlines mt-6 ${seen ? 'seen' : ''}`}>
        {years.map(([year, items]) => (
          <li key={year}>
            <h3 className="font-serif text-2xl font-bold text-teal-800">{year}</h3>
            <ul className="mt-2 space-y-3 text-sm">
              {items.map(([what, [name, url]]) => <li key={what}>{what} <a className="whitespace-nowrap font-semibold text-cobalt-600 underline" href={url} target="_blank" rel="noopener noreferrer">{name}<span className="sr-only"> ({year})</span></a></li>)}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-slate-600">{t('On December 3, 2026, NIST said a revised, more aggressive deprecation timeline is coming; it gave no dates.', 'Le 3 décembre 2026, le NIST a annoncé un calendrier de désuétude révisé et plus serré, sans préciser de dates.')} <a className="underline" href={R.nistStatement.url} target="_blank" rel="noopener noreferrer">{t('NIST statement', 'Déclaration du NIST')}</a>. {t('Sources checked December 29, 2026.', 'Sources vérifiées le 29 décembre 2026.')}</p>
    </>
  );
}
