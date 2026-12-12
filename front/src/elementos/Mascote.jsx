/* =====================================================================
 * MASCOTE · CATÁLOGO EDITÁVEL
 * O mascote escolhido em site.config.js (elementos.mascote) aparece na
 * vila da página inicial, no apadrinhamento confirmado e nas telas vazias.
 *
 * Para criar um mascote novo:
 *   1. Desenhe um SVG com viewBox="0 0 120 120" (pode ser no Figma)
 *   2. Adicione uma entrada no objeto CATALOGO abaixo
 *   3. Coloque o nome da entrada em site.config.js → elementos.mascote
 * ===================================================================== */
import { siteConfig } from '../config/site.config';

function Rena() {
  return (
    <>
      {/* chifres */}
      <g stroke="#6B4423" strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d="M27 27 C25 17 21 11 14 7 M22 16 L15 17 M20 11 C21 7 23 5 26 4" />
        <path d="M33 27 C36 17 41 11 47 8 M39 17 L46 18 M43 12 L44 6" />
      </g>
      {/* rabo e pernas de trás */}
      <ellipse cx="93" cy="63" rx="6" ry="4" fill="#E9C9A0" />
      <rect x="76" y="82" width="7" height="26" rx="3" fill="#8A5530" />
      <rect x="86" y="80" width="7" height="27" rx="3" fill="#7A4A28" />
      <rect x="40" y="82" width="7" height="26" rx="3" fill="#7A4A28" />
      <rect x="50" y="83" width="7" height="25" rx="3" fill="#8A5530" />
      {[40, 50, 76, 86].map((x) => (
        <rect key={x} x={x} y={x === 86 ? 103 : 104} width="7" height="5" rx="1.5" fill="#3E2716" />
      ))}
      {/* corpo */}
      <ellipse cx="66" cy="70" rx="31" ry="18" fill="#A86B3C" />
      <ellipse cx="64" cy="78" rx="21" ry="8" fill="#D9A46E" />
      {/* pescoço e cabeça */}
      <path d="M33 58 C30 48 28 42 28 36 L40 36 C42 44 46 52 50 58 Z" fill="#A86B3C" />
      <ellipse cx="38" cy="30" rx="6.5" ry="3" fill="#8A5530" transform="rotate(-28 38 30)" />
      <ellipse cx="27" cy="38" rx="13" ry="11" fill="#A86B3C" />
      <ellipse cx="17" cy="44" rx="9" ry="6.5" fill="#D9A46E" />
      <circle cx="26" cy="35" r="2.2" fill="#2B1A0E" />
      <circle cx="26.8" cy="34.3" r="0.7" fill="#fff" />
      {/* nariz vermelho brilhando */}
      <circle cx="9" cy="43" r="7" fill="var(--vermelho)" opacity="0.25" className="mascote__brilho" />
      <circle cx="9" cy="43" r="4.6" fill="var(--vermelho)" />
      <circle cx="7.6" cy="41.6" r="1.3" fill="#fff" opacity="0.8" />
      {/* cachecol com sininho */}
      <path d="M30 54 Q40 61 50 55 L51 61 Q40 67 30 60 Z" fill="var(--vermelho)" />
      <path d="M46 59 l4 12 l5 -2 l-3 -11 Z" fill="var(--vermelho-escuro)" />
      <circle cx="40" cy="64" r="3" fill="var(--dourado)" stroke="#B8861F" strokeWidth="0.8" />
    </>
  );
}

