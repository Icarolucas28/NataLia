/* =====================================================================
 * VILA NATALINA · cena de fundo do topo da página inicial
 * Céu, estrelas, bolas penduradas, neve, casinhas com janelas acesas,
 * igrejinha, pinheiros, postes de luz, trenó (opcional) e o mascote.
 * DESEMPENHO: o desenho da vila é estático (pintado uma vez só). Só se
 * mexem camadas leves por cima (neve, estrelas, bolas), via transform/opacity.
 * Cores do céu e das janelas: site.config.js → coresLocais
 * Trenó e neve: site.config.js → elementos
 * Para mudar a vila: edite os arrays CASAS e PINHEIROS abaixo.
 * ===================================================================== */
import { siteConfig } from '../config/site.config';
import { Neve } from './Neve';
import { Mascote } from './Mascote';
import { TrenoNoCeu } from './TrenoNoCeu';
import { usePausarForaDaTela } from '../hooks/usePausarForaDaTela';
import './VilaNatalina.css';

// x = posição horizontal, base = chão, w/h = largura/altura das paredes
// telhado / parede / detalhe (cor das janelinhas e da porta)
const CASAS = [
  { x: 40, base: 226, w: 92, h: 56, telhado: '#6E1E2E', parede: '#EFE3CF', detalhe: '#1F4B3A' },
  { x: 150, base: 226, w: 66, h: 78, telhado: '#8A4A2C', parede: '#E8D6B8', detalhe: '#7A2232' },
  { x: 236, base: 226, w: 112, h: 50, telhado: '#14472F', parede: '#F3EADA', detalhe: '#7A2232' },
  { x: 1010, base: 226, w: 86, h: 60, telhado: '#14472F', parede: '#ECDDC3', detalhe: '#1D3557' },
  { x: 1112, base: 226, w: 64, h: 84, telhado: '#6E1E2E', parede: '#F1E6D3', detalhe: '#1F4B3A' },
  { x: 1196, base: 226, w: 120, h: 54, telhado: '#8A4A2C', parede: '#E9D9BD', detalhe: '#7A2232' },
  { x: 1336, base: 226, w: 70, h: 64, telhado: '#6E1E2E', parede: '#EFE3CF', detalhe: '#1D3557' },
];

// [x, base, escala]
const PINHEIROS = [
  [370, 230, 1.1], [402, 232, 0.8], [470, 228, 1.35], [520, 231, 0.9],
  [720, 228, 1.2], [762, 231, 0.85], [870, 229, 1.45], [930, 232, 0.9], [975, 230, 0.7],
  [18, 234, 0.75], [1420, 232, 0.9],
];

const POSTES = [348, 690, 990];

// Janela em arco: moldura creme, luz quente, venezianas, parapeito com neve
function Janela({ x, y, l = 14, a = 18, detalhe }) {
  return (
    <g>
      <ellipse cx={x + l / 2} cy={y + a / 2} rx={l + 6} ry={a} fill="url(#vila-luz)" />
      <rect x={x - 5} y={y} width="4" height={a} rx="1" fill={detalhe} />
      <rect x={x + l + 1} y={y} width="4" height={a} rx="1" fill={detalhe} />
      <path d={`M${x - 1.5} ${y + a + 1} V${y + l / 2} a${l / 2 + 1.5} ${l / 2 + 1.5} 0 0 1 ${l + 3} 0 V${y + a + 1} Z`} fill="#FBF4E6" />
      <path d={`M${x} ${y + a} V${y + l / 2} a${l / 2} ${l / 2} 0 0 1 ${l} 0 V${y + a} Z`} fill="url(#vila-luz-janela)" />
      <path d={`M${x + l / 2} ${y} V${y + a} M${x} ${y + a * 0.58} H${x + l}`} stroke="#FBF4E6" strokeWidth="1.2" />
      <rect x={x - 3} y={y + a} width={l + 6} height="3" rx="1" fill="#FBF4E6" />
      <path d={`M${x - 3} ${y + a} q${(l + 6) / 2} -3 ${l + 6} 0`} fill="#FFFFFF" />
    </g>
  );
}

