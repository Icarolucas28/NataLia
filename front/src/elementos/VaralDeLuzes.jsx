/* Varal de luzes abaixo do cabeçalho: único enfeite fora dos cards.
 * Um <pattern> SVG que se repete (fio + 4 lâmpadas a cada 256 px).
 * O "pisca-pisca" são duas camadas de brilho que alternam a opacidade:
 * roda na GPU, sem repintar o cabeçalho. Cores: coresLocais.luzesVaral */
import { siteConfig } from '../config/site.config';
import './VaralDeLuzes.css';

const GOMO = 64;

function Lampadas({ cores, so }) {
  return cores.map((cor, i) =>
    so == null || i % 2 === so ? (
      <g key={i} transform={`translate(${i * GOMO + 32} 0)`}>
        {so == null ? (
          <>
            <rect x="-2" y="6.5" width="4" height="3.5" rx="1" fill="currentColor" opacity="0.4" />
            <ellipse cx="0" cy="14.5" rx="3.3" ry="5" fill={cor} />
            <ellipse cx="-1" cy="12.5" rx="1" ry="1.6" fill="#fff" opacity="0.45" />
          </>
        ) : (
          <circle cx="0" cy="14.5" r="9" fill={`url(#varal-brilho-${i})`} />
        )}
      </g>
    ) : null,
  );
}

export function VaralDeLuzes() {
  if (!siteConfig.elementos.varalDeLuzes) return null;
  const cores = siteConfig.coresLocais.luzesVaral.slice(0, 4);
  const largura = GOMO * cores.length;
  return (
    <div className="varal" aria-hidden="true">
      <svg className="varal__camada" width="100%" height="26">
        <defs>
          {cores.map((cor, i) => (
            <radialGradient key={i} id={`varal-brilho-${i}`}>
              <stop offset="0" stopColor={cor} stopOpacity="0.55" />
              <stop offset="1" stopColor={cor} stopOpacity="0" />
            </radialGradient>
          ))}
          <pattern id="varal-fio" width={largura} height="26" patternUnits="userSpaceOnUse">
            {cores.map((_, i) => (
              <path key={i} d={`M${i * GOMO} 3 Q${i * GOMO + 32} 15 ${(i + 1) * GOMO} 3`} className="varal__fio" />
            ))}
            <Lampadas cores={cores} />
          </pattern>
          <pattern id="varal-brilho-a" width={largura} height="26" patternUnits="userSpaceOnUse">
            <Lampadas cores={cores} so={0} />
          </pattern>
          <pattern id="varal-brilho-b" width={largura} height="26" patternUnits="userSpaceOnUse">
            <Lampadas cores={cores} so={1} />
          </pattern>
        </defs>
        <rect width="100%" height="26" fill="url(#varal-fio)" />
      </svg>
      <svg className="varal__camada varal__brilho varal__brilho--a" width="100%" height="26">
        <rect width="100%" height="26" fill="url(#varal-brilho-a)" />
      </svg>
      <svg className="varal__camada varal__brilho varal__brilho--b" width="100%" height="26">
        <rect width="100%" height="26" fill="url(#varal-brilho-b)" />
      </svg>
    </div>
  );
}
