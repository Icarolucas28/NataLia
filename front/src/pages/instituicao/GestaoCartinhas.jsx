/* =====================================================================
 * GESTÃO DE CARTINHAS (RF06 · RF10 · RF17) · tela da instituição
 * Lista as cartinhas do ano e filtra por status. Quando uma cartinha é
 * apadrinhada, o padrinho já pagou: a instituição compra o presente com
 * esse valor e, ao entregar à criança, marca a cartinha como entregue.
 * ===================================================================== */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { instituicaoService } from '../../services/instituicaoService';
import { useCarregar } from '../../hooks/useCarregar';
import { useAviso } from '../../context/AvisoContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../../components/cartinha/Avatar';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Status } from '../../components/ui/Status';
import { Abas } from '../../components/ui/Abas';
import { Modal } from '../../components/ui/Modal';
import { CarregandoPagina, ErroCarregar } from '../../components/ui/Carregando';
import { Mascote } from '../../elementos/Mascote';
import { formatarData, formatarMoeda } from '../../utils/formatadores';
import { siteConfig } from '../../config/site.config';
import './Instituicao.css';

const ORDEM = { apadrinhada: 0, disponivel: 1, entregue: 2 };
const POR_PAGINA = 15;

export function Indicador({ icone, valor, rotulo, cor }) {
  return (
    <div className={`indicador indicador--${cor}`}>
      <span className="indicador__icone">
        <Icone nome={icone} tamanho={20} />
      </span>
      <strong>{valor}</strong>
      <span>{rotulo}</span>
    </div>
  );
}

