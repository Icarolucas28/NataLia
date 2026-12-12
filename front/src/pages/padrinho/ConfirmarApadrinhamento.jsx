/* CONFIRMAR APADRINHAMENTO (RF04 · RN08) · revisão antes de pagar
 * Fluxo: o padrinho escolhe e paga → a instituição compra o presente
 * com esse valor → a instituição informa a entrega à criança. */
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useSelecao } from '../../context/SelecaoContext';
import { useAviso } from '../../context/AvisoContext';
import { apadrinhamentoService } from '../../services/apadrinhamentoService';
import { CartinhaLinha } from '../../components/cartinha/CartinhaLinha';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { EnfeiteCard } from '../../elementos/EnfeiteCard';
import { formatarMoeda } from '../../utils/formatadores';
import './Padrinho.css';

const PASSOS = [
  { icone: 'carteira', texto: 'Você paga o valor estimado dos presentes escolhidos. Sua parte termina aqui.' },
  { icone: 'presente', texto: 'Com o valor arrecadado, a instituição compra cada presente.' },
  { icone: 'check', texto: 'A instituição entrega o presente à criança e informa no sistema.' },
  { icone: 'carta', texto: 'Você acompanha o status de cada cartinha em Meus apadrinhamentos.' },
];

export default function ConfirmarApadrinhamento() {
  const { selecionadas, total, orcamento, setApadrinhamentoFeito, limpar } = useSelecao();
  const avisar = useAviso();
  const navegar = useNavigate();
  const [entendi, setEntendi] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  if (!selecionadas.length) return <Navigate to="/padrinho/sugestoes" replace />;

  async function confirmar() {
    setEnviando(true);
    setErro('');
    try {
      const resultado = await apadrinhamentoService.apadrinhar(selecionadas);
      setApadrinhamentoFeito(resultado);
      limpar();
      avisar('Apadrinhamento registrado!');
      navegar('/padrinho/apadrinhamento-confirmado', { replace: true });
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  const n = selecionadas.length;
  return (
    <>
      <Link to="/padrinho/sugestoes" className="voltar">
        <Icone nome="voltar" tamanho={16} /> Voltar às sugestões
      </Link>
      <div className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">Confirme seu apadrinhamento</h1>
          <p>Revise os pedidos e o valor antes de seguir para o pagamento.</p>
        </div>
      </div>

      <div className="confirmar">
        <section className="confirmar__lista card card--painel card-decorado">
          <EnfeiteCard tipo="laco" tamanho={70} posicao="canto-sup-dir" />
          <span className="sobrelinha">
            {n} {n === 1 ? 'cartinha selecionada' : 'cartinhas selecionadas'}
          </span>
          <div className="pilha">
            {selecionadas.map((s) => (
              <CartinhaLinha key={s.cartinha.id} cartinha={s.cartinha} />
            ))}
          </div>
          <div className="confirmar__total">
            <div>
              <span className="mini texto-2">Valor a pagar</span>
              <span className="chip chip--entregue">Cabe no seu orçamento</span>
            </div>
            <strong>{formatarMoeda(total)}</strong>
          </div>
          <p className="mini texto-2">
            Dentro do seu orçamento de {formatarMoeda(orcamento)}. A instituição usa esse valor para comprar os presentes.
          </p>
        </section>

        <aside className="confirmar__lado card card--painel">
          <h2 className="titulo-secao" style={{ fontSize: '1.5rem' }}>
            O que acontece depois?
          </h2>
          <ul className="lista-icones">
            {PASSOS.map((p) => (
              <li key={p.texto}>
                <span>
                  <Icone nome={p.icone} tamanho={18} />
                </span>
                {p.texto}
              </li>
            ))}
          </ul>
          {erro && (
            <div className="alerta alerta--erro" role="alert">
              {erro}
            </div>
          )}
          <label className="caixa-marcar">
            <input type="checkbox" checked={entendi} onChange={(e) => setEntendi(e.target.checked)} />
            Entendi que vou pagar {formatarMoeda(total)} e que a instituição compra e entrega os presentes.
          </label>
          <Botao bloco disabled={!entendi} carregando={enviando} onClick={confirmar} icone="carteira">
            Confirmar e pagar
          </Botao>
        </aside>
      </div>
    </>
  );
}