function BonecoDeNeve() {
  return (
    <>
      <g stroke="#6B4423" strokeWidth="2.6" strokeLinecap="round">
        <path d="M44 56 L24 44 M30 48 L26 40" />
        <path d="M76 56 L96 46 M90 49 L95 41" />
      </g>
      <circle cx="60" cy="90" r="24" fill="#FFFFFF" />
      <path d="M44 106 a24 24 0 0 0 40 -6 a22 22 0 0 1 -40 6Z" fill="#DCE6F2" />
      <circle cx="60" cy="58" r="17" fill="#FFFFFF" />
      <circle cx="60" cy="31" r="13" fill="#FFFFFF" />
      <path d="M50 38 a13 13 0 0 0 22 -2 a12 12 0 0 1 -22 2Z" fill="#DCE6F2" />
      {/* chapéu */}
      <rect x="48" y="4" width="24" height="17" rx="2" fill="var(--noite)" />
      <rect x="48" y="15" width="24" height="4" fill="var(--vermelho)" />
      <rect x="42" y="20" width="36" height="4.5" rx="2" fill="var(--noite)" />
      {/* rosto */}
      <circle cx="55" cy="29" r="1.8" fill="#1D1D1F" />
      <circle cx="65" cy="29" r="1.8" fill="#1D1D1F" />
      <path d="M60 33 L74 35.5 L60 37 Z" fill="#F08A24" />
      {[52, 56, 60, 64, 68].map((x, i) => (
        <circle key={x} cx={x} cy={39 + (i === 0 || i === 4 ? -1 : 0.6)} r="0.9" fill="#1D1D1F" />
      ))}
      {/* cachecol */}
      <path d="M46 44 Q60 50 74 44 L74 50 Q60 56 46 50 Z" fill="var(--vermelho)" />
      <path d="M66 49 l3 15 l6 -1 l-3 -15 Z" fill="var(--vermelho-escuro)" />
      {/* botões */}
      {[61, 67, 73].map((y) => (
        <circle key={y} cx="60" cy={y + 0} r="2" fill="#1D1D1F" />
      ))}
    </>
  );
}

function Pinguim() {
  return (
    <>
      <ellipse cx="34" cy="74" rx="7" ry="17" fill="#1F2A3C" transform="rotate(18 34 74)" />
      <ellipse cx="86" cy="74" rx="7" ry="17" fill="#1F2A3C" transform="rotate(-18 86 74)" />
      <ellipse cx="60" cy="70" rx="27" ry="36" fill="#1F2A3C" />
      <ellipse cx="60" cy="78" rx="19" ry="27" fill="#FFFFFF" />
      <ellipse cx="60" cy="52" rx="17" ry="13" fill="#FFFFFF" />
      <circle cx="53" cy="49" r="2.4" fill="#1D1D1F" />
      <circle cx="67" cy="49" r="2.4" fill="#1D1D1F" />
      <circle cx="53.8" cy="48.2" r="0.8" fill="#fff" />
      <circle cx="67.8" cy="48.2" r="0.8" fill="#fff" />
      <path d="M55 55 L60 61 L65 55 Q60 52 55 55Z" fill="#F08A24" />
      <ellipse cx="49" cy="57" rx="3" ry="1.8" fill="#F6A9B6" opacity="0.7" />
      <ellipse cx="71" cy="57" rx="3" ry="1.8" fill="#F6A9B6" opacity="0.7" />
      {/* gorro */}
      <path d="M37 40 Q42 8 74 14 Q90 18 90 30 L83 32 Q78 22 66 22 Q50 24 50 40 Z" fill="var(--vermelho)" />
      <rect x="34" y="36" width="52" height="8" rx="4" fill="#FFFFFF" />
      <circle cx="90" cy="30" r="5" fill="#FFFFFF" />
      {/* cachecol */}
      <path d="M38 64 Q60 72 82 64 L82 70 Q60 78 38 70 Z" fill="var(--verde)" />
      <path d="M72 70 l2 14 l6 -1 l-2 -14 Z" fill="var(--verde-escuro)" />
      {/* pés */}
      <ellipse cx="50" cy="106" rx="8" ry="3.5" fill="#F08A24" />
      <ellipse cx="70" cy="106" rx="8" ry="3.5" fill="#F08A24" />
    </>
  );
}

/* ---- CATÁLOGO · adicione novos mascotes aqui ---- */
export const CATALOGO_MASCOTES = {
  rena: { nome: 'Rena', desenho: Rena },
  boneco: { nome: 'Boneco de neve', desenho: BonecoDeNeve },
  pinguim: { nome: 'Pinguim', desenho: Pinguim },
};

export function Mascote({ tipo = siteConfig.elementos.mascote, tamanho = 120, animado = true, className = '' }) {
  const item = CATALOGO_MASCOTES[tipo] || CATALOGO_MASCOTES.rena;
  const Desenho = item.desenho;
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 120 120"
      className={`mascote ${animado ? 'mascote--animado' : ''} ${className}`}
      aria-hidden="true"
    >
      <ellipse cx="62" cy="110" rx="34" ry="4" fill="rgba(0,0,0,.14)" />
      <Desenho />
    </svg>
  );
}
