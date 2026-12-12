/* =====================================================================
 * SUGESTÕES (RF04) · tela principal do padrinho
 * 1. O padrinho informa o orçamento (RN06: vale só para esta busca)
 * 2. A API devolve as cartinhas ordenadas pela IA + combinação sugerida
 * 3. A barra soma ao vivo e bloqueia o que passaria do valor
 * ===================================================================== */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelecao } from '../../context/SelecaoContext';
import { padrinhoService } from '../../services/padrinhoService';
import { recomendacaoService } from '../../services/recomendacaoService';
import { useCarregar } from '../../hooks/useCarregar';
import { Cartinha } from '../../components/cartinha/Cartinha';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Modal } from '../../components/ui/Modal';
import { Esqueleto, ErroCarregar } from '../../components/ui/Carregando';
import { Mascote } from '../../elementos/Mascote';
import { Neve } from '../../elementos/Neve';
import { formatarMoeda, paraNumero } from '../../utils/formatadores';
import { siteConfig } from '../../config/site.config';
import './Padrinho.css';

const POR_PAGINA = 6;
const VALORES_RAPIDOS = [50, 100, 150, 200];

function CartinhasCarregando() {
  return (
    <div className="grade">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="card pilha" style={{ minHeight: 320 }}>
          <div className="linha">
            <Esqueleto altura={44} largura={44} raio={22} />
            <Esqueleto altura={16} largura="50%" />
          </div>
          <Esqueleto altura={30} largura="70%" />
          <Esqueleto altura={10} />
          <Esqueleto altura={60} />
          <Esqueleto altura={40} largura="40%" raio={20} style={{ marginTop: 'auto' }} />
        </div>
      ))}
    </div>
  );
}