function Casa({ x, base, w, h, telhado, parede, detalhe }, indice) {
  const topo = base - h;
  const cume = topo - Math.min(h * 0.62, w * 0.5);
  const beiral = 10;
  const chamineX = x + w * 0.7;
  const chamineTopo = cume + (topo - cume) * 0.12;
  const cx = x + w / 2;

  // luzinhas ao longo do beiral
  const cores = siteConfig.coresLocais.luzesVaral;
  const luzes = [];
  const passos = Math.round(w / 9);
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    luzes.push([x - beiral + 2 + t * (w + beiral * 2 - 4), topo + 6 + Math.sin(t * Math.PI * 3) * 1.2]);
  }

  // janelas do térreo e, se a casa for alta, uma no andar de cima
  const janelas = [];
  if (w >= 70) {
    janelas.push([x + 9, base - 40], [x + w - 23, base - 40]);
  } else {
    janelas.push([x + 8, base - 40]);
  }
  if (h >= 68) janelas.push([cx - 7, topo + 10]);

  const temPorta = w >= 60;
  const portaX = w >= 70 ? cx - 9 : x + w - 26;

  return (
    <g key={indice}>
      {/* chaminé de tijolo */}
      <rect x={chamineX} y={chamineTopo} width="12" height={topo - chamineTopo} fill="#6B3F2E" />
      <path d={`M${chamineX} ${chamineTopo + 7} h12 M${chamineX} ${chamineTopo + 14} h12 M${chamineX + 6} ${chamineTopo + 7} v7`} stroke="#4E2C20" strokeWidth="0.8" />
      <rect x={chamineX - 2} y={chamineTopo - 3} width="16" height="4" rx="1" fill="#4E2C20" />
      <path d={`M${chamineX - 3} ${chamineTopo - 2} q9 -6 18 0 Z`} fill="#F4F7FC" />

      {/* paredes com tábuas e sombra */}
      <rect x={x} y={topo} width={w} height={h + 20} fill={parede} />
      <rect x={x} y={topo} width={w} height={h + 20} fill="url(#vila-tabuas)" />
      <rect x={x} y={topo} width={w} height={h + 20} fill="url(#vila-sombra)" />
      <rect x={x} y={topo} width={w} height="5" fill="rgba(0,0,0,.12)" />

      {/* telhado com telhas, beiral e neve */}
      <path d={`M${x - beiral} ${topo + 3} L${cx} ${cume} L${x + w + beiral} ${topo + 3} Z`} fill={telhado} />
      <path d={`M${x - beiral} ${topo + 3} L${cx} ${cume} L${x + w + beiral} ${topo + 3} Z`} fill="url(#vila-telhas)" />
      <path d={`M${x - beiral} ${topo + 3} H${x + w + beiral}`} stroke="#FBF4E6" strokeWidth="2.4" />
      <path
        d={`M${x - beiral - 2} ${topo + 2} L${cx} ${cume - 3} L${x + w + beiral + 2} ${topo + 2}`}
        fill="none"
        stroke="#F4F7FC"
        strokeWidth="5.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* pingentes de gelo */}
      {Array.from({ length: Math.round(w / 12) }, (_, i) => {
        const ix = x - 4 + (i + 0.5) * ((w + 8) / Math.round(w / 12));
        const comp = 3 + ((i * 7) % 5);
        return <path key={i} d={`M${ix - 1.4} ${topo + 4} L${ix} ${topo + 4 + comp} L${ix + 1.4} ${topo + 4} Z`} fill="#E6F0FA" opacity="0.9" />;
      })}
      {/* luzinhas do beiral */}
      {luzes.map(([lx, ly], i) => (
        <circle key={i} cx={lx} cy={ly} r="1.5" fill={cores[i % cores.length]} />
      ))}

      {/* óculo no frontão */}
      {w >= 80 && (
        <g>
          <circle cx={cx} cy={topo - (topo - cume) * 0.42} r="6.5" fill="#FBF4E6" />
          <circle cx={cx} cy={topo - (topo - cume) * 0.42} r="5" fill="url(#vila-luz-janela)" />
          <path d={`M${cx - 5} ${topo - (topo - cume) * 0.42} h10 M${cx} ${topo - (topo - cume) * 0.42 - 5} v10`} stroke="#FBF4E6" strokeWidth="1" />
        </g>
      )}

      {janelas.map(([jx, jy], i) => (
        <Janela key={i} x={jx} y={jy} detalhe={detalhe} />
      ))}

      {/* porta em arco com guirlanda, lanterna e degrau */}
      {temPorta && (
        <g>
          <path d={`M${portaX - 2} ${base} V${base - 22} a11 11 0 0 1 22 0 V${base} Z`} fill="#FBF4E6" />
          <path d={`M${portaX} ${base} V${base - 22} a9 9 0 0 1 18 0 V${base} Z`} fill={detalhe} />
          <path d={`M${portaX + 6} ${base - 26} V${base} M${portaX + 12} ${base - 26} V${base}`} stroke="rgba(0,0,0,.18)" strokeWidth="0.8" />
          <circle cx={portaX + 9} cy={base - 20} r="4.4" fill="none" stroke="#2E8B57" strokeWidth="2.2" />
          <circle cx={portaX + 9} cy={base - 16} r="1.2" fill="#E04A5F" />
          <circle cx={portaX + 14.5} cy={base - 9} r="0.9" fill="#E8C268" />
          <circle cx={portaX + 24} cy={base - 22} r="9" fill="url(#vila-luz)" />
          <rect x={portaX + 22} y={base - 25} width="4" height="5" rx="1" fill="#FFE3A3" stroke="#3B2A20" strokeWidth="0.8" />
          <rect x={portaX - 4} y={base - 1} width="26" height="4" rx="1" fill="#D9CDB8" />
        </g>
      )}
    </g>
  );
}

