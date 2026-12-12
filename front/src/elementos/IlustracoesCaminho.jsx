/* Pequenas ilustrações do "Caminho da cartinha" (página inicial).
 * Uma por passo, na mesma ordem de siteConfig.textos.caminho.passos. */

const Cartinha = () => (
  <svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="16" y="14" width="40" height="52" rx="3" fill="var(--papel-cartinha)" stroke="#D9CFB9" strokeWidth="1.5" transform="rotate(-6 36 40)" />
    <g transform="rotate(-6 36 40)" stroke="#C9BEA7" strokeWidth="1.6" strokeLinecap="round">
      <path d="M22 30h22M22 37h26M22 44h20M22 51h14" />
    </g>
    <path d="M22 24 q4 -4 8 0" stroke="var(--vermelho)" strokeWidth="2" fill="none" transform="rotate(-6 36 40)" />
    <g transform="rotate(38 58 46)">
      <rect x="54" y="20" width="8" height="40" rx="2" fill="var(--dourado)" />
      <path d="M54 60 L58 68 L62 60 Z" fill="#F3D9A8" />
      <path d="M57 65 L58 68 L59 65 Z" fill="#3A3330" />
      <rect x="54" y="20" width="8" height="6" fill="var(--vermelho)" />
    </g>
  </svg>
);

const Cofrinho = () => (
  <svg viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="14" r="8" fill="var(--dourado)" stroke="#B8861F" strokeWidth="1.2" className="caminho__moeda" />
    <path d="M37 14 h6" stroke="#B8861F" strokeWidth="1.6" strokeLinecap="round" />
    <ellipse cx="40" cy="48" rx="25" ry="19" fill="#F4A6B4" />
    <path d="M24 36 l-4 -9 l9 5Z" fill="#E98CA0" />
    <ellipse cx="64" cy="48" rx="6" ry="7" fill="#E98CA0" />
    <circle cx="62.5" cy="46" r="1.3" fill="#9C4A5C" />
    <circle cx="65.5" cy="46" r="1.3" fill="#9C4A5C" />
    <circle cx="52" cy="41" r="2" fill="#3A2A2E" />
    <rect x="33" y="29" width="14" height="3.5" rx="1.7" fill="#9C4A5C" />
    <rect x="26" y="62" width="7" height="9" rx="2" fill="#E98CA0" />
    <rect x="46" y="62" width="7" height="9" rx="2" fill="#E98CA0" />
    <path d="M15 46 q-6 -2 -4 -7" stroke="#E98CA0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M30 40 q-3 6 0 12" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.6" />
  </svg>
);

const Padrinho = () => (
  <svg viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="28" r="12" fill="#E9C9A0" />
    <path d="M28 26 q12 -16 24 0 q-2 -12 -12 -12 q-10 0 -12 12Z" fill="#5B3A2A" />
    <path d="M18 70 q2 -22 22 -22 q20 0 22 22 Z" fill="var(--verde)" />
    <path d="M30 50 q10 8 20 0" stroke="var(--vermelho)" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M56 22 c-4 -6 -12 -2 -8 4 l8 8 l8 -8 c4 -6 -4 -10 -8 -4Z" fill="var(--vermelho)" className="caminho__coracao" />
  </svg>
);

const Presente = () => (
  <svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="16" y="36" width="48" height="32" rx="3" fill="var(--vermelho)" />
    <rect x="13" y="27" width="54" height="12" rx="3" fill="var(--vermelho-escuro)" />
    <rect x="36" y="27" width="8" height="41" fill="var(--dourado)" />
    <path d="M40 27 C30 12 18 18 24 25 C28 30 40 27 40 27 Z M40 27 C50 12 62 18 56 25 C52 30 40 27 40 27 Z" fill="var(--dourado)" stroke="#B8861F" strokeWidth="1" />
    <g fill="var(--dourado)">
      <path d="M10 18 l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1Z" />
      <path d="M68 12 l1.5 3 l3 1 l-3 1 l-1.5 3 l-1.5 -3 l-3 -1 l3 -1Z" />
    </g>
  </svg>
);

export const ILUSTRACOES_CAMINHO = [Cartinha, Cofrinho, Padrinho, Presente];
