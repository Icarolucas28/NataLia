/* =====================================================================
 * <Cartinha /> · o componente central do sistema
 * Reaproveitado em: Sugestões, prévia da Nova cartinha e telas de lista.
 * Props vêm do JSON da API (cartinha) + dados da recomendação.
 * ===================================================================== */
import { siteConfig } from '../../config/site.config';
import { SeloPostal } from '../../elementos/SeloPostal';
import { Carimbo } from '../../elementos/Carimbo';
import { Icone } from '../ui/Icone';
import { Status } from '../ui/Status';
import { Avatar } from './Avatar';
import { formatarMoeda } from '../../utils/formatadores';
import './Cartinha.css';
import { rotuloInteresse } from '../ui/SeletorInteresses';

/* A nota da IA não é uma probabilidade real; por isso mostramos só uma faixa. */
function nivelAfinidade(nota) {
  if (nota >= 70) return 'Combina muito com você';
  if (nota >= 40) return 'Combina com você';
  return 'Pode combinar com você';
}

export function Cartinha({
  cartinha,
  afinidade,
  motivo,
  posicao,
  diasEsperando,
  prioridade,
  selecionada = false,
  bloqueada = false,
  onSelecionar,
  onVerOriginal,
  mostrarStatus = false,
  carimbo, // texto do carimbo por cima (ex.: "APADRINHADA")
  previa = false,
}) {
  const { primeiro_nome, idade, interesses = [], presente_pedido, valor_estimado, foto_cartinha_url, status } = cartinha;
  const nome = primeiro_nome || 'Nome';
  const temPrioridade = prioridade ?? diasEsperando > siteConfig.campanha.diasParaPrioridade;

  return (
    <article
      className={`cartinha ${selecionada ? 'cartinha--selecionada' : ''} ${bloqueada ? 'cartinha--bloqueada' : ''}`}
      aria-label={`Cartinha de ${nome}, ${idade} anos: ${presente_pedido || 'pedido'}`}
    >
      <div className="faixa-correio" aria-hidden="true" />
      <div className="cartinha__corpo">
        <header className="cartinha__topo">
          <Avatar nome={nome} idade={idade} />
          <div className="cartinha__quem">
            <strong>{nome}</strong>
            <span>
              {idade ? `${idade} anos` : 'Idade'}
              {interesses.length > 0 && ` · ${interesses.map(rotuloInteresse).join(', ')}`}
            </span>
          </div>
          <div className="cartinha__selo" aria-hidden="true">
            <SeloPostal largura={40} />
            <Carimbo tamanho={40} ondas={false} className="cartinha__carimbo-selo" />
          </div>
        </header>

        <p className="cartinha__para">Querido Papai Noel, eu queria…</p>

        <div className="cartinha__pedido-bloco">
          <span className="cartinha__rotulo">
            {posicao && <strong className="cartinha__posicao">Nº {posicao} para você</strong>}
            {posicao && ' · '}Pedido
          </span>
          <div className="cartinha__pedido-linha">
            <p className="cartinha__pedido">{presente_pedido || 'Presente pedido'}</p>
            <strong className="cartinha__valor">{formatarMoeda(valor_estimado)}</strong>
          </div>
        </div>

        {afinidade != null && (
          <div className="cartinha__afinidade">
            <span>{nivelAfinidade(afinidade)}</span>
          </div>
        )}

        {motivo && (
          <div className="cartinha__motivo">
            <strong>Por que esta cartinha?</strong>
            <p>{motivo}</p>
          </div>
        )}

        {previa && (
          <p className="cartinha__nota">A afinidade e o motivo da sugestão são calculados para cada padrinho; por isso não aparecem aqui.</p>
        )}

        {foto_cartinha_url && onVerOriginal && (
          <button type="button" className="cartinha__original" onClick={onVerOriginal}>
            <Icone nome="imagem" tamanho={16} /> Ver cartinha original
          </button>
        )}

        <footer className="cartinha__rodape">
          {mostrarStatus || previa ? (
            <Status valor={status || 'disponivel'} />
          ) : (
            diasEsperando != null && (
              <span className={`chip ${temPrioridade ? 'chip--pendente' : 'chip--neutro'} chip--sem-ponto`}>
                <Icone nome="relogio" tamanho={14} />
                {temPrioridade ? `Prioridade · ${diasEsperando} dias` : `Espera: ${diasEsperando} dias`}
              </span>
            )
          )}
          {onSelecionar && (
            <button
              type="button"
              className={`btn btn--pequeno ${selecionada ? 'btn--primario' : bloqueada ? 'btn--neutro' : 'btn--contorno'}`}
              onClick={onSelecionar}
              disabled={bloqueada && !selecionada}
              aria-pressed={selecionada}
            >
              {selecionada ? (
                <>
                  <Icone nome="check" tamanho={16} /> Selecionada
                </>
              ) : bloqueada ? (
                'Passa do orçamento'
              ) : (
                'Selecionar'
              )}
            </button>
          )}
        </footer>
      </div>

      {carimbo && (
        <div className="cartinha__carimbo-grande" aria-hidden="true">
          <Carimbo centro={carimbo} tamanho={110} ondas={false} cor="var(--vermelho)" texto={`NATAL ${siteConfig.campanha.ano} · POLO NORTE · `} />
        </div>
      )}
    </article>
  );
}
