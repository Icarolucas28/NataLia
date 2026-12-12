/* =====================================================================
 * ENFEITE DE CANTO · CATÁLOGO EDITÁVEL
 * Fica no canto dos cards de destaque. Regra do projeto: no máximo um
 * ou dois por card e sempre longe dos textos.
 * Padrão em site.config.js → elementos.enfeiteCard
 * ===================================================================== */
import { siteConfig } from '../config/site.config';

const folhaAzevinho =
  'M0 0 C6 -4 10 -2 12 -6 C14 -2 18 -3 20 -7 C21 -2 25 0 28 -2 C26 3 28 6 32 8 C26 9 24 12 22 16 C19 12 15 13 12 16 C11 11 7 10 2 11 C5 7 3 3 0 0Z';

const CATALOGO_ENFEITES = {
  azevinho: ({ tamanho }) => (
    <svg width={tamanho} height={tamanho * 0.75} viewBox="0 0 80 60" aria-hidden="true">
      <path d={folhaAzevinho} transform="translate(6 26) rotate(-18) scale(1.15)" fill="#1E8A62" />
      <path d={folhaAzevinho} transform="translate(74 30) rotate(200) scale(1.15)" fill="var(--verde)" />
      <path d="M12 22 L40 30" stroke="#0F4D37" strokeWidth="1" opacity="0.5" />
      <circle cx="40" cy="28" r="6" fill="var(--vermelho)" />
      <circle cx="48" cy="34" r="5.5" fill="var(--vermelho-escuro)" />
      <circle cx="35" cy="36" r="5" fill="var(--vermelho)" />
      <circle cx="38" cy="26" r="1.6" fill="#fff" opacity="0.6" />
    </svg>
  ),
  bolas: ({ tamanho }) => (
    <svg width={tamanho} height={tamanho * 1.1} viewBox="0 0 80 88" aria-hidden="true" className="enfeite-bolas">
      {[
        [16, 30, 'var(--vermelho)'],
        [40, 52, 'var(--dourado)'],
        [62, 22, 'var(--verde)'],
      ].map(([x, y, cor], i) => (
        <g key={i} className="enfeite-bolas__bola" style={{ transformOrigin: `${x}px 0px`, animationDelay: `${i * 0.6}s` }}>
          <line x1={x} y1="0" x2={x} y2={y} stroke="rgba(255,255,255,.45)" strokeWidth="1" />
          <rect x={x - 3} y={y - 1} width="6" height="5" rx="1" fill="#C9A64A" />
          <circle cx={x} cy={y + 12} r="10" fill={cor} />
          <ellipse cx={x - 3.5} cy={y + 8} rx="3" ry="2" fill="#fff" opacity="0.45" />
        </g>
      ))}
    </svg>
  ),
  laco: ({ tamanho }) => (
    <svg width={tamanho} height={tamanho * 0.8} viewBox="0 0 80 64" aria-hidden="true">
      <path d="M40 26 C22 6 6 14 12 26 C16 34 30 32 40 26Z" fill="var(--vermelho)" />
      <path d="M40 26 C58 6 74 14 68 26 C64 34 50 32 40 26Z" fill="var(--vermelho)" />
      <path d="M40 26 C26 14 16 18 18 24" stroke="var(--vermelho-escuro)" strokeWidth="2" fill="none" />
      <path d="M40 26 C54 14 64 18 62 24" stroke="var(--vermelho-escuro)" strokeWidth="2" fill="none" />
      <path d="M36 28 L26 58 L33 54 L38 60 L40 30Z" fill="var(--vermelho-escuro)" />
      <path d="M44 28 L54 58 L47 54 L42 60 L40 30Z" fill="var(--vermelho)" />
      <rect x="34" y="20" width="12" height="12" rx="4" fill="var(--vermelho-escuro)" />
    </svg>
  ),
  nenhum: () => null,
};

export function EnfeiteCard({ tipo = siteConfig.elementos.enfeiteCard, tamanho = 72, posicao = 'canto-sup-dir', className = '' }) {
  const Desenho = CATALOGO_ENFEITES[tipo];
  if (!Desenho || tipo === 'nenhum') return null;
  return (
    <span className={`deco enfeite enfeite--${posicao} ${className}`}>
      <Desenho tamanho={tamanho} />
    </span>
  );
}

export { CATALOGO_ENFEITES };
