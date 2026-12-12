/* =====================================================================
 * ÁRVORE DE IMPACTO · cada bolinha é uma cartinha da campanha.
 * Recebe os números reais (total e com padrinho) do GET /campanha/numeros.
 * As acesas são as apadrinhadas; a estrela acende quando passa de 50%.
 * Com muitas cartinhas, a árvore mostra no máximo MAX_BOLINHAS e mantém
 * a proporção de acesas (cada bolinha passa a valer mais de uma cartinha).
 * O pinheiro é desenhado por código: camadas de galhos com pontas
 * caídas e "agulhas" (traços finos), para um visual mais realista.
 * Cores das bolinhas: site.config.js → coresLocais.bolinhasArvore
 * ===================================================================== */
import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../config/site.config';
import './ArvoreImpacto.css';

const CX = 150; // centro horizontal
const TOPO = 34; // ponta da árvore
const CAMADAS = 11;
const MAX_BOLINHAS = 90;

// números "aleatórios" fixos: a árvore é sempre igual
function sorteador(semente) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function montarArvore() {
  const r = sorteador(7);
  const camadas = [];
  for (let k = 0; k < CAMADAS; k++) {
    const base = TOPO + 30 + k * 27.5; // borda de baixo da camada
    const topo = k === 0 ? TOPO : base - 62; // camadas se sobrepõem
    const w = 16 + k * 12.2; // meia largura

    // contorno: lado esquerdo → pontas caídas embaixo → lado direito
    const pontas = Math.round(9 + k * 2.6);
    let d = `M${CX} ${topo} Q${CX - w * 0.32} ${topo + (base - topo) * 0.55} ${CX - w} ${base}`;
    for (let j = 0; j < pontas; j++) {
      const t0 = j / pontas;
      const t1 = (j + 0.5) / pontas;
      const t2 = (j + 1) / pontas;
      const x1 = CX - w + 2 * w * t1;
      const x2 = CX - w + 2 * w * t2;
      // as pontas das laterais caem mais que as do meio
      const lado = Math.abs(t1 - 0.5) * 2;
      const queda = 6 + lado * 8 + r() * 5;
      const recuo = 6 + r() * 6;
      // ponta fina e caída para fora (como as agulhas de um pinheiro)
      const inclina = (t1 - 0.5) * 6;
      d += ` L${(CX - w + 2 * w * t0 + x1) / 2 + inclina * 0.3} ${base + queda * 0.35} L${x1 + inclina} ${base + queda} L${(x1 + x2) / 2} ${base - recuo}`;
    }
    d += ` L${CX + w} ${base} Q${CX + w * 0.32} ${topo + (base - topo) * 0.55} ${CX} ${topo} Z`;

    // agulhas: traços curtos saindo do centro para fora e para baixo
    const agulhas = [];
    const qtd = 6 + k * 3; // poucas agulhas: o desenho fica leve e é pintado uma vez só
    for (let i = 0; i < qtd; i++) {
      const lado = r() < 0.5 ? -1 : 1;
      const prof = 0.35 + r() * 0.6; // 0 = topo da camada, 1 = borda
      const y = topo + (base - topo) * prof;
      const larguraAqui = w * (0.25 + 0.75 * prof);
      const x = CX + lado * r() * larguraAqui * 0.9;
      const comp = 6 + r() * 9;
      const ang = (lado * (0.6 + r() * 0.5));
      agulhas.push({
        x1: x,
        y1: y,
        x2: x + Math.sin(ang) * comp,
        y2: y + Math.cos(ang) * comp * 0.7,
        clara: r() < 0.55,
      });
    }
    // franja: traços finos na borda de baixo, dando o efeito "escovado"
    const franja = Math.round(pontas * 1.3);
    for (let i = 0; i < franja; i++) {
      const t = (i + r() * 0.8) / franja;
      const x = CX - w * 0.98 + 2 * w * 0.98 * t;
      const lado = Math.abs(t - 0.5) * 2;
      const y = base - 6 - r() * 8;
      const comp = 7 + r() * 8 + lado * 4;
      const dir = (t - 0.5) * 1.1;
      agulhas.push({ x1: x, y1: y, x2: x + dir * comp, y2: y + comp, clara: r() < 0.6, franja: true });
    }
    camadas.push({ d, agulhas, base, topo, w });
  }
  return camadas;
}

// Distribui as bolinhas dentro das camadas (mais nas camadas largas)
function posicoes(total, camadas) {
  const r = sorteador(19);
  const pesos = camadas.map((c) => c.w);
  const soma = pesos.reduce((a, b) => a + b, 0);
  const pontos = [];
  camadas.forEach((c, k) => {
    if (k === 0) return;
    const n = Math.round((total * c.w) / (soma - pesos[0]));
    for (let i = 0; i < n && pontos.length < total; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const x = CX - c.w * 0.78 + t * c.w * 1.56 + (r() - 0.5) * 6;
      const y = c.base - 6 - r() * 14 + Math.abs(t - 0.5) * 6;
      pontos.push([x, y]);
    }
  });
  while (pontos.length < total) pontos.push([CX + (r() - 0.5) * 100, 200 + r() * 80]);
  return pontos.slice(0, total);
}

