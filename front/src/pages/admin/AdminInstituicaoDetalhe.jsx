/* ADMINISTRAÇÃO · DETALHE DA INSTITUIÇÃO
 * Dados (editáveis), números das cartinhas e aprovação. */
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { useCarregar } from '../../hooks/useCarregar';
import { useAviso } from '../../context/AvisoContext';
import { FormDadosInstituicao, validarInstituicao } from '../../components/instituicao/FormDadosInstituicao';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Status } from '../../components/ui/Status';
import { CarregandoPagina, ErroCarregar } from '../../components/ui/Carregando';
import { Avatar } from '../../components/cartinha/Avatar';
import { Indicador } from '../instituicao/GestaoCartinhas';
import { siglas } from './AdminInstituicoes';
import { formatarDataLonga, formatarMoeda } from '../../utils/formatadores';
import { semErros } from '../../utils/validacoes';
import '../instituicao/Instituicao.css';
import './Admin.css';

export default function AdminInstituicaoDetalhe() {
  const { id } = useParams();
  const avisar = useAviso();
  const { dados: inst, setDados, carregando, erro, recarregar } = useCarregar(() => adminService.instituicao(id), [id]);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState(null);
  const [erros, setErros] = useState({});
  const [ocupado, setOcupado] = useState(false);

  if (carregando && !inst) return <CarregandoPagina />;
  if (erro) return <ErroCarregar erro={erro} tentar={recarregar} />;

  function abrirEdicao() {
    setForm({ nome: inst.nome, cnpj: inst.cnpj || '', email: inst.email, telefone: inst.telefone, responsavel: inst.responsavel, endereco: inst.endereco, bairro: inst.bairro, cidade: inst.cidade });
    setErros({});
    setEditando(true);
  }

  async function salvar(e) {
    e.preventDefault();
    const v = validarInstituicao(form);
    setErros(v);
    if (!semErros(v)) return;
    setOcupado(true);
    try {
      const atualizada = await adminService.editarInstituicao(id, form);
      setDados((d) => ({ ...d, ...atualizada }));
      setEditando(false);
      avisar('Dados da instituição salvos.');
    } catch (err) {
      avisar(err.message, 'erro');
    } finally {
      setOcupado(false);
    }
  }

  async function mudarStatus(acao) {
    setOcupado(true);
    try {
      const atualizada = await (acao === 'aprovar' ? adminService.aprovar(id) : adminService.recusar(id));
      setDados((d) => ({ ...d, ...atualizada }));
      avisar(acao === 'aprovar' ? 'Instituição aprovada.' : 'Instituição recusada.');
    } catch (err) {
      avisar(err.message, 'erro');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      <Link to="/admin/instituicoes" className="voltar">
        <Icone nome="voltar" tamanho={16} /> Voltar às instituições
      </Link>

      <div className="detalhe-topo card card--painel card-decorado">
        <span className={`inst__sigla inst__sigla--${inst.status} inst__sigla--grande`}>{siglas(inst.nome)}</span>
        <div className="detalhe-topo__texto">
          <h1 className="titulo-secao">{inst.nome}</h1>
          <p className="texto-2">
            {inst.bairro} · {inst.cidade} · cadastrada em {formatarDataLonga(inst.criado_em)}
          </p>
        </div>
        <div className="linha" style={{ gap: 8 }}>
          <Status valor={inst.status} />
          {inst.status !== 'aprovada' && (
            <Botao variante="verde" pequeno icone="check" carregando={ocupado} onClick={() => mudarStatus('aprovar')}>
              Aprovar
            </Botao>
          )}
          {inst.status === 'pendente' && (
            <Botao variante="perigo" pequeno disabled={ocupado} onClick={() => mudarStatus('recusar')}>
              Recusar
            </Botao>
          )}
        </div>
      </div>

      <div className="indicadores" style={{ marginTop: 20 }}>
        <Indicador icone="carta" valor={inst.total_cartinhas} rotulo="Cartinhas do ano" cor="noite" />
        <Indicador icone="estrela" valor={inst.disponiveis} rotulo="Disponíveis" cor="dourado" />
        <Indicador icone="relogio" valor={inst.apadrinhadas} rotulo="Apadrinhadas" cor="azul" />
        <Indicador icone="presente" valor={inst.entregues} rotulo="Entregues" cor="verde" />
      </div>

      <div className="admin-duas">
        <section className="card card--painel pilha admin-duas__principal">
          <div className="linha entre">
            <h2 style={{ fontSize: '1.375rem' }}>Dados da instituição</h2>
            {!editando && (
              <Botao variante="contorno" pequeno icone="editar" onClick={abrirEdicao}>
                Editar
              </Botao>
            )}
          </div>
          {editando ? (
            <form className="pilha" onSubmit={salvar} noValidate>
              <FormDadosInstituicao form={form} setForm={setForm} erros={erros} />
              <div className="linha" style={{ justifyContent: 'flex-end' }}>
                <Botao variante="contorno" onClick={() => setEditando(false)}>
                  Cancelar
                </Botao>
                <Botao type="submit" variante="verde" carregando={ocupado}>
                  Salvar dados
                </Botao>
              </div>
            </form>
          ) : (
            <dl className="ficha">
              <div>
                <dt>Responsável</dt>
                <dd>{inst.responsavel || '—'}</dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd>{inst.email}</dd>
              </div>
              <div>
                <dt>Telefone</dt>
                <dd>{inst.telefone || '—'}</dd>
              </div>
              <div>
                <dt>Endereço</dt>
                <dd>
                  {inst.endereco} · {inst.bairro} · {inst.cidade}
                </dd>
              </div>
            </dl>
          )}
        </section>

        <section className="card card--painel pilha admin-duas__lado">
          <h2 style={{ fontSize: '1.375rem' }}>Cartinhas recentes</h2>
          <p className="mini texto-2">Visão de acompanhamento. Só a instituição edita as próprias cartinhas.</p>
          {inst.cartinhas_recentes.length ? (
            <ul className="lista-cartinhas">
              {inst.cartinhas_recentes.map((c) => (
                <li key={c.id}>
                  <Avatar nome={c.primeiro_nome} idade={c.idade} tamanho={34} />
                  <div>
                    <strong>
                      {c.primeiro_nome} · {c.idade} anos
                    </strong>
                    <span>
                      {c.presente_pedido} · {formatarMoeda(c.valor_estimado)}
                    </span>
                  </div>
                  <Status valor={c.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="texto-2">{inst.status === 'aprovada' ? 'Nenhuma cartinha cadastrada ainda.' : 'O cadastro de cartinhas é liberado após a aprovação.'}</p>
          )}
        </section>
      </div>
    </>
  );
}
