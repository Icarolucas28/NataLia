/* Neve caindo dentro dos cards escuros (site.config.js → elementos.neve).
 * Leve de propósito: em vez de dezenas de flocos animados, usa 2 ou 3
 * camadas com flocos em padrão repetido (estilos em styles/base.css).
 * "quantidade" decide a densidade: até 16 → 2 camadas; acima → 3.
 * Fora da tela, a animação pausa sozinha. */
import { siteConfig } from '../config/site.config';
import { usePausarForaDaTela } from '../hooks/usePausarForaDaTela';

// eslint-disable-next-line no-unused-vars
export function Neve({ quantidade = siteConfig.elementos.neve.quantidade, altura }) {
  const ref = usePausarForaDaTela();
  if (!siteConfig.elementos.neve.ativa) return null;
  const camadas = quantidade > 16 ? 3 : 2;
  return (
    <div ref={ref} className="neve deco" aria-hidden="true">
      {Array.from({ length: camadas }, (_, i) => (
        <span key={i} className={`neve__camada neve__camada--${i + 1}`} />
      ))}
    </div>
  );
}
