/* Envelope com a cartinha saindo, destaque do topo da página inicial.
 * É ilustrativo: nunca mostra dados de crianças reais (RF01).
 * Textos: site.config.js → textos.hero.cartinhaSaudacao / cartinhaPedido */
import { siteConfig } from '../config/site.config';
import { SeloPostal } from './SeloPostal';
import { Carimbo } from './Carimbo';
import './EnvelopeCartinha.css';

export function EnvelopeCartinha({ aguardando }) {
  const { cartinhaSaudacao, cartinhaPedido } = siteConfig.textos.hero;
  return (
    <div className="envelope-hero" aria-hidden="true">
      <div className="envelope">
        <div className="envelope__fundo" />
        <div className="envelope__carta">
          <div className="faixa-correio" />
          <div className="envelope__papel">
            <div className="envelope__selo">
              <SeloPostal largura={40} />
              <Carimbo tamanho={44} className="envelope__carimbo" ondas={false} />
            </div>
            <p className="envelope__saudacao">{cartinhaSaudacao}</p>
            <p className="envelope__pedido">{cartinhaPedido}</p>
          </div>
        </div>
        <div className="envelope__frente">
          <div className="envelope__aba envelope__aba--esq" />
          <div className="envelope__aba envelope__aba--dir" />
          <div className="envelope__aba envelope__aba--baixo" />
          <div className="envelope__lacre">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z" fill="#fff" />
            </svg>
          </div>
        </div>
      </div>

      {/* número real: cartinhas com status "disponivel" (GET /campanha/numeros) */}
      {aguardando > 0 && (
        <p className="envelope-hero__selo-contagem">
          <span className="ponto" />
          {aguardando} {aguardando === 1 ? 'cartinha esperando' : 'cartinhas esperando'} um padrinho
        </p>
      )}
    </div>
  );
}
