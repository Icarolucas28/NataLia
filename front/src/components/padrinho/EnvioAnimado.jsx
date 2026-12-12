/* Animação de "carta enviada" (elementos.animacaoEnvio no config):
 * 1. a cartinha recebe o carimbo APADRINHADA
 * 2. vira um envelope fechado
 * 3. o envelope voa deixando um rastro, e o mascote comemora
 * Com prefers-reduced-motion, mostra direto o estado final. */
import { siteConfig } from '../../config/site.config';
import { Carimbo } from '../../elementos/Carimbo';
import { Mascote } from '../../elementos/Mascote';
import { Neve } from '../../elementos/Neve';
import { SeloPostal } from '../../elementos/SeloPostal';
import './EnvioAnimado.css';

export function EnvioAnimado({ cartinhas }) {
  const animar = siteConfig.elementos.animacaoEnvio;
  const primeira = cartinhas[0];
  return (
    <div className={`envio card-decorado ${animar ? 'envio--animado' : ''}`} aria-hidden="true">
      <Neve quantidade={20} />
      <svg className="deco envio__rastro" viewBox="0 0 600 220" preserveAspectRatio="none">
        <path d="M420 105 C470 95 500 55 610 10" />
      </svg>

      <div className="envio__palco">
        <div className="envio__carta">
          <div className="faixa-correio" />
          <div className="envio__papel">
            <span className="envio__saudacao">Querido Papai Noel,</span>
            <span className="envio__pedido">{primeira.presente_pedido}</span>
            <span className="envio__nome">— {primeira.primeiro_nome}</span>
            {cartinhas.length > 1 && <span className="envio__mais">+{cartinhas.length - 1}</span>}
          </div>
          <div className="envio__carimbo">
            <Carimbo centro="APADRINHADA" tamanho={96} ondas={false} cor="var(--vermelho)" texto={`NATAL ${siteConfig.campanha.ano} · POLO NORTE · `} />
          </div>
        </div>

        <div className="envio__envelope">
          <div className="envio__envelope-corpo">
            <span className="envio__envelope-selo">
              <SeloPostal largura={30} />
            </span>
            <span className="envio__envelope-lacre">♥</span>
          </div>
        </div>
      </div>

      <div className="envio__final">
        <span className="envio__final-titulo">{cartinhas.length === 1 ? 'Cartinha apadrinhada!' : `${cartinhas.length} cartinhas apadrinhadas!`}</span>
        <span className="envio__final-texto">O Papai Noel agradece: a instituição cuida do resto.</span>
      </div>

      <div className="envio__mascote">
        <Mascote tamanho={92} />
      </div>
    </div>
  );
}
