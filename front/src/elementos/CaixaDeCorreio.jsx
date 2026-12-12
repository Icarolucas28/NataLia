/* Caixa de correio do Polo Norte (seção de dúvidas).
 * Toda vez que "chave" muda, uma cartinha cai pela fenda.
 * Cor da caixa: --vermelho (paleta do site.config.js) */
import './CaixaDeCorreio.css';

export function CaixaDeCorreio({ chave }) {
  return (
    <div className="caixa-correio" aria-hidden="true">
      <svg viewBox="0 0 200 230" className="caixa-correio__svg">
        {/* cartinha caindo (remonta a cada chave para repetir a animação) */}
        <g key={chave} className="caixa-correio__carta">
          <rect x="78" y="0" width="44" height="30" rx="3" fill="#FFFDF7" stroke="#D9CFB9" />
          <path d="M78 2 L100 18 L122 2" fill="none" stroke="#D9CFB9" />
          <rect x="110" y="4" width="8" height="10" fill="var(--vermelho)" opacity="0.8" />
        </g>
        {/* poste */}
        <rect x="93" y="150" width="14" height="70" fill="#3B2A20" />
        <ellipse cx="100" cy="222" rx="46" ry="6" fill="rgba(0,0,0,.08)" />
        {/* caixa */}
        <path d="M50 150 V84 a50 46 0 0 1 100 0 V150 Z" fill="var(--vermelho)" />
        <path d="M120 150 V84 a50 46 0 0 0 -26 -40 a50 46 0 0 1 56 40 V150 Z" fill="rgba(0,0,0,.12)" />
        <rect x="44" y="146" width="112" height="10" rx="3" fill="var(--vermelho-escuro)" />
        {/* neve no topo */}
        <path d="M52 76 C56 50 78 36 100 36 C122 36 144 50 148 76 C140 70 132 74 126 70 C118 66 110 72 100 68 C90 72 80 64 72 70 C64 74 58 70 52 76 Z" fill="#FFFFFF" />
        {/* fenda e etiqueta */}
        <rect x="70" y="92" width="60" height="7" rx="3.5" fill="#3A0E17" />
        <rect x="72" y="112" width="56" height="22" rx="4" fill="#FFF8E7" />
        <path d="M80 120 H120 M84 126 H116" stroke="#C9BEA7" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
