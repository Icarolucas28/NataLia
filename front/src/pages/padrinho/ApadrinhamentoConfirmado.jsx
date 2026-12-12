/* APADRINHAMENTO CONFIRMADO · depois do "Confirmar e pagar"
 * Recebe do back-end { total, pagamento_url, apadrinhamentos[] }.
 * Se houver pagamento_url, o padrinho conclui o pagamento por ele.
 * A partir daqui, a instituição compra o presente e informa a entrega. */
import { Navigate } from 'react-router-dom';
import { useSelecao } from '../../context/SelecaoContext';
import { useAuth } from '../../context/AuthContext';
import { CartinhaLinha } from '../../components/cartinha/CartinhaLinha';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { EnvioAnimado } from '../../components/padrinho/EnvioAnimado';
import { formatarMoeda } from '../../utils/formatadores';
import './Padrinho.css';

function listaNomes(nomes) {
  if (nomes.length === 1) return nomes[0];
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
}

export default function ApadrinhamentoConfirmado() {
  const { apadrinhamentoFeito } = useSelecao();
  const { usuario } = useAuth();
  const itens = apadrinhamentoFeito?.apadrinhamentos ?? [];
  if (!itens.length) return <Navigate to="/padrinho/apadrinhamentos" replace />;

  const nomes = itens.map((a) => a.cartinha.primeiro_nome);
  const total = apadrinhamentoFeito.total ?? itens.reduce((s, a) => s + a.cartinha.valor_estimado, 0);
  const pagamentoUrl = apadrinhamentoFeito.pagamento_url;
  // instituições que vão comprar e entregar os presentes (só o nome)
  const instituicoes = [...new Set(itens.map((a) => a.instituicao?.nome).filter(Boolean))];

  return (
    <div className="reserva-ok">
      <EnvioAnimado cartinhas={itens.map((a) => a.cartinha)} />

      <div className="reserva-ok__titulo">
        <h1 className="titulo-pagina">Apadrinhamento confirmado!</h1>
        <p className="texto-2">
          Obrigado, {usuario?.nome}. {nomes.length === 1 ? 'A cartinha de' : 'As cartinhas de'} {listaNomes(nomes)} agora {nomes.length === 1 ? 'tem' : 'têm'} um padrinho.
        </p>
      </div>

      <div className="grade" style={{ alignItems: 'flex-start' }}>
        <section className="card card--painel pilha">
          <div className="linha entre">
            <h2 style={{ fontSize: '1.375rem' }}>Seu pagamento</h2>
            <strong style={{ fontSize: '1.25rem' }}>{formatarMoeda(total)}</strong>
          </div>
          <div className="pilha">
            {itens.map((a) => (
              <CartinhaLinha key={a.id} cartinha={a.cartinha} />
            ))}
          </div>
          {pagamentoUrl ? (
            <>
              <div className="alerta alerta--atencao">
                <Icone nome="carteira" />
                <span>Conclua o pagamento para a instituição poder comprar os presentes.</span>
              </div>
              <a className="btn btn--primario btn--bloco" href={pagamentoUrl}>
                <Icone nome="carteira" tamanho={18} />
                Ir para o pagamento
              </a>
            </>
          ) : (
            <div className="info-instituicao">
              <span className="info-instituicao__icone">
                <Icone nome="check" />
              </span>
              <div>
                <strong>Apadrinhamento registrado</strong>
                <p className="texto-2">Você acompanha o pagamento e a entrega em Meus apadrinhamentos.</p>
              </div>
            </div>
          )}
        </section>

        <section className="card card--painel pilha">
          <h2 style={{ fontSize: '1.375rem' }}>Próximos passos</h2>
          <ol className="passos-numerados">
            <li>
              <strong>A instituição compra os presentes</strong>
              <span>
                {instituicoes.length === 1 ? `A ${instituicoes[0]} usa` : 'As instituições usam'} o valor que você pagou.
              </span>
            </li>
            <li>
              <strong>O presente chega à criança</strong>
              <span>A própria instituição faz a entrega. Você não precisa levar nada.</span>
            </li>
            <li>
              <strong>Você acompanha tudo</strong>
              <span>O status muda para Entregue em Meus apadrinhamentos.</span>
            </li>
          </ol>
          <Botao para="/padrinho/apadrinhamentos" bloco iconeDireita="seta">
            Ver meus apadrinhamentos
          </Botao>
          <Botao para="/padrinho/sugestoes" variante="contorno" bloco>
            Voltar às sugestões
          </Botao>
        </section>
      </div>
    </div>
  );
}
