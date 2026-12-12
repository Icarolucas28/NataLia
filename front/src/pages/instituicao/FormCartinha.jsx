/* =====================================================================
 * NOVA / EDITAR CARTINHA (RF03 · RN01 · RN02 · RN03 · RNF06)
 * Só os dados mínimos do pedido do ano. Prévia ao vivo com o mesmo
 * componente <Cartinha /> que o padrinho vê.
 * ===================================================================== */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { instituicaoService } from '../../services/instituicaoService';
import { useAviso } from '../../context/AvisoContext';
import { Cartinha } from '../../components/cartinha/Cartinha';
import { Campo } from '../../components/ui/Campo';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { SeletorInteresses } from '../../components/ui/SeletorInteresses';
import { CarregandoPagina } from '../../components/ui/Carregando';
import { validarFoto, validarPrimeiroNome, semErros } from '../../utils/validacoes';
import { paraNumero } from '../../utils/formatadores';
import { FOTO } from '../../utils/constantes';
import { siteConfig } from '../../config/site.config';
import './Instituicao.css';

const VAZIO = {
  primeiro_nome: '', idade: '', genero: '', interesses: [],
  escreveu_carta: false, texto_carta: '',
  presente_pedido: '', categoria_pedido: '', valor_estimado: '',
};

