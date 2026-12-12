/* Guirlanda com laço e sino, usada ao lado do logo.
 * Tamanho em px. O sino balança no hover (elementos.sinoBalanca). */
import { siteConfig } from '../config/site.config';

export function Guirlanda({ tamanho = 44 }) {
  const folhas = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden="true" className="guirlanda">
      <circle cx="32" cy="32" r="21" fill="none" stroke="#0F4D37" strokeWidth="9" />
      {folhas.map((a, i) => {
        const x = 32 + Math.cos(a) * 21;
        const y = 32 + Math.sin(a) * 21;
        const graus = (a * 180) / Math.PI + 90;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${graus})`}>
            <ellipse rx="3.6" ry="7" fill={i % 2 ? 'var(--verde)' : '#1E8A62'} transform="rotate(35)" />
            <ellipse rx="3.2" ry="6" fill={i % 2 ? '#1E8A62' : 'var(--verde)'} transform="rotate(-35)" />
          </g>
        );
      })}
      {[0.4, 1.5, 2.6, 3.9, 5.1].map((a, i) => (
        <circle key={i} cx={32 + Math.cos(a) * 21} cy={32 + Math.sin(a) * 21} r="2.6" fill={i % 2 ? 'var(--dourado)' : 'var(--vermelho)'} />
      ))}
      {/* laço */}
      <g transform="translate(32 53)">
        <path d="M0 0 C-10 -8 -14 2 -4 4 Z M0 0 C10 -8 14 2 4 4 Z" fill="var(--vermelho)" />
        <path d="M-2 2 L-6 11 M2 2 L6 11" stroke="var(--vermelho)" strokeWidth="2.6" strokeLinecap="round" />
        <circle r="2.6" fill="var(--vermelho-escuro)" />
      </g>
      {/* sino */}
      <g className={siteConfig.elementos.sinoBalanca ? 'sino-balanca' : undefined} style={{ transformOrigin: '32px 13px' }}>
        <path d="M32 13v6" stroke="#B8861F" strokeWidth="1.4" />
        <path d="M25 33c0-8 3-13 7-13s7 5 7 13l2 3H23l2-3Z" fill="var(--dourado)" stroke="#B8861F" strokeWidth="1" />
        <circle cx="32" cy="37.5" r="2" fill="#B8861F" />
      </g>
    </svg>
  );
}
