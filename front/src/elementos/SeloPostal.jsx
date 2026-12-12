/* =====================================================================
 * SELO POSTAL · CATÁLOGO EDITÁVEL
 * Selo serrilhado que fica no canto de cada cartinha.
 * O modelo vem de site.config.js → elementos.selo
 * Para criar um novo: adicione um desenho (viewBox 0 0 40 40) no CATALOGO.
 * ===================================================================== */
import { useId } from 'react';
import { siteConfig } from '../config/site.config';

const CATALOGO_SELOS = {
  estrela: () => (
    <>
      <path d="M20 6 L23.6 14.2 L32.5 15 L25.8 21 L27.8 29.8 L20 25.2 L12.2 29.8 L14.2 21 L7.5 15 L16.4 14.2 Z" fill="var(--dourado)" stroke="#B8861F" strokeWidth="0.8" />
      <circle cx="20" cy="18.5" r="2.2" fill="#FFF3CF" />
    </>
  ),
  pinheiro: () => (
    <>
      <path d="M20 5 L28 15 H24 L31 24 H25 L33 32 H7 L15 24 H9 L16 15 H12 Z" fill="var(--verde)" />
      <rect x="18" y="32" width="4" height="4" fill="#7A4A28" />
      <circle cx="20" cy="5" r="2" fill="var(--dourado)" />
      <circle cx="16" cy="22" r="1.4" fill="var(--vermelho)" />
      <circle cx="24" cy="27" r="1.4" fill="var(--dourado)" />
      <circle cx="22" cy="16" r="1.2" fill="var(--vermelho)" />
    </>
  ),
  sino: () => (
    <>
      <path d="M11 28 C11 16 14 9 20 9 C26 9 29 16 29 28 L31 31 H9 Z" fill="var(--dourado)" stroke="#B8861F" strokeWidth="0.9" />
      <circle cx="20" cy="33" r="2.6" fill="#B8861F" />
      <path d="M14 13 C16 10 20 9 22 10" stroke="#FFF3CF" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M13 8 Q20 4 27 8" stroke="var(--vermelho)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </>
  ),
};

export function SeloPostal({ modelo = siteConfig.elementos.selo, largura = 54, valor = 'NATAL', className = '' }) {
  const id = useId().replace(/:/g, '');
  const Desenho = CATALOGO_SELOS[modelo] || CATALOGO_SELOS.estrela;
  const furos = [];
  for (let x = 3; x <= 51; x += 6) {
    furos.push([x, 0], [x, 64]);
  }
  for (let y = 3; y <= 61; y += 6) {
    furos.push([0, y], [54, y]);
  }
  return (
    <svg width={largura} height={(largura * 64) / 54} viewBox="0 0 54 64" className={`selo-postal ${className}`} aria-hidden="true">
      <defs>
        <mask id={`m${id}`}>
          <rect width="54" height="64" fill="#fff" />
          {furos.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.4" fill="#000" />
          ))}
        </mask>
      </defs>
      <g mask={`url(#m${id})`}>
        <rect width="54" height="64" fill="var(--selo-fundo)" />
        <rect x="5" y="5" width="44" height="54" fill="none" stroke="var(--selo-borda)" strokeWidth="1.2" />
      </g>
      <g transform="translate(7 6)">
        <Desenho />
      </g>
      <text x="27" y="54" textAnchor="middle" fontSize="7" fontWeight="700" letterSpacing="1" fill="var(--selo-borda)" fontFamily="var(--fonte-texto)">
        {valor}
      </text>
    </svg>
  );
}

export { CATALOGO_SELOS };