function Pinheiro([x, base, s], i) {
  return (
    <g key={i} transform={`translate(${x} ${base}) scale(${s})`}>
      <rect x="-3" y="-8" width="6" height="8" fill="#4A2E1A" />
      <path d="M0 -70 L16 -44 H8 L22 -24 H12 L26 -6 H-26 L-12 -24 H-22 L-8 -44 H-16 Z" fill="#0F4D37" />
      <path d="M0 -70 L16 -44 H8 L22 -24 H12 L26 -6 H-26 L-12 -24 H-22 L-8 -44 H-16 Z" fill="url(#vila-pinheiro)" />
      <path d="M0 -70 L8 -57 L3 -58 L0 -54 L-3 -58 L-8 -57 Z" fill="#F4F7FC" />
      <path d="M-16 -44 q8 -4 16 0 q8 -4 16 0 l-2 3 q-6 -2 -14 0 q-8 -2 -14 0 Z" fill="#F4F7FC" opacity="0.9" />
      <path d="M-22 -24 q11 -5 22 0 q11 -5 22 0 l-2 3 q-9 -3 -20 0 q-11 -3 -20 0 Z" fill="#F4F7FC" opacity="0.9" />
    </g>
  );
}

function Igreja() {
  const x = 580;
  const base = 226;
  return (
    <g>
      <rect x={x} y={base - 66} width="78" height="86" fill="#EADCC3" />
      <rect x={x} y={base - 66} width="78" height="86" fill="url(#vila-tabuas)" />
      <rect x={x} y={base - 66} width="78" height="86" fill="url(#vila-sombra)" />
      <path d={`M${x - 8} ${base - 64} L${x + 39} ${base - 104} L${x + 86} ${base - 64} Z`} fill="#6E1E2E" />
      <path d={`M${x - 8} ${base - 64} L${x + 39} ${base - 104} L${x + 86} ${base - 64} Z`} fill="url(#vila-telhas)" />
      <path d={`M${x - 10} ${base - 65} L${x + 39} ${base - 107} L${x + 88} ${base - 65}`} fill="none" stroke="#F4F7FC" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {/* torre */}
      <rect x={x + 26} y={base - 150} width="26" height="60" fill="#F1E6D3" />
      <rect x={x + 26} y={base - 150} width="26" height="60" fill="url(#vila-tabuas)" />
      <path d={`M${x + 20} ${base - 148} L${x + 39} ${base - 196} L${x + 58} ${base - 148} Z`} fill="#8A4A2C" />
      <path d={`M${x + 20} ${base - 148} L${x + 39} ${base - 196} L${x + 58} ${base - 148} Z`} fill="url(#vila-telhas)" />
      <path d={`M${x + 20} ${base - 148} L${x + 39} ${base - 196} L${x + 58} ${base - 148}`} fill="none" stroke="#F4F7FC" strokeWidth="3.5" strokeLinejoin="round" />
      <path d={`M${x + 39} ${base - 196} v-14 M${x + 33} ${base - 204} h12`} stroke="var(--dourado)" strokeWidth="2.4" strokeLinecap="round" />
      <rect x={x + 33} y={base - 136} width="12" height="16" rx="6" fill="var(--cfg-janelas-acesas, #FFD27A)" />
      <circle cx={x + 39} cy={base - 132} r="3" fill="#B8861F" />
      {/* vitrais e porta */}
      <Janela x={x + 9} y={base - 54} l={13} a={22} detalhe="#1F4B3A" />
      <Janela x={x + 56} y={base - 54} l={13} a={22} detalhe="#1F4B3A" />
      <path d={`M${x + 28} ${base} V${base - 22} a11 11 0 0 1 22 0 V${base} Z`} fill="#FBF4E6" />
      <path d={`M${x + 30} ${base} V${base - 22} a9 9 0 0 1 18 0 V${base} Z`} fill="#5B2A22" />
      <path d={`M${x + 39} ${base - 31} V${base}`} stroke="rgba(0,0,0,.25)" strokeWidth="0.8" />
      <circle cx={x + 39} cy={base - 22} r="4.4" fill="none" stroke="#2E8B57" strokeWidth="2.2" />
      <circle cx={x + 39} cy={base - 18} r="1.2" fill="#E04A5F" />
    </g>
  );
}

