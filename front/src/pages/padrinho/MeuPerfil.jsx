/* MEU PERFIL · os dados que definem a afinidade (valem na próxima busca) */
import { useEffect, useState } from 'react';
import { padrinhoService } from '../../services/padrinhoService';
import { useCarregar } from '../../hooks/useCarregar';
import { useAviso } from '../../context/AvisoContext';
import { useAuth } from '../../context/AuthContext';
import { Campo } from '../../components/ui/Campo';
import { Botao } from '../../components/ui/Botao';
import { SeletorInteresses } from '../../components/ui/SeletorInteresses';
import { EditorFilhos } from '../../components/padrinho/EditorFilhos';
import { CarregandoPagina, ErroCarregar } from '../../components/ui/Carregando';
import { EnfeiteCard } from '../../elementos/EnfeiteCard';
import { siteConfig } from '../../config/site.config';
import { inicial } from '../../utils/formatadores';
import './Padrinho.css';

const paraFormulario = (p) => ({
  nome: p.nome,
  cidade: p.cidade,
  bairro: p.bairro,
  interesses: p.interesses,
  preferencia_genero: p.preferencia_genero || '',
  filhos: p.filhos,
});

export default function MeuPerfil() {
  const avisar = useAviso();
  const { setUsuario } = useAuth();
  const { dados: perfil, setDados, carregando, erro, recarregar } = useCarregar(() => padrinhoService.meuPerfil(), []);
  const [form, setForm] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erroInteresses, setErroInteresses] = useState('');

  useEffect(() => {
    if (perfil) setForm(paraFormulario(perfil));
  }, [perfil]);

  if (carregando && !perfil) return <CarregandoPagina />;
  if (erro) return <ErroCarregar erro={erro} tentar={recarregar} />;
  if (!form) return null;

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function salvar(e) {
    e.preventDefault();
    if (!form.interesses.length) {
      setErroInteresses('Marque pelo menos um interesse.');
      return;
    }
    setErroInteresses('');
    setSalvando(true);
    try {
      const atualizado = await padrinhoService.atualizarPerfil({
        ...form,
        preferencia_genero: form.preferencia_genero || null,
        filhos: form.filhos.filter((f) => f.idade !== ''),
      });
      setDados(atualizado);
      setUsuario((u) => ({ ...u, nome: atualizado.nome }));
      avisar('Perfil salvo. As mudanças valem já na próxima busca.');
    } catch (err) {
      avisar(err.message, 'erro');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <span className="sobrelinha">Área do padrinho</span>
          <h1 className="titulo-pagina">Meu perfil</h1>
          <p>Esses dados definem a afinidade. As mudanças valem já na próxima busca.</p>
        </div>
      </div>

      <div className="perfil">
        <aside className="perfil__resumo card card--painel card-decorado">
          <EnfeiteCard tipo="azevinho" tamanho={64} posicao="canto-sup-dir" />
          <span className="perfil__avatar">{inicial(perfil.nome)}</span>
          <div>
            <h2 style={{ fontSize: '1.5rem' }}>{perfil.nome}</h2>
            <p className="texto-2">{perfil.email}</p>
          </div>
          <dl className="perfil__numeros">
            <div>
              <dt>Cartinhas apadrinhadas</dt>
              <dd>{perfil.cartinhas_apadrinhadas ?? 0}</dd>
            </div>
            <div>
              <dt>Presentes entregues</dt>
              <dd>{perfil.presentes_entregues ?? 0}</dd>
            </div>
          </dl>
          <Botao variante="contorno" bloco onClick={() => avisar('Alteração de senha chega na próxima versão.', 'erro')}>
            Alterar senha
          </Botao>
        </aside>

        <form className="perfil__form card card--painel" onSubmit={salvar} noValidate>
          <Campo rotulo="Nome" value={form.nome} onChange={mudar('nome')} />
          <div className="form-bloco">
            <h3 className="form-bloco__titulo">Afinidade</h3>
            <div className="campos">
              <Campo rotulo="Cidade" value={form.cidade} onChange={mudar('cidade')} />
              <Campo rotulo="Bairro" como="select" value={form.bairro} onChange={mudar('bairro')}>
                {siteConfig.listas.bairros.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </Campo>
            </div>
            <SeletorInteresses rotulo="Seus interesses · toque para marcar" valor={form.interesses} onChange={(interesses) => setForm((f) => ({ ...f, interesses }))} erro={erroInteresses} />
            <Campo rotulo="Preferência para presentear (opcional)" como="select" value={form.preferencia_genero} onChange={mudar('preferencia_genero')} ajuda="Só conta na sugestão se você marcar.">
              <option value="">Sem preferência</option>
              <option value="F">Prefiro presentear meninas</option>
              <option value="M">Prefiro presentear meninos</option>
            </Campo>
          </div>
          <div className="form-bloco">
            <h3 className="form-bloco__titulo">Filhos · opcional</h3>
            <EditorFilhos filhos={form.filhos} onChange={(filhos) => setForm((f) => ({ ...f, filhos }))} />
          </div>
          <div className="linha" style={{ justifyContent: 'flex-end' }}>
            <Botao variante="contorno" onClick={() => setForm(paraFormulario(perfil))}>
              Cancelar
            </Botao>
            <Botao type="submit" carregando={salvando}>
              Salvar alterações
            </Botao>
          </div>
        </form>
      </div>
    </>
  );
}