export default function FormCartinha() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navegar = useNavigate();
  const avisar = useAviso();
  const entradaFoto = useRef(null);

  const [form, setForm] = useState(VAZIO);
  const [status, setStatus] = useState('disponivel');
  const [foto, setFoto] = useState(null); // File novo
  const [fotoUrl, setFotoUrl] = useState(null); // prévia (nova ou existente)
  const [removerFoto, setRemoverFoto] = useState(false);
  const [conferiu, setConferiu] = useState(false);
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(editando);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    instituicaoService
      .cartinha(id)
      .then((c) => {
        setForm({
          primeiro_nome: c.primeiro_nome,
          idade: c.idade,
          genero: c.genero || '',
          interesses: c.interesses,
          escreveu_carta: Boolean(c.escreveu_carta),
          texto_carta: c.texto_carta || '',
          categoria_pedido: c.categoria_pedido || '',
          presente_pedido: c.presente_pedido,
          valor_estimado: String(c.valor_estimado).replace('.', ','),
        });
        setStatus(c.status);
        setFotoUrl(c.foto_cartinha_url);
        setConferiu(Boolean(c.foto_cartinha_url));
      })
      .catch((e) => {
        avisar(e.message, 'erro');
        navegar('/instituicao/cartinhas');
      })
      .finally(() => setCarregando(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // libera a memória da prévia local
  useEffect(() => () => foto && URL.revokeObjectURL(fotoUrl), [foto, fotoUrl]);

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  function escolherFoto(e) {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    const problema = validarFoto(arquivo);
    if (problema) {
      setErros((x) => ({ ...x, foto: problema }));
      return;
    }
    setErros((x) => ({ ...x, foto: null }));
    setFoto(arquivo);
    setFotoUrl(URL.createObjectURL(arquivo));
    setRemoverFoto(false);
    setConferiu(false);
  }

  function tirarFoto() {
    setFoto(null);
    setFotoUrl(null);
    setRemoverFoto(true);
    setConferiu(false);
  }

  async function salvar(e) {
    e.preventDefault();
    const idade = Number(form.idade);
    const valor = paraNumero(form.valor_estimado);
    const v = {
      primeiro_nome: validarPrimeiroNome(form.primeiro_nome),
      idade: (!form.idade || idade < 0 || idade > 17) && 'Informe uma idade entre 0 e 17.',
      genero: !form.genero && 'Escolha uma opção.',
      interesses: !form.interesses.length && 'Marque pelo menos um interesse.',
      presente_pedido: !form.presente_pedido.trim() && 'Informe o presente pedido.',
      categoria_pedido: !form.categoria_pedido && 'Escolha o tipo do presente.',
      texto_carta: form.escreveu_carta && !form.texto_carta.trim() && 'Transcreva o texto da carta.',
      valor_estimado: (!valor || valor <= 0) && 'Informe o valor estimado.',
      conferiu: fotoUrl && !conferiu && 'Confirme que conferiu a imagem antes de salvar.',
    };
    setErros(v);
    if (!semErros(v)) return;

    const dados = {
      ...form,
      primeiro_nome: form.primeiro_nome.trim(),
      idade,
      escreveu_carta: form.escreveu_carta ? 'true' : 'false',
      texto_carta: form.escreveu_carta ? form.texto_carta.trim() : '',
      valor_estimado: valor,
      foto: foto || undefined,
      remover_foto: removerFoto ? 'true' : undefined,
    };
    setSalvando(true);
    try {
      if (editando) await instituicaoService.editarCartinha(id, dados);
      else await instituicaoService.criarCartinha(dados);
      avisar(editando ? 'Cartinha atualizada.' : `Cartinha de ${dados.primeiro_nome} cadastrada!`);
      navegar('/instituicao/cartinhas');
    } catch (err) {
      avisar(err.message, 'erro');
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <CarregandoPagina />;
  const bloqueada = editando && status !== 'disponivel';

  const previa = {
    ...form,
    idade: Number(form.idade) || null,
    valor_estimado: paraNumero(form.valor_estimado),
    foto_cartinha_url: fotoUrl,
    status: editando ? status : 'disponivel',
  };

  return (
    <>
      <Link to="/instituicao/cartinhas" className="voltar">
        <Icone nome="voltar" tamanho={16} /> Voltar para cartinhas
      </Link>
      <div className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">{editando ? 'Editar cartinha' : 'Nova cartinha'}</h1>
          <p>Transcreva o pedido deste ano. Não há perfil permanente da criança: só os dados mínimos do pedido.</p>
        </div>
      </div>

      <div className="form-cartinha">
        <form className="card card--painel form-cartinha__form" onSubmit={salvar} noValidate>
          <span className="sobrelinha" style={{ color: 'var(--verde)' }}>
            Dados do pedido
          </span>
          {bloqueada && <div className="alerta alerta--atencao">Esta cartinha já tem padrinho e não pode mais ser editada.</div>}
          <fieldset disabled={bloqueada} className="form-cartinha__campos">
            <Campo rotulo="Primeiro nome ou apelido" value={form.primeiro_nome} onChange={mudar('primeiro_nome')} ajuda="Sem sobrenome." erro={erros.primeiro_nome} autoComplete="off" />
            <div className="campos">
              <Campo rotulo="Idade" type="number" min="0" max="17" value={form.idade} onChange={mudar('idade')} erro={erros.idade} />
              <Campo rotulo="Gênero" como="select" value={form.genero} onChange={mudar('genero')} erro={erros.genero}>
                <option value="">Escolha…</option>
                <option value="F">Menina</option>
                <option value="M">Menino</option>
              </Campo>
            </div>
            <SeletorInteresses valor={form.interesses} onChange={(interesses) => setForm((f) => ({ ...f, interesses }))} erro={erros.interesses} />
            <label className="caixa-marcar">
              <input type="checkbox" checked={form.escreveu_carta} onChange={(e) => setForm((f) => ({ ...f, escreveu_carta: e.target.checked }))} />
              A própria criança escreveu a carta
            </label>
            {form.escreveu_carta && (
              <Campo rotulo="Texto da carta" como="textarea" rows={4} value={form.texto_carta} onChange={mudar('texto_carta')} erro={erros.texto_carta} ajuda="Transcreva sem sobrenome, endereço ou nome da instituição." />
            )}
            <Campo rotulo="Presente pedido" value={form.presente_pedido} onChange={mudar('presente_pedido')} erro={erros.presente_pedido} />
            <div className="campos">
              <Campo rotulo="Tipo do presente" como="select" value={form.categoria_pedido} onChange={mudar('categoria_pedido')} erro={erros.categoria_pedido}>
                <option value="">Escolha…</option>
                {siteConfig.listas.interesses.map((i) => (
                  <option key={i.valor} value={i.valor}>{i.rotulo}</option>
                ))}
              </Campo>
              <Campo rotulo="Valor estimado" prefixo="R$" inputMode="decimal" value={form.valor_estimado} onChange={mudar('valor_estimado')} erro={erros.valor_estimado} placeholder="0,00" />
            </div>

            <div className="campo">
              <span className="campo__rotulo">Foto da cartinha em papel · opcional</span>
              {fotoUrl ? (
                <div className="foto-escolhida">
                  <img src={fotoUrl} alt="Prévia da foto da cartinha" />
                  <div className="pilha" style={{ gap: 8 }}>
                    <strong className="mini">{foto ? foto.name : 'Foto atual'}</strong>
                    <div className="linha" style={{ gap: 8 }}>
                      <Botao variante="contorno" pequeno onClick={() => entradaFoto.current?.click()}>
                        Trocar
                      </Botao>
                      <Botao variante="perigo" pequeno icone="lixo" onClick={tirarFoto}>
                        Remover
                      </Botao>
                    </div>
                  </div>
                </div>
              ) : (
                <button type="button" className="zona-foto" onClick={() => entradaFoto.current?.click()}>
                  <Icone nome="imagem" tamanho={28} />
                  <strong>Selecionar imagem</strong>
                  <span>
                    JPG ou PNG, até {FOTO.tamanhoMaxMB} MB
                  </span>
                </button>
              )}
              <input ref={entradaFoto} type="file" accept={FOTO.tipos.join(',')} onChange={escolherFoto} hidden />
              {erros.foto && (
                <span className="campo__erro" role="alert">
                  {erros.foto}
                </span>
              )}
            </div>

            {fotoUrl && (
              <label className="caixa-marcar">
                <input type="checkbox" checked={conferiu} onChange={(e) => setConferiu(e.target.checked)} />
                Conferi que a imagem não mostra sobrenome, endereço, rosto da criança nem o nome da instituição.
              </label>
            )}
            {erros.conferiu && (
              <span className="campo__erro" role="alert">
                {erros.conferiu}
              </span>
            )}
          </fieldset>

          <div className="linha" style={{ justifyContent: 'flex-end' }}>
            <Botao variante="contorno" para="/instituicao/cartinhas">
              Cancelar
            </Botao>
            <Botao type="submit" variante="verde" carregando={salvando} disabled={bloqueada}>
              Salvar cartinha
            </Botao>
          </div>
        </form>

        <aside className="form-cartinha__previa">
          <span className="sobrelinha" style={{ color: 'var(--texto-2)' }}>
            Prévia · como o padrinho verá
          </span>
          <Cartinha cartinha={previa} previa />
        </aside>
      </div>
    </>
  );
}
