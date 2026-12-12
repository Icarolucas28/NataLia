/* =====================================================================
 * ADMINISTRAÇÃO · INSTITUIÇÕES (RF07 · RN04)
 * Aprovar ou recusar cadastros e acompanhar as instituições da campanha.
 * ===================================================================== */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { campanhaService } from '../../services/campanhaService';
import { useCarregar } from '../../hooks/useCarregar';
import { useAviso } from '../../context/AvisoContext';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Status } from '../../components/ui/Status';
import { Abas } from '../../components/ui/Abas';
import { Modal } from '../../components/ui/Modal';
import { CarregandoPagina, ErroCarregar } from '../../components/ui/Carregando';
import { Indicador } from '../instituicao/GestaoCartinhas';
import { Mascote } from '../../elementos/Mascote';
import { formatarData } from '../../utils/formatadores';
import { siteConfig } from '../../config/site.config';
import '../instituicao/Instituicao.css';
import './Admin.css';

export const siglas = (nome) =>
  nome
    .split(' ')
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

function CardInstituicao({ inst, aoAprovar, aoRecusar, ocupado }) {
  return (
    <article className="inst card">
      <div className="inst__topo">
        <span className={`inst__sigla inst__sigla--${inst.status}`}>{siglas(inst.nome)}</span>
        <div className="inst__nome">
          <h3>{inst.nome}</h3>
          <span>
            {inst.status === 'pendente' ? 'Solicitado em ' : 'Cadastrada em '}
            {formatarData(inst.criado_em, { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        </div>
        <Status valor={inst.status} />
      </div>
      <dl className="inst__dados">
        <div>
          <dt>Contato</dt>
          <dd>
            {inst.email}
            {inst.telefone && <span>{inst.telefone}</span>}
          </dd>
        </div>
        <div>
          <dt>Endereço</dt>
          <dd>
            {inst.endereco} · {inst.bairro}
            <span>{inst.cidade}</span>
          </dd>
        </div>
        {inst.status === 'aprovada' && (
          <div>
            <dt>Cartinhas</dt>
            <dd>
              {inst.total_cartinhas} no total
              <span>
                {inst.disponiveis} disponíveis · {inst.apadrinhadas} apadrinhadas · {inst.entregues} entregues
              </span>
            </dd>
          </div>
        )}
      </dl>
      <div className="inst__acoes">
        <Link to={`/admin/instituicoes/${inst.id}`} className="link mini">
          Ver detalhes
        </Link>
        {inst.status === 'pendente' && (
          <div className="linha" style={{ gap: 8 }}>
            <Botao variante="perigo" pequeno onClick={() => aoRecusar(inst)} disabled={ocupado}>
              Recusar
            </Botao>
            <Botao variante="verde" pequeno icone="check" onClick={() => aoAprovar(inst)} carregando={ocupado}>
              Aprovar
            </Botao>
          </div>
        )}
      </div>
    </article>
  );
}

export default function AdminInstituicoes() {
  const avisar = useAviso();
  const { dados, carregando, erro, recarregar, setDados } = useCarregar(() => adminService.instituicoes(), []);
  const { dados: numeros } = useCarregar(() => campanhaService.numeros(), []);
  const [aba, setAba] = useState('pendente');
  const [recusando, setRecusando] = useState(null);
  const [ocupadoId, setOcupadoId] = useState(null);

  const lista = dados ?? [];
  const contagem = useMemo(
    () => ({
      pendente: lista.filter((i) => i.status === 'pendente').length,
      aprovada: lista.filter((i) => i.status === 'aprovada').length,
      recusada: lista.filter((i) => i.status === 'recusada').length,
    }),
    [lista],
  );

  const trocar = (atualizada) => setDados((l) => l.map((i) => (i.id === atualizada.id ? atualizada : i)));

  async function aprovar(inst) {
    setOcupadoId(inst.id);
    try {
      trocar(await adminService.aprovar(inst.id));
      avisar(`${inst.nome} aprovada. O cadastro de cartinhas foi liberado.`);
    } catch (e) {
      avisar(e.message, 'erro');
    } finally {
      setOcupadoId(null);
    }
  }

  async function recusar() {
    const inst = recusando;
    setOcupadoId(inst.id);
    try {
      trocar(await adminService.recusar(inst.id));
      avisar(`${inst.nome} recusada.`);
      setRecusando(null);
    } catch (e) {
      avisar(e.message, 'erro');
    } finally {
      setOcupadoId(null);
    }
  }

  const filtradas = lista.filter((i) => i.status === aba);

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <span className="sobrelinha" style={{ color: 'var(--noite)' }}>
            Administração · Natal {siteConfig.campanha.ano}
          </span>
          <h1 className="titulo-pagina">Instituições</h1>
          <p>Só instituições aprovadas podem cadastrar cartinhas e receber presentes.</p>
        </div>
      </div>

      <div className="indicadores">
        <Indicador icone="predio" valor={contagem.aprovada} rotulo="Instituições aprovadas" cor="verde" />
        <Indicador icone="relogio" valor={contagem.pendente} rotulo="Aguardando análise" cor="dourado" />
        <Indicador icone="carta" valor={numeros?.total ?? '–'} rotulo="Cartinhas na campanha" cor="noite" />
        <Indicador icone="presente" valor={numeros?.atendidas ?? '–'} rotulo="Cartinhas com padrinho" cor="vermelho" />
      </div>

      {carregando && !dados && <CarregandoPagina />}
      {erro && <ErroCarregar erro={erro} tentar={recarregar} />}

      {dados && (
        <>
          {contagem.pendente > 0 && (
            <div className="alerta alerta--atencao" style={{ marginBottom: 16 }}>
              <Icone nome="alerta" />
              <span>
                {contagem.pendente} {contagem.pendente === 1 ? 'instituição aguarda' : 'instituições aguardam'} análise. Confira nome, contato e endereço antes de decidir.
              </span>
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <Abas
              valor={aba}
              onChange={setAba}
              opcoes={[
                { valor: 'pendente', rotulo: 'Pendentes', qtd: contagem.pendente },
                { valor: 'aprovada', rotulo: 'Aprovadas', qtd: contagem.aprovada },
                { valor: 'recusada', rotulo: 'Recusadas', qtd: contagem.recusada },
              ]}
            />
          </div>
          {filtradas.length ? (
            <div className="grade">
              {filtradas.map((inst) => (
                <CardInstituicao key={inst.id} inst={inst} aoAprovar={aprovar} aoRecusar={setRecusando} ocupado={ocupadoId === inst.id} />
              ))}
            </div>
          ) : (
            <div className="vazio card card--painel">
              <Mascote tamanho={110} />
              <h3>{aba === 'pendente' ? 'Nenhum cadastro esperando análise' : 'Nada por aqui'}</h3>
              <p>{aba === 'pendente' ? 'Quando uma casa de acolhimento se cadastrar, ela aparece aqui.' : 'Nenhuma instituição neste status.'}</p>
            </div>
          )}
        </>
      )}

      <Modal
        aberto={Boolean(recusando)}
        aoFechar={() => setRecusando(null)}
        titulo="Recusar esta instituição?"
        acoes={
          <>
            <Botao variante="contorno" onClick={() => setRecusando(null)}>
              Voltar
            </Botao>
            <Botao variante="primario" carregando={ocupadoId === recusando?.id} onClick={recusar}>
              Recusar cadastro
            </Botao>
          </>
        }
      >
        {recusando && (
          <p className="texto-2">
            <strong>{recusando.nome}</strong> não poderá cadastrar cartinhas nem receber presentes. Você pode aprovar depois, se mudar de ideia.
          </p>
        )}
      </Modal>
    </>
  );
}