function Poste(x, i) {
  return (
    <g key={i}>
      <circle cx={x} cy="150" r="22" fill="url(#vila-luz)" />
      <rect x={x - 1.6} y="152" width="3.2" height="80" fill="#22324F" />
      <rect x={x - 6} y="142" width="12" height="13" rx="2" fill="#FFE3A3" stroke="#22324F" strokeWidth="2" />
      <path d={`M${x - 8} 142 h16 l-3 -5 h-10 Z`} fill="#22324F" />
      <path d={`M${x - 8} 137 h16`} stroke="#F4F7FC" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

// Estrelas: o céu estrelado é um fundo estático (CSS); só algumas cintilam
const CINTILANTES = [
  ['8%', '14%', 2.5, '0s'],
  ['27%', '8%', 2, '1.6s'],
  ['46%', '22%', 2, '3.1s'],
  ['63%', '10%', 2.5, '0.8s'],
  ['86%', '30%', 2, '2.4s'],
  ['38%', '40%', 1.5, '4s'],
];

function Estrelas() {
  return (
    <div className="vila__estrelas" aria-hidden="true">
      {CINTILANTES.map(([left, top, t, delay], i) => (
        <span key={i} style={{ left, top, width: t, height: t, animationDelay: delay }} />
      ))}
    </div>
  );
}

// Bolas penduradas no topo do card (elemento do protótipo)
const BOLAS = [
  { cor: '#D63A4C', fio: 34, x: 0, atraso: '0s' },
  { cor: 'var(--dourado)', fio: 64, x: 42, atraso: '-1.2s' },
  { cor: '#2E9B6A', fio: 26, x: 84, atraso: '-2.1s' },
  { cor: '#EEF2F8', fio: 52, x: 122, atraso: '-0.6s' },
];

function BolasPenduradas() {
  return (
    <div className="vila__bolas" aria-hidden="true">
      {BOLAS.map((b, i) => (
        <span key={i} className="vila__bola" style={{ left: b.x, animationDelay: b.atraso }}>
          <svg width="26" height={b.fio + 26} viewBox={`0 0 26 ${b.fio + 26}`}>
            <line x1="13" y1="0" x2="13" y2={b.fio} stroke="rgba(255,255,255,.45)" strokeWidth="1" />
            <rect x="9.5" y={b.fio - 1} width="7" height="5" rx="1.2" fill="#C9A64A" />
            <circle cx="13" cy={b.fio + 13} r="11" fill={b.cor} />
            <ellipse cx="9" cy={b.fio + 8.5} rx="3.4" ry="2.2" fill="#fff" opacity="0.5" />
          </svg>
        </span>
      ))}
    </div>
  );
}

// Pilha de presentes ao lado da rena
function Presentes() {
  return (
    <svg width="58" height="40" viewBox="0 0 58 40" aria-hidden="true">
      <ellipse cx="29" cy="38" rx="27" ry="2.5" fill="rgba(0,0,0,.16)" />
      <rect x="2" y="16" width="26" height="22" rx="2" fill="var(--vermelho)" />
      <rect x="13" y="16" width="4" height="22" fill="var(--dourado)" />
      <rect x="26" y="22" width="20" height="16" rx="2" fill="#2E9B6A" />
      <rect x="34" y="22" width="4" height="16" fill="#F4F7FC" />
      <rect x="40" y="27" width="16" height="11" rx="2" fill="var(--dourado)" />
      <rect x="46.5" y="27" width="3" height="11" fill="var(--vermelho)" />
      <path d="M15 16 c-6 -8 -12 -2 -6 0 Z M15 16 c6 -8 12 -2 6 0 Z" fill="var(--dourado)" />
      <path d="M36 22 c-4 -6 -9 -1 -4 0 Z M36 22 c4 -6 9 -1 4 0 Z" fill="#F4F7FC" />
    </svg>
  );
}

export function VilaNatalina({ comMascote = true }) {
  const ref = usePausarForaDaTela();
  return (
    <div ref={ref} className="vila deco" aria-hidden="true">
      <Estrelas />
      <BolasPenduradas />
      <Neve quantidade={20} />
      {siteConfig.elementos.trenoNoCeu && <TrenoNoCeu />}
      <svg className="vila__cena" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="vila-sombra" x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#0B1730" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="vila-pinheiro" x1="0" x2="1">
            <stop offset="0.5" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.25" />
          </linearGradient>
          <radialGradient id="vila-luz">
            <stop offset="0" stopColor="#FFE3A3" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFE3A3" stopOpacity="0" />
          </radialGradient>
          <pattern id="vila-telhas" width="9" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 6 a4.5 4.5 0 0 1 9 0" fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="0.9" />
            <path d="M0 5.2 a4.5 4.5 0 0 1 9 0" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="0.6" />
          </pattern>
          <pattern id="vila-tabuas" width="8" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 5.5 H8" stroke="rgba(60,40,20,.09)" strokeWidth="0.8" />
          </pattern>
          <radialGradient id="vila-luz-janela" cx="0.5" cy="0.65" r="0.7">
            <stop offset="0" stopColor="#FFF1C4" />
            <stop offset="0.55" stopColor="var(--cfg-janelas-acesas, #FFD27A)" />
            <stop offset="1" stopColor="#E9A044" />
          </radialGradient>
        </defs>

        {/* colinas ao fundo */}
        <path d="M0 176 Q180 120 400 168 T840 150 T1240 144 T1440 156 V260 H0Z" fill="#2B4A78" opacity="0.6" />
        <path d="M0 196 Q240 150 520 190 T1000 178 T1440 184 V260 H0Z" fill="#3A5D8F" opacity="0.55" />

        {PINHEIROS.slice(0, 4).map(Pinheiro)}
        <Igreja />
        {CASAS.map(Casa)}
        {PINHEIROS.slice(4).map(Pinheiro)}
        {POSTES.map(Poste)}

        {/* chão de neve */}
        <path d="M0 222 Q360 214 720 220 T1440 220 V260 H0Z" fill="#E4ECF7" />
        <path d="M0 240 Q300 226 660 238 T1440 236 V260 H0Z" fill="#F4F7FC" />
        {/* cerquinha */}
        <g stroke="#8A6A4E" strokeWidth="3" strokeLinecap="round" opacity="0.85">
          <path d="M420 238 H560" />
          {[424, 446, 468, 490, 512, 534, 556].map((x) => (
            <path key={x} d={`M${x} 244 V226`} />
          ))}
        </g>
      </svg>
      {comMascote && (
        <>
          <div className="vila__mascote">
            <Mascote tamanho={84} />
          </div>
          {/* personagens extras: estáticos (só a rena principal se mexe) */}
          <div className="vila__extra vila__presentes">
            <Presentes />
          </div>
          <div className="vila__extra vila__boneco">
            <Mascote tipo="boneco" tamanho={74} animado={false} />
          </div>
          <div className="vila__extra vila__rena-2">
            <Mascote tipo="rena" tamanho={56} animado={false} />
          </div>
        </>
      )}
    </div>
  );
}
