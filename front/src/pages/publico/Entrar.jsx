import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAviso } from '../../context/AvisoContext';
import { PainelAuth } from '../../components/layout/PainelAuth';
import { Campo } from '../../components/ui/Campo';
import { Botao } from '../../components/ui/Botao';
import { validarLogin, semErros } from '../../utils/validacoes';
import { ROTA_INICIAL } from '../../utils/constantes';
import { siteConfig } from '../../config/site.config';

export default function Entrar() {
  const { entrar } = useAuth();
  const avisar = useAviso();
  const navegar = useNavigate();
  const local = useLocation();
  const [form, setForm] = useState({ email: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    const v = validarLogin(form);
    setErros(v);
    setErroGeral('');
    if (!semErros(v)) return;
    setEnviando(true);
    try {
      const usuario = await entrar(form.email, form.senha);
      avisar(`Bem-vindo, ${usuario.nome}!`);
      navegar(local.state?.de?.startsWith(`/${usuario.perfil}`) ? local.state.de : ROTA_INICIAL[usuario.perfil], { replace: true });
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <PainelAuth
      sobrelinha={`${siteConfig.campanha.nome} · ${siteConfig.campanha.ano}`}
      extra={
        <p className="auth__bilhete">
          “Toda cartinha merece uma resposta.”
          <span>— Correio do Polo Norte</span>
        </p>
      }
      titulo="Que bom ter você de volta."
      texto="Entre para acompanhar suas cartinhas, do pagamento até o presente chegar à criança."
      formulario={
        <>
          <div>
            <span className="sobrelinha">Bem-vindo de volta</span>
            <h2>Entre na sua conta</h2>
            <p className="texto-2">Use o e-mail e a senha cadastrados.</p>
          </div>
          <form onSubmit={enviar} noValidate>
            {erroGeral && (
              <div className="alerta alerta--erro" role="alert">
                {erroGeral}
              </div>
            )}
            <Campo rotulo="E-mail" type="email" autoComplete="email" value={form.email} onChange={mudar('email')} erro={erros.email} />
            <Campo rotulo="Senha" type="password" autoComplete="current-password" value={form.senha} onChange={mudar('senha')} erro={erros.senha} />
            <button type="button" className="link mini" style={{ alignSelf: 'flex-end' }} onClick={() => avisar('Recuperação de senha chega na próxima versão.', 'erro')}>
              Esqueci a senha
            </button>
            <Botao type="submit" bloco carregando={enviando}>
              Entrar
            </Botao>
          </form>
          <div className="auth__outras">
            <span className="texto-2">Ainda não tem conta?</span>
            <div className="linha" style={{ gap: 10 }}>
              <Botao variante="contorno" para="/cadastro/padrinho" className="auth__opcao auth__opcao--padrinho">
                Quero apadrinhar
              </Botao>
              <Botao variante="contorno" para="/cadastro/instituicao" className="auth__opcao auth__opcao--instituicao">
                Sou uma instituição
              </Botao>
            </div>
          </div>
        </>
      }
    />
  );
}