export default function GestaoCartinhas() {
  const navegar = useNavigate();
  const avisar = useAviso();
  const { usuario } = useAuth();
  const { dados, carregando, erro, recarregar, setDados } = useCarregar(() => instituicaoService.cartinhas(), []);
  const [filtro, setFiltro] = useState('todas');
  const [busca, setBusca] = useState('');
  const [entregando, setEntregando] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [foto, setFoto] = useState(null);
  const [visiveis, setVisiveis] = useState(POR_PAGINA);

  const lista = dados ?? [];
  const contagem = useMemo(
    () => ({
      todas: lista.length,
      disponivel: lista.filter((c) => c.status === 'disponivel').length,
      apadrinhada: lista.filter((c) => c.status === 'apadrinhada').length,
      entregue: lista.filter((c) => c.status === 'entregue').length,
    }),
    [lista],
  );

  const termo = busca.trim().toLowerCase();
  const filtradas = lista
    .filter((c) => filtro === 'todas' || c.status === filtro)
    .filter((c) => !termo || `${c.primeiro_nome} ${c.presente_pedido} #${c.id}`.toLowerCase().includes(termo))
    // apadrinhadas (mais antigas primeiro: comprar e entregar) → disponíveis → entregues
    .sort((a, b) => ORDEM[a.status] - ORDEM[b.status] || (a.status === 'apadrinhada' ? new Date(a.apadrinhado_em) - new Date(b.apadrinhado_em) : 0));

  async function confirmarEntrega() {
    setEnviando(true);
    try {
      const atualizada = await instituicaoService.marcarEntregue(entregando.id);
      setDados((l) => l.map((c) => (c.id === atualizada.id ? atualizada : c)));
      avisar(`Entrega registrada: o presente de ${entregando.primeiro_nome} chegou à criança!`);
      setEntregando(null);
    } catch (e) {
      avisar(e.message, 'erro');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <span className="sobrelinha" style={{ color: 'var(--verde)' }}>
            {usuario?.nome} · Natal {siteConfig.campanha.ano}
          </span>
          <h1 className="titulo-pagina">Gestão de cartinhas</h1>
          <p>Cadastre os pedidos do ano, compre os presentes das cartinhas apadrinhadas e informe a entrega a cada criança.</p>
        </div>
        <Botao variante="verde" icone="mais" para="/instituicao/cartinhas/nova">
          Nova cartinha
        </Botao>
      </div>

      {carregando && !dados && <CarregandoPagina />}
      {erro && <ErroCarregar erro={erro} tentar={recarregar} />}

      {dados && (
        <>
          <div className="indicadores">
            <Indicador icone="carta" valor={contagem.todas} rotulo="Cartinhas do ano" cor="noite" />
            <Indicador icone="estrela" valor={contagem.disponivel} rotulo="Disponíveis" cor="dourado" />
            <Indicador icone="relogio" valor={contagem.apadrinhada} rotulo="Apadrinhadas · a comprar" cor="azul" />
            <Indicador icone="presente" valor={contagem.entregue} rotulo="Entregues" cor="verde" />
          </div>

          <div className="ferramentas">
            <label className="busca">
              <Icone nome="busca" tamanho={18} />
              <span className="sr-only">Buscar cartinha</span>
              <input type="search" placeholder="Buscar por nome, pedido ou número" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </label>
            <Abas
              valor={filtro}
              onChange={(v) => {
                setFiltro(v);
                setVisiveis(POR_PAGINA);
              }}
              rotulo="Filtrar por status"
              opcoes={[
                { valor: 'todas', rotulo: 'Todas', qtd: contagem.todas },
                { valor: 'disponivel', rotulo: 'Disponíveis', qtd: contagem.disponivel },
                { valor: 'apadrinhada', rotulo: 'Apadrinhadas', qtd: contagem.apadrinhada },
                { valor: 'entregue', rotulo: 'Entregues', qtd: contagem.entregue },
              ]}
            />
          </div>

          {lista.length === 0 ? (
            <div className="vazio card card--painel">
              <Mascote tamanho={120} />
              <h3>Nenhuma cartinha cadastrada ainda</h3>
              <p>Transcreva as cartinhas em papel deste ano. Só primeiro nome, idade, interesses e o pedido.</p>
              <Botao variante="verde" icone="mais" para="/instituicao/cartinhas/nova">
                Cadastrar a primeira cartinha
              </Botao>
            </div>
          ) : (
            <div className="tabela card">
              <table>
                <thead>
                  <tr>
                    <th>Cartinha</th>
                    <th>Pedido</th>
                    <th>Valor</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>
                      <span className="sr-only">Ação</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtradas.slice(0, visiveis).map((c) => (
                    <tr key={c.id}>
                      <td data-rotulo="Cartinha">
                        <div className="tabela__crianca">
                          <Avatar nome={c.primeiro_nome} idade={c.idade} tamanho={38} />
                          <div>
                            <strong>{c.primeiro_nome}</strong>
                            <span>
                              {c.idade} anos · #{c.id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td data-rotulo="Pedido">
                        <span className="tabela__pedido">{c.presente_pedido}</span>
                        {c.foto_cartinha_url && (
                          <button type="button" className="tabela__foto" onClick={() => setFoto(c)} aria-label={`Ver foto da cartinha de ${c.primeiro_nome}`}>
                            <Icone nome="imagem" tamanho={16} />
                          </button>
                        )}
                      </td>
                      <td data-rotulo="Valor">{formatarMoeda(c.valor_estimado)}</td>
                      <td data-rotulo="Status">
                        <Status valor={c.status} />
                      </td>
                      <td data-rotulo="Data">
                        {c.status === 'apadrinhada' ? (
                          <span>Apadrinhada em {formatarData(c.apadrinhado_em)}</span>
                        ) : c.status === 'entregue' ? (
                          <span>Entregue em {formatarData(c.entregue_em)}</span>
                        ) : (
                          <span className="texto-2">—</span>
                        )}
                      </td>
                      <td className="tabela__acao">
                        {c.status === 'apadrinhada' && (
                          <Botao variante="verde" pequeno icone="check" onClick={() => setEntregando(c)}>
                            Entregue à criança
                          </Botao>
                        )}
                        {c.status === 'disponivel' && (
                          <Botao variante="contorno" pequeno icone="editar" onClick={() => navegar(`/instituicao/cartinhas/${c.id}/editar`)}>
                            Editar
                          </Botao>
                        )}
                        {c.status === 'entregue' && <span className="tabela__ok">Presente entregue</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtradas.length === 0 && <p className="texto-2" style={{ padding: 24 }}>Nenhuma cartinha encontrada.</p>}
              {visiveis < filtradas.length && (
                <div className="tabela__mais">
                  <Botao variante="contorno" pequeno onClick={() => setVisiveis((v) => v + POR_PAGINA)}>
                    Ver mais ({visiveis} de {filtradas.length})
                  </Botao>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Modal
        aberto={Boolean(entregando)}
        aoFechar={() => setEntregando(null)}
        titulo="O presente foi entregue à criança?"
        acoes={
          <>
            <Botao variante="contorno" onClick={() => setEntregando(null)}>
              Ainda não
            </Botao>
            <Botao variante="verde" carregando={enviando} onClick={confirmarEntrega}>
              Sim, foi entregue
            </Botao>
          </>
        }
      >
        {entregando && (
          <p className="texto-2">
            Confirme que a instituição comprou o presente de <strong>{entregando.primeiro_nome}</strong> ({entregando.presente_pedido}) e já o entregou à criança. O padrinho verá a cartinha como entregue.
          </p>
        )}
      </Modal>

      <Modal aberto={Boolean(foto)} aoFechar={() => setFoto(null)} titulo={foto ? `Cartinha de ${foto.primeiro_nome}` : ''} largo acoes={<Botao variante="contorno" onClick={() => setFoto(null)}>Fechar</Botao>}>
        {foto && <img className="foto-cartinha" src={foto.foto_cartinha_url} alt={`Foto da cartinha em papel de ${foto.primeiro_nome}`} />}
      </Modal>
    </>
  );
}
