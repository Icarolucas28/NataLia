/* Carimbo postal redondo com texto em volta e data no centro.
 * texto: escrito em círculo · centro: texto grande do meio */
import { useId } from 'react';
import { siteConfig } from '../config/site.config';

export function Carimbo({
  texto = `${siteConfig.campanha.cidade.split(',')[0].toUpperCase()} · NATAL ${siteConfig.campanha.ano} ·`,
  centro,
  tamanho = 84,
  cor = 'var(--carimbo)',
  ondas = true,
  className = '',
}) {
  const id = useId().replace(/:/g, '');
  const dataHoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '').toUpperCase();
  return (
    <svg
      width={ondas ? tamanho * 1.7 : tamanho}
      height={tamanho}
      viewBox={ondas ? '0 0 170 100' : '0 0 100 100'}
      className={`carimbo ${className}`}
      aria-hidden="true"
      style={{ color: cor }}
    >
      <defs>
        <path id={`c${id}`} d="M50 50 m-34 0 a34 34 0 1 1 68 0 a34 34 0 1 1 -68 0" />
      </defs>
      <g fill="none" stroke="currentColor" opacity="0.85">
        <circle cx="50" cy="50" r="46" strokeWidth="2.4" />
        <circle cx="50" cy="50" r="27" strokeWidth="1.4" />
        {ondas && (
          <g strokeWidth="2.2">
            {[34, 44, 54, 64].map((y) => (
              <path key={y} d={`M100 ${y} q8 -5 16 0 t16 0 t16 0 t16 0`} />
            ))}
          </g>
        )}
      </g>
      <text fontSize="9.5" fontWeight="700" letterSpacing="1.4" fill="currentColor" fontFamily="var(--fonte-texto)" opacity="0.9">
        <textPath href={`#c${id}`}>{texto}</textPath>
      </text>
      <text x="50" y="55" textAnchor="middle" fontSize={centro && centro.length > 6 ? 10 : 13} fontWeight="800" fill="currentColor" fontFamily="var(--fonte-texto)" opacity="0.9">
        {centro || dataHoje}
      </text>
    </svg>
  );
}
