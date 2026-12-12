/* Pequena cena de inverno para o pé dos painéis (entrar e cadastros):
 * colinas, pinheiros com neve, uma casinha acesa, poste de luz e cerca.
 * tom: 'noite' (painel azul) | 'verde' (painel da instituição) */
import { useId } from 'react';
import './VilaNatalina.css';

function Pinheiro({ x, base, s, cor }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <rect x="-3" y="-8" width="6" height="9" fill="#3B2618" />
      <path d="M0 -72 L16 -46 H8 L22 -26 H12 L27 -6 H-27 L-12 -26 H-22 L-8 -46 H-16 Z" fill={cor} />
      <path d="M0 -72 L16 -46 H8 L22 -26 H12 L27 -6 H0 Z" fill="rgba(0,0,0,.22)" />
      <path d="M0 -72 L8 -59 L3 -60 L0 -56 L-3 -60 L-8 -59 Z" fill="#F4F7FC" />
      <path d="M-16 -46 q8 -4 16 0 q8 -4 16 0 l-2 3 q-6 -2 -14 0 q-8 -2 -14 0 Z" fill="#F4F7FC" opacity="0.92" />
      <path d="M-22 -26 q11 -5 22 0 q11 -5 22 0 l-2 3 q-9 -3 -20 0 q-11 -3 -20 0 Z" fill="#F4F7FC" opacity="0.92" />
    </g>
  );
}

export function CenaInverno({ tom = 'noite' }) {
  const id = useId().replace(/:/g, '');
  const pinho = tom === 'verde' ? '#0B3524' : '#123F2A';
  const colina = tom === 'verde' ? 'rgba(255,255,255,.10)' : 'rgba(150,180,230,.16)';
  // casinha
  const cx = 262;
  const base = 146;
  const w = 58;
  const h = 40;
  const topo = base - h;
  const cume = topo - 26;
  return (
    <svg className="deco auth__cena" viewBox="0 0 420 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <pattern id={`t${id}`} width="8" height="5.5" patternUnits="userSpaceOnUse">
          <path d="M0 5.5 a4 4 0 0 1 8 0" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth="0.8" />
        </pattern>
        <radialGradient id={`l${id}`}>
          <stop offset="0" stopColor="#FFE3A3" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFE3A3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`n${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCE6F2" />
        </linearGradient>
      </defs>

      {/* colinas ao fundo */}
      <path d="M0 118 Q90 86 190 112 T420 98 V170 H0Z" fill={colina} />
      <path d="M0 134 Q130 110 260 130 T420 122 V170 H0Z" fill={colina} />

      <Pinheiro x={34} base={150} s={1.05} cor={pinho} />
      <Pinheiro x={70} base={152} s={0.7} cor={pinho} />

      {/* poste de luz */}
      <circle cx="176" cy="96" r="22" fill={`url(#l${id})`} />
      <rect x="174.6" y="98" width="2.8" height="52" fill="#1A2740" />
      <rect x="171" y="89" width="10" height="11" rx="2" fill="#FFE3A3" stroke="#1A2740" strokeWidth="1.6" />
      <path d="M169 89 h14 l-3 -4 h-8 Z" fill="#1A2740" />
      <path d="M169 84.5 h14" stroke="#F4F7FC" strokeWidth="2.4" strokeLinecap="round" />

      {/* casinha */}
      <rect x={cx + w * 0.66} y={cume + 8} width="9" height="22" fill="#6B3F2E" />
      <path d={`M${cx + w * 0.66 - 2} ${cume + 8} q6.5 -5 13 0 Z`} fill="#F4F7FC" />
      <rect x={cx} y={topo} width={w} height={h + 10} fill="#EFE3CF" />
      <rect x={cx + w / 2} y={topo} width={w / 2} height={h + 10} fill="rgba(0,0,0,.08)" />
      <path d={`M${cx - 8} ${topo + 2} L${cx + w / 2} ${cume} L${cx + w + 8} ${topo + 2} Z`} fill="#6E1E2E" />
      <path d={`M${cx - 8} ${topo + 2} L${cx + w / 2} ${cume} L${cx + w + 8} ${topo + 2} Z`} fill={`url(#t${id})`} />
      <path d={`M${cx - 10} ${topo + 1} L${cx + w / 2} ${cume - 3} L${cx + w + 10} ${topo + 1}`} fill="none" stroke="#F4F7FC" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx={cx - 5 + i * ((w + 10) / 7)} cy={topo + 5} r="1.3" fill={['#E04A5F', '#F2B544', '#4FA26A', '#6FA8F0'][i % 4]} />
      ))}
      <rect x={cx + 6} y={topo + 12} width="20" height="20" fill="#FFE3A3" opacity="0.3" />
      <path d={`M${cx + 9} ${topo + 30} V${topo + 20} a6 6 0 0 1 12 0 V${topo + 30} Z`} fill="#FFD27A" stroke="#FBF4E6" strokeWidth="1.6" />
      <path d={`M${cx + 15} ${topo + 14} V${topo + 30} M${cx + 9} ${topo + 23} H${cx + 21}`} stroke="#FBF4E6" strokeWidth="1" />
      <path d={`M${cx + 34} ${base} V${base - 18} a7 7 0 0 1 14 0 V${base} Z`} fill="#1F4B3A" />
      <circle cx={cx + 41} cy={base - 16} r="3.4" fill="none" stroke="#2E8B57" strokeWidth="1.8" />
      <circle cx={cx + 41} cy={base - 13} r="1" fill="#E04A5F" />

      <Pinheiro x={356} base={152} s={1.15} cor={pinho} />
      <Pinheiro x={396} base={154} s={0.75} cor={pinho} />

      {/* chão de neve e cerca */}
      <path d="M0 146 Q120 136 240 144 T420 140 V170 H0Z" fill={`url(#n${id})`} />
      <path d="M0 158 Q160 150 300 158 T420 156 V170 H0Z" fill="#FFFFFF" />
      <g stroke="#8A6A4E" strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
        <path d="M196 152 H244" />
        {[198, 210, 222, 234, 244].map((x) => (
          <path key={x} d={`M${x} 156 V143`} />
        ))}
      </g>
    </svg>
  );
}
