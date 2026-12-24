// Hand-drawn SVG diagrams. Illustrations only: they show no real customer or scan data.
export function Architecture({ label }: { label: string }) {
  const box = (x: number, y: number, text: string, fill = '#fff', stroke = '#0f766e') => (
    <g><rect x={x} y={y} width="130" height="42" rx="9" fill={fill} stroke={stroke} strokeWidth="1.5" /><text x={x + 65} y={y + 26} textAnchor="middle" fontSize="12" fill="#111827">{text}</text></g>
  );
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label={label} className="h-auto w-full">
      <g stroke="#94a3b8" strokeWidth="1.5" fill="none"><path d="M140 41H175M140 121H175M140 201H175" /><path d="M175 41V201M175 121H190M320 121H345M410 142V190" /></g>
      {box(10, 20, 'TLS endpoints')}{box(10, 100, 'Source code')}{box(10, 180, 'Dependencies')}
      {box(190, 100, 'Scan engines', '#ecfdf5')}{box(345, 100, 'CycloneDX CBOM', '#eff6ff', '#1d4ed8')}{box(345, 190, 'PQC roadmap', '#eff6ff', '#1d4ed8')}
      <text x="240" y="275" textAnchor="middle" fontSize="11" fill="#475569">{label}</text>
    </svg>
  );
}

export function CbomGraph({ label }: { label: string }) {
  const nodes: [number, number, string, string][] = [[70, 40, 'web-01:443', '#1d4ed8'], [230, 40, 'certificate', '#1d4ed8'], [390, 40, 'RSA-2048', '#b91c1c'], [230, 120, 'X25519MLKEM768', '#0f766e'], [390, 120, 'AES-256-GCM', '#0f766e']];
  return (
    <svg viewBox="0 0 470 160" role="img" aria-label={label} className="h-auto w-full">
      <g stroke="#94a3b8" strokeWidth="1.5"><path d="M122 40H178M282 40H338M90 56L190 112M282 120H338" fill="none" /></g>
      {nodes.map(([x, y, text, color]) => <g key={text}><rect x={x - 58} y={y - 16} width="116" height="32" rx="16" fill="#fff" stroke={color} strokeWidth="1.8" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill="#111827">{text}</text></g>)}
    </svg>
  );
}

export function HndlTimeline({ label, today, record, later }: { label: string; today: string; record: string; later: string }) {
  return (
    <svg viewBox="0 0 470 130" role="img" aria-label={label} className="h-auto w-full">
      <line x1="20" y1="70" x2="450" y2="70" stroke="#111827" strokeWidth="2" />
      {[[40, '2026'], [240, '2030'], [420, '2035']].map(([x, year]) => <g key={year}><circle cx={x} cy="70" r="6" fill="#1d4ed8" /><text x={x} y="95" textAnchor="middle" fontSize="12" fill="#111827">{year}</text></g>)}
      <path d="M40 58C120 8 320 8 420 58" fill="none" stroke="#b91c1c" strokeWidth="1.8" strokeDasharray="5 4" />
      <text x="10" y="115" fontSize="11" fill="#475569">{today}</text>
      <text x="230" y="18" textAnchor="middle" fontSize="11" fill="#b91c1c">{record}</text>
      <text x="462" y="115" textAnchor="end" fontSize="11" fill="#475569">{later}</text>
    </svg>
  );
}
