import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAviso } from '../../context/AvisoContext';
import { PainelAuth } from '../../components/layout/PainelAuth';
import { Campo } from '../../components/ui/Campo';
import { Botao } from '../../components/ui/Botao';
import { SeletorInteresses } from '../../components/ui/SeletorInteresses';
import { EditorFilhos } from '../../components/padrinho/EditorFilhos';
import { emailValido, validarSenha, semErros } from '../../utils/validacoes';
import { siteConfig } from '../../config/site.config';

export default function CadastroPadrinho() {
  const { cadastrarPadrinho } = useAuth();
  const avisar = useAviso();
  const navegar = useNavigate();
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    cidade: 'São Luís',
    bairro: '',
    interesses: [],
    preferencia_genero: '',
    filhos: [],
  });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    const v = {
      nome: !form.nome.trim() && 'Informe seu nome.',
      email: !emailValido(form.email) && 'Informe um e-mail válido.',
      senha: validarSenha(form.senha),
      bairro: !form.bairro && 'Escolha seu bairro.',
      interesses: !form.interesses.length && 'Marque pelo menos um interesse.',
    };
    setErros(v);
    if (!semErros(v)) return;
    setEnviando(true);
    setErroGeral('');
    try {
      await cadastrarPadrinho({ ...form, preferencia_genero: form.preferencia_genero || null });
      avisar('Perfil criado! Agora informe seu orçamento.');
      navegar('/padrinho/sugestoes', { replace: true });
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <PainelAuth
      sobrelinha="Cadastro · Padrinho ou madrinha"
      titulo="Seu perfil ajuda a escolher."
      texto="A afinidade com cada cartinha é calculada a partir destes dados. Nada aqui é mostrado para outras pessoas."
      lista={[
        { titulo: 'Interesses em comum', texto: 'Leitura, esporte, arte e outros gostos.' },
        { titulo: 'Proximidade', texto: 'O bairro aproxima você de instituições perto de casa.' },
        { titulo: 'Filhos (opcional)', texto: 'Idade e gostos dos seus filhos aproximam cartinhas parecidas.' },
      ]}
      formulario={
        <>
          <div>
            <h2>Crie seu perfil</h2>
            <p className="texto-2 mini">
              Já tem conta?{' '}
              <Link className="link" to="/entrar">
                Entre por aqui.
              </Link>
            </p>
          </div>
          <div className="passos-form" aria-hidden="true">
            <span>1 · Acesso</span>
            <span>2 · Afinidade</span>
            <span>3 · Filhos · opcional</span>
          </div>
          <form onSubmit={enviar} noValidate>
            {erroGeral && (
              <div className="alerta alerta--erro" role="alert">
                {erroGeral}
              </div>
            )}
            <div className="form-bloco">
              <h3 className="form-bloco__titulo">
                <span>1</span> Acesso
              </h3>
              <Campo rotulo="Nome" value={form.nome} onChange={mudar('nome')} erro={erros.nome} autoComplete="given-name" />
              <div className="campos">
                <Campo rotulo="E-mail" type="email" value={form.email} onChange={mudar('email')} erro={erros.email} autoComplete="email" />
                <Campo rotulo="Senha" type="password" value={form.senha} onChange={mudar('senha')} erro={erros.senha} ajuda="Mínimo de 6 caracteres." autoComplete="new-password" />
              </div>
            </div>

            <div className="form-bloco">
              <h3 className="form-bloco__titulo">
                <span>2</span> Afinidade
              </h3>
              <div className="campos">
                <Campo rotulo="Cidade" value={form.cidade} onChange={mudar('cidade')} />
                <Campo rotulo="Bairro" como="select" value={form.bairro} onChange={mudar('bairro')} erro={erros.bairro}>
                  <option value="">Escolha…</option>
                  {siteConfig.listas.bairros.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </Campo>
              </div>
              <SeletorInteresses rotulo="Seus interesses · toque para marcar" valor={form.interesses} onChange={(interesses) => setForm((f) => ({ ...f, interesses }))} erro={erros.interesses} />
              <Campo
                rotulo="Preferência para presentear (opcional)"
                como="select"
                value={form.preferencia_genero}
                onChange={mudar('preferencia_genero')}
                ajuda="Só conta na sugestão se você marcar."
              >
                <option value="">Sem preferência</option>
                <option value="F">Prefiro presentear meninas</option>
                <option value="M">Prefiro presentear meninos</option>
              </Campo>
            </div>

            <div className="form-bloco">
              <h3 className="form-bloco__titulo">
                <span>3</span> Filhos · opcional
              </h3>
              <EditorFilhos filhos={form.filhos} onChange={(filhos) => setForm((f) => ({ ...f, filhos }))} />
            </div>

            <Botao type="submit" bloco carregando={enviando}>
              Criar meu perfil
            </Botao>
            <p className="texto-2 mini" style={{ textAlign: 'center' }}>
              Ao criar o perfil, você concorda com o uso destes dados apenas para sugerir cartinhas.
            </p>
          </form>
        </>
      }
    />
  );
}