export function ArvoreImpacto({ total: totalReal = 0, acesas: acesasReais = 0 }) {
  const ref = useRef(null);
  const total = Math.min(Math.max(totalReal, 0), MAX_BOLINHAS);
  const acesas = totalReal > 0 ? Math.round((Math.min(acesasReais, totalReal) / totalReal) * total) : 0;
  const [visivel, setVisivel] = useState(false);
  const camadas = useMemo(montarArvore, []);
  const pontos = useMemo(() => posicoes(total, camadas), [total, camadas]);
  const cores = siteConfig.coresLocais.bolinhasArvore;

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setVisivel(true);
      return undefined;
    }
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisivel(true), { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const ordem = useMemo(() => pontos.map((_, i) => i).sort((a, b) => ((a * 37) % 61) - ((b * 37) % 61)), [pontos]);
  const acesasSet = new Set(ordem.slice(0, acesas));
  const estrelaAcesa = visivel && acesas / Math.max(total, 1) >= 0.5;
  const ultima = camadas[camadas.length - 1];

  return (
    <svg ref={ref} viewBox="0 0 300 420" className={`arvore ${visivel ? 'arvore--visivel' : ''}`} role="img" aria-label={`${acesasReais} de ${totalReal} cartinhas já têm padrinho`}>
      <defs>
        <linearGradient id="arv-camada" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E7D4E" />
          <stop offset="0.7" stopColor="#1B5E3A" />
          <stop offset="1" stopColor="#123F28" />
        </linearGradient>
        <linearGradient id="arv-luz" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7FCB8F" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#7FCB8F" stopOpacity="0" />
          <stop offset="1" stopColor="#04170D" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="arv-brilho">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sombra no chão, tronco e base */}
      <ellipse cx={CX} cy="398" rx="96" ry="9" fill="rgba(0,0,0,.28)" />
      <rect x={CX - 9} y={ultima.base - 10} width="18" height="44" fill="#4A2E1A" />
      <path d={`M${CX - 30} 372 H${CX + 30} L${CX + 25} 398 H${CX - 25} Z`} fill="#7A5634" />
      <path d={`M${CX - 30} 372 H${CX + 30}`} stroke="#9C7448" strokeWidth="3" />
      <path d={`M${CX - 27} 382 H${CX + 27} M${CX - 26} 390 H${CX + 26}`} stroke="#5E4026" strokeWidth="1" opacity="0.6" />

      {/* copa: de baixo para cima, cada camada cobre a de baixo */}
      {[...camadas].reverse().map((c, i) => (
        <g key={i}>
          <path d={c.d} fill="url(#arv-camada)" />
          <path d={c.d} fill="url(#arv-luz)" />
          <g strokeLinecap="round" strokeWidth="1.1">
            {c.agulhas.map((a, j) => (
              <line
                key={j}
                x1={a.x1}
                y1={a.y1}
                x2={a.x2}
                y2={a.y2}
                stroke={a.franja ? (a.clara ? '#3E8D58' : '#1F6A40') : a.clara ? '#4FA26A' : '#0E3A24'}
                strokeWidth={a.franja ? 1.6 : 1.1}
                opacity={a.franja ? 0.95 : a.clara ? 0.5 : 0.45}
              />
            ))}
          </g>
        </g>
      ))}

      {/* bolinhas */}
      {pontos.map(([x, y], i) => {
        const acesa = acesasSet.has(i);
        const cor = cores[i % cores.length];
        const atraso = `${(ordem.indexOf(i) / Math.max(acesas, 1)) * 1.6}s`;
        return (
          <g key={i} className={acesa ? 'bolinha bolinha--acesa' : 'bolinha'} style={{ '--atraso': atraso }}>
            {acesa && <circle cx={x} cy={y} r="10" fill="url(#arv-brilho)" className="bolinha__halo" />}
            <circle cx={x} cy={y} r="4.6" fill={acesa ? cor : 'rgba(255,255,255,.10)'} stroke={acesa ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.28)'} strokeWidth="0.8" className="bolinha__corpo" />
            {acesa && <circle cx={x - 1.5} cy={y - 1.5} r="1.2" fill="#fff" opacity="0.75" className="bolinha__reflexo" />}
          </g>
        );
      })}

      {/* estrela */}
      <g className={`arvore__estrela ${estrelaAcesa ? 'arvore__estrela--acesa' : ''}`}>
        <circle cx={CX} cy={TOPO - 6} r="24" fill="url(#arv-brilho)" className="arvore__estrela-halo" />
        <path
          d={`M${CX} ${TOPO - 22} L${CX + 4.6} ${TOPO - 11} L${CX + 16} ${TOPO - 10} L${CX + 7.2} ${TOPO - 2.6} L${CX + 10} ${TOPO + 8.6} L${CX} ${TOPO + 2.4} L${CX - 10} ${TOPO + 8.6} L${CX - 7.2} ${TOPO - 2.6} L${CX - 16} ${TOPO - 10} L${CX - 4.6} ${TOPO - 11} Z`}
          stroke="#B8861F"
          strokeWidth="0.8"
        />
      </g>
    </svg>
  );
}
