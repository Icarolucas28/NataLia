/* =====================================================================
 * CÉU · nuvens + trenó opcional. O trenó sai de trás de uma nuvem, cruza o céu e some atrás
 * de outra. Ligue/desligue em site.config.js → elementos.trenoNoCeu
 * Cor do trenó: --treno (padrão: dourado)
 * ===================================================================== */
import './TrenoNoCeu.css';

function Nuvem({ className }) {
  return (
    <svg className={`nuvem ${className}`} viewBox="0 0 260 90" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${className}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A6A9C" />
          <stop offset="0.45" stopColor="#2C4A7A" />
          <stop offset="1" stopColor="#223C66" />
        </linearGradient>
      </defs>
      <path
        d="M24 78 C6 78 4 56 22 52 C20 34 44 26 58 38 C64 18 92 10 110 26 C122 6 160 6 170 30 C186 20 212 26 212 46 C234 42 252 58 240 74 C236 80 226 82 216 82 H34 C28 82 26 80 24 78 Z"
        fill={`url(#g-${className})`}
      />
      <path d="M58 38 C64 18 92 10 110 26 C122 6 160 6 170 30" fill="none" stroke="rgba(255,240,210,.35)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Rena({ x, y, nariz }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* pernas de trás e da frente, em galope */}
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M13 23 L6 27 L2 26" />
        <path d="M15 24 L9 30" />
        <path d="M31 23 L38 27 L42 25" />
        <path d="M29 24 L35 31" />
      </g>
      <ellipse cx="22" cy="20" rx="13" ry="6" fill="currentColor" />
      <path d="M8 17 l-5 -3 l3 5z" fill="currentColor" />
      <path d="M31 16 L37 7 L42 9 L35 21 Z" fill="currentColor" />
      <ellipse cx="42" cy="7.5" rx="5.6" ry="3.6" fill="currentColor" transform="rotate(-12 42 7.5)" />
      <ellipse cx="38" cy="4" rx="2.6" ry="1.2" fill="currentColor" transform="rotate(-40 38 4)" />
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M40 4 L37 -3 M38 0 L34 -1 M42 4 L45 -3 M44 0 L47 -1" />
      </g>
      {nariz && <circle cx="47.4" cy="8.6" r="1.9" fill="#FF4D5E" className="treno__nariz" />}
    </g>
  );
}

export function TrenoNoCeu({ comTreno = true }) {
  return (
    <div className="ceu deco" aria-hidden="true">
      {comTreno && (
      <div className="treno">
        <svg viewBox="0 0 250 64" className="treno__svg">
          <g className="treno__corpo">
            {/* rastro de brilho */}
            <g className="treno__rastro" fill="#FFE7A8">
              <circle cx="4" cy="44" r="1.2" />
              <circle cx="12" cy="40" r="1.6" />
              <circle cx="20" cy="46" r="1" />
              <circle cx="26" cy="38" r="1.4" />
            </g>
            <g transform="translate(30 0)">
              {/* saco de presentes e Papai Noel */}
              <circle cx="22" cy="31" r="9" fill="currentColor" />
              <path d="M17 23 q5 -5 10 0" stroke="#FFF3D6" strokeWidth="1.2" fill="none" />
              <path d="M34 39 C34 28 37 22 44 22 C51 22 53 29 53 39 Z" fill="currentColor" />
              <circle cx="45" cy="17" r="5" fill="currentColor" />
              <path d="M40.5 14 L49 5 L51 12 Z" fill="currentColor" />
              <circle cx="51" cy="5" r="2.2" fill="#FFF3D6" />
              <path d="M40 15.5 h10" stroke="#FFF3D6" strokeWidth="1.6" strokeLinecap="round" />
              {/* trenó */}
              <path d="M8 27 C4 22 8 16 14 20 L20 36 H70 L78 28 H84 C82 42 74 48 62 48 H24 C14 48 9 40 8 27 Z" fill="currentColor" />
              <path d="M22 40 H68" stroke="#FFF3D6" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
              <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none">
                <path d="M26 48 V55 M62 48 V55" />
                <path d="M12 55 H76 C84 55 88 51 90 46" />
              </g>
              {/* rédeas */}
              <path d="M52 30 Q90 42 124 30" stroke="currentColor" strokeWidth="0.9" fill="none" opacity="0.8" />
              <path d="M164 26 L178 22" stroke="currentColor" strokeWidth="0.9" opacity="0.8" />
            </g>
            <Rena x={146} y={12} />
            <Rena x={198} y={6} nariz />
          </g>
        </svg>
      </div>
      )}
      <Nuvem className="nuvem--esq" />
      <Nuvem className="nuvem--dir" />
    </div>
  );
}
