/* MEUS APADRINHAMENTOS (RF05) · status de cada cartinha apadrinhada
 * apadrinhada → a instituição está comprando o presente
 * entregue    → a instituição entregou o presente à criança */
import { useMemo, useState } from 'react';
import { apadrinhamentoService } from '../../services/apadrinhamentoService';
import { useCarregar } from '../../hooks/useCarregar';
import { Avatar } from '../../components/cartinha/Avatar';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Status } from '../../components/ui/Status';
import { Abas } from '../../components/ui/Abas';
import { CarregandoPagina, ErroCarregar } from '../../components/ui/Carregando';
import { Mascote } from '../../elementos/Mascote';
import { Carimbo } from '../../elementos/Carimbo';
import { formatarData, formatarMoeda } from '../../utils/formatadores';
import { siteConfig } from '../../config/site.config';
import './Padrinho.css';

const Check = () => <Icone nome="check" tamanho={12} espessura={3} />;

// Andamento: Apadrinhada → Instituição compra o presente → Entregue à criança
function Rastreio({ status }) {
  const entregue = status === 'entregue';
  return (
    <div className={`rastreio ${entregue ? 'rastreio--completo' : ''}`} aria-label={`Andamento: ${entregue ? 'presente entregue à criança' : 'a instituição está comprando o presente'}`}>
      <span className="rastreio__ponto rastreio__ponto--feito">
        <Check />
      </span>
      <span className="rastreio__rotulo">Apadrinhada</span>
      <span className="rastreio__linha rastreio__linha--feita" />
      <span className={`rastreio__ponto ${entregue ? 'rastreio__ponto--feito' : 'rastreio__ponto--atual'}`}>{entregue && <Check />}</span>
      <span className="rastreio__rotulo">Instituição compra o presente</span>
      <span className="rastreio__linha" />
      <span className={`rastreio__ponto ${entregue ? 'rastreio__ponto--feito' : ''}`}>{entregue && <Check />}</span>
      <span className="rastreio__rotulo">Entregue à criança</span>
    </div>
  );
}

function ItemApadrinhamento({ item }) {
  const { cartinha, instituicao, status, apadrinhado_em, entregue_em } = item;
  const entregue = status === 'entregue';
  return (
    <article className="reserva card">
      <div className="faixa-correio reserva__faixa" aria-hidden="true" />
      <div className="reserva__corpo">
        <Avatar nome={cartinha.primeiro_nome} idade={cartinha.idade} tamanho={48} />
        <div className="reserva__info">
          <strong>
            {cartinha.primeiro_nome} · {cartinha.idade} anos
          </strong>
          <p className="reserva__pedido">{cartinha.presente_pedido}</p>
          {instituicao?.nome && (
            <p className="reserva__linha">
              <Icone nome="predio" tamanho={16} />
              {instituicao.nome}
            </p>
          )}
          <p className="reserva__linha">
            <Icone nome="calendario" tamanho={16} />
            {entregue ? `Presente entregue em ${formatarData(entregue_em)}` : `Apadrinhada em ${formatarData(apadrinhado_em)} · a instituição está comprando o presente`}
          </p>
        </div>
        <div className="reserva__lado">
          <div className="linha" style={{ gap: 10, justifyContent: 'flex-end' }}>
            <Status valor={status} />
            <strong>{formatarMoeda(cartinha.valor_estimado)}</strong>
          </div>
          {entregue && <Carimbo centro="ENTREGUE" tamanho={70} ondas={false} className="reserva__carimbo" />}
        </div>
      </div>
      <Rastreio status={status} />
    </article>
  );
}

export default function MeusApadrinhamentos() {
  const { dados, carregando, erro, recarregar } = useCarregar(() => apadrinhamentoService.meus(), []);
  const [filtro, setFiltro] = useState('todos');

  // em andamento primeiro (mais recentes no topo), depois as entregues
  const lista = useMemo(
    () =>
      [...(dados ?? [])].sort(
        (a, b) => (a.status === 'entregue') - (b.status === 'entregue') || new Date(b.apadrinhado_em) - new Date(a.apadrinhado_em),
      ),
    [dados],
  );
  const contagem = useMemo(
    () => ({
      todos: lista.length,
      apadrinhada: lista.filter((a) => a.status === 'apadrinhada').length,
      entregue: lista.filter((a) => a.status === 'entregue').length,
    }),
    [lista],
  );
  const filtrados = filtro === 'todos' ? lista : lista.filter((a) => a.status === filtro);

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <span className="sobrelinha">Acompanhamento · Natal {siteConfig.campanha.ano}</span>
          <h1 className="titulo-pagina">Meus apadrinhamentos</h1>
          <p>Acompanhe cada cartinha até o presente chegar à criança.</p>
        </div>
        <Botao para="/padrinho/sugestoes" variante="contorno" icone="busca">
          Ver novas sugestões
        </Botao>
      </div>

      {carregando && !dados && <CarregandoPagina />}
      {erro && <ErroCarregar erro={erro} tentar={recarregar} />}

      {dados && contagem.apadrinhada > 0 && (
        <div className="agradecimento card-decorado">
          <div className="deco agradecimento__mascote">
            <Mascote tamanho={88} />
          </div>
          <div>
            <h2>Obrigado! Sua parte já está feita.</h2>
            <p>Com o valor que você pagou, a instituição compra os presentes e entrega às crianças. O status muda aqui quando cada um chegar.</p>
          </div>
        </div>
      )}

      {dados && lista.length > 0 && (
        <>
          <div style={{ margin: '24px 0 16px' }}>
            <Abas
              valor={filtro}
              onChange={setFiltro}
              opcoes={[
                { valor: 'todos', rotulo: 'Todos', qtd: contagem.todos },
                { valor: 'apadrinhada', rotulo: 'Em andamento', qtd: contagem.apadrinhada },
                { valor: 'entregue', rotulo: 'Entregues', qtd: contagem.entregue },
              ]}
            />
          </div>
          <div className="pilha">
            {filtrados.map((item) => (
              <ItemApadrinhamento key={item.id} item={item} />
            ))}
            {filtrados.length === 0 && <p className="texto-2">Nada por aqui neste filtro.</p>}
          </div>
        </>
      )}

      {dados && lista.length === 0 && (
        <div className="vazio card card--painel">
          <Mascote tamanho={120} />
          <h3>Você ainda não apadrinhou nenhuma cartinha</h3>
          <p>Informe quanto quer contribuir e escolha um pedido que combine com você.</p>
          <Botao para="/padrinho/sugestoes" iconeDireita="seta">
            Encontrar uma cartinha
          </Botao>
        </div>
      )}
    </>
  );
}