export default function Sugestoes() {
  const navegar = useNavigate();
  const selecao = useSelecao();
  const { dados: perfil } = useCarregar(() => padrinhoService.meuPerfil(), []);
  const [valorDigitado, setValorDigitado] = useState(selecao.orcamento ? String(selecao.orcamento).replace('.', ',') : '');
  const [resultado, setResultado] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState(null);
  const [erroValor, setErroValor] = useState('');
  const [visiveis, setVisiveis] = useState(POR_PAGINA);
  const [fotoAberta, setFotoAberta] = useState(null);

  async function buscar(valor, { manterSelecao = false } = {}) {
    const orcamento = typeof valor === 'number' ? valor : paraNumero(valorDigitado);
    if (!orcamento || orcamento <= 0) {
      setErroValor('Digite um valor maior que zero.');
      return;
    }
    setErroValor('');
    setErro(null);
    setBuscando(true);
    setVisiveis(POR_PAGINA);
    try {
      const r = await recomendacaoService.buscar(orcamento);
      setResultado(r);
      selecao.setOrcamento(orcamento);
      if (manterSelecao) {
        const ids = new Set(r.sugestoes.map((s) => s.cartinha.id));
        selecao.setSelecionadas((lista) => lista.filter((s) => ids.has(s.cartinha.id)));
      } else {
        selecao.setSelecionadas(r.sugestoes.filter((s) => s.na_combinacao));
      }
    } catch (e) {
      setErro(e);
    } finally {
      setBuscando(false);
    }
  }

  // Voltou da confirmação: refaz a busca mantendo o que já estava escolhido
  useEffect(() => {
    if (selecao.orcamento) buscar(selecao.orcamento, { manterSelecao: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const idsSelecionados = useMemo(() => new Set(selecao.selecionadas.map((s) => s.cartinha.id)), [selecao.selecionadas]);
  const restante = selecao.restante;
  const qtd = selecao.selecionadas.length;
  const pct = selecao.orcamento ? Math.min(100, (selecao.total / selecao.orcamento) * 100) : 0;

  // RN06: uma cartinha só pode ser marcada se ainda couber no orçamento
  const bloqueada = (s) => !idsSelecionados.has(s.cartinha.id) && s.cartinha.valor_estimado > restante + 0.001;

  const sugestoes = resultado?.sugestoes ?? [];

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <span className="sobrelinha">
            Natal {siteConfig.campanha.ano}
            {perfil && ` · Olá, ${perfil.nome}`}
          </span>
          <h1 className="titulo-pagina">Encontre uma cartinha</h1>
          <p>Informe seu orçamento e escolha as cartinhas. Cada sugestão mostra por que combina com você.</p>
        </div>
      </div>

      {/* Painel do orçamento */}
      <form
        className="orcamento card-decorado"
        onSubmit={(e) => {
          e.preventDefault();
          buscar();
        }}
      >
        <Neve quantidade={10} />
        <div className="orcamento__texto">
          <h2>Quanto você quer contribuir hoje?</h2>
          <p>Você paga o valor dos presentes escolhidos e a instituição faz a compra e a entrega.</p>
          <div className="orcamento__rapidos" aria-label="Valores rápidos">
            {VALORES_RAPIDOS.map((v) => (
              <button
                key={v}
                type="button"
                className="orcamento__rapido"
                onClick={() => {
                  setValorDigitado(String(v));
                  buscar(v);
                }}
              >
                R$ {v}
              </button>
            ))}
          </div>
        </div>
        <div className="orcamento__campo">
          <label htmlFor="orcamento" className="sr-only">
            Valor em reais
          </label>
          <div className="orcamento__input">
            <span>R$</span>
            <input
              id="orcamento"
              inputMode="decimal"
              placeholder="0,00"
              value={valorDigitado}
              onChange={(e) => setValorDigitado(e.target.value.replace(/[^\d,.]/g, ''))}
              aria-invalid={erroValor ? 'true' : undefined}
            />
          </div>
          <Botao type="submit" variante="dourado" carregando={buscando}>
            Ver sugestões
          </Botao>
          {erroValor && (
            <span className="orcamento__erro" role="alert">
              {erroValor}
            </span>
          )}
        </div>
      </form>

      {/* Barra de soma ao vivo */}
      {resultado && sugestoes.length > 0 && (
        <div className="soma card">
          <div className="soma__info">
            <p className="soma__titulo">
              <Icone nome="presente" />
              {qtd > 0 ? (
                <>
                  Você pode fazer o Natal de {qtd} {qtd === 1 ? 'criança' : 'crianças'} com esse valor.
                </>
              ) : (
                'Selecione as cartinhas que deseja realizar.'
              )}
            </p>
            <div className="barra">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="mini texto-2">
              Selecionadas: <strong>{formatarMoeda(selecao.total)}</strong> de {formatarMoeda(selecao.orcamento)} · sobram {formatarMoeda(restante)}
            </p>
            {qtd > 0 && (
              <div className="soma__escolhidas">
                {selecao.selecionadas.map((s) => (
                  <button key={s.cartinha.id} type="button" className="soma__escolhida" onClick={() => selecao.alternar(s)} aria-label={`Remover ${s.cartinha.primeiro_nome}`}>
                    {s.cartinha.primeiro_nome} · {formatarMoeda(s.cartinha.valor_estimado)}
                    <Icone nome="x" tamanho={14} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <Botao iconeDireita="seta" disabled={!qtd} onClick={() => navegar('/padrinho/confirmar')}>
            Continuar com {qtd} {qtd === 1 ? 'cartinha' : 'cartinhas'}
          </Botao>
        </div>
      )}

      <section className="secao-cartinhas" aria-live="polite">
        {erro && <ErroCarregar erro={erro} tentar={() => buscar()} />}

        {buscando && <CartinhasCarregando />}

        {!buscando && !resultado && !erro && (
          <div className="vazio card card--painel">
            <Mascote tamanho={120} />
            <h3>As cartinhas estão esperando por você</h3>
            <p>Digite quanto quer contribuir hoje e veja os pedidos que combinam com o seu perfil e cabem no seu bolso.</p>
          </div>
        )}

        {!buscando && resultado && sugestoes.length === 0 && (
          <div className="vazio card card--painel">
            <Mascote tamanho={120} />
            <h3>Nenhuma cartinha cabe em {formatarMoeda(resultado.orcamento)}</h3>
            {resultado.menor_valor_disponivel ? (
              <>
                <p>O pedido disponível mais barato custa {formatarMoeda(resultado.menor_valor_disponivel)}. Que tal ajustar o valor?</p>
                <Botao
                  variante="contorno"
                  onClick={() => {
                    const v = Math.ceil(resultado.menor_valor_disponivel);
                    setValorDigitado(String(v));
                    buscar(v);
                  }}
                >
                  Ajustar para {formatarMoeda(Math.ceil(resultado.menor_valor_disponivel))}
                </Botao>
              </>
            ) : (
              <p>Todas as cartinhas da campanha já têm padrinho. Obrigado por querer ajudar!</p>
            )}
          </div>
        )}

        {!buscando && sugestoes.length > 0 && (
          <>
            <div className="linha entre" style={{ marginBottom: 16 }}>
              <h2 className="titulo-secao">Cartinhas para você</h2>
              <span className="texto-2 mini">Ordenadas pela combinação com o seu perfil</span>
            </div>
            <div className="grade grade--cartinhas">
              {sugestoes.slice(0, visiveis).map((s) => (
                <Cartinha
                  key={s.cartinha.id}
                  cartinha={s.cartinha}
                  afinidade={s.afinidade}
                  motivo={s.motivo}
                  posicao={s.posicao}
                  diasEsperando={s.dias_esperando}
                  prioridade={s.prioridade}
                  selecionada={idsSelecionados.has(s.cartinha.id)}
                  bloqueada={bloqueada(s)}
                  onSelecionar={() => selecao.alternar(s)}
                  onVerOriginal={() => setFotoAberta(s.cartinha)}
                />
              ))}
            </div>
            <div className="linha entre rodape-lista">
              <span className="mini texto-2 linha" style={{ gap: 6 }}>
                <Icone nome="escudo" tamanho={16} /> Você paga o presente; a instituição compra e entrega à criança.
              </span>
              {visiveis < sugestoes.length && (
                <Botao variante="contorno" onClick={() => setVisiveis((v) => v + POR_PAGINA)}>
                  Ver mais cartinhas ({Math.min(visiveis, sugestoes.length)} de {sugestoes.length})
                </Botao>
              )}
            </div>
          </>
        )}
      </section>

      <Modal
        aberto={Boolean(fotoAberta)}
        aoFechar={() => setFotoAberta(null)}
        titulo={fotoAberta ? `Cartinha original de ${fotoAberta.primeiro_nome}` : ''}
        largo
        acoes={
          <Botao variante="contorno" onClick={() => setFotoAberta(null)}>
            Fechar
          </Botao>
        }
      >
        {fotoAberta?.foto_cartinha_url && <img className="foto-cartinha" src={fotoAberta.foto_cartinha_url} alt={`Foto da cartinha em papel de ${fotoAberta.primeiro_nome}`} />}
      </Modal>
    </>
  );
}
