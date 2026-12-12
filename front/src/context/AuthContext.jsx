import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(authService.temSessao());

  // Ao abrir o site, recupera o usuário do token salvo
  useEffect(() => {
    if (!authService.temSessao()) return;
    authService
      .usuarioAtual()
      .then(setUsuario)
      .catch(() => authService.sair())
      .finally(() => setCarregando(false));
  }, []);

  // Token expirou (401 em qualquer chamada) → desloga
  useEffect(() => {
    const aoExpirar = () => {
      authService.sair();
      setUsuario(null);
    };
    window.addEventListener('natal:sessao-expirada', aoExpirar);
    return () => window.removeEventListener('natal:sessao-expirada', aoExpirar);
  }, []);

  const entrar = useCallback(async (email, senha) => {
    const u = await authService.entrar(email, senha);
    setUsuario(u);
    return u;
  }, []);

  const cadastrarPadrinho = useCallback(async (dados) => {
    const u = await authService.cadastrarPadrinho(dados);
    setUsuario(u);
    return u;
  }, []);

  const cadastrarInstituicao = useCallback(async (dados) => {
    const u = await authService.cadastrarInstituicao(dados);
    setUsuario(u);
    return u;
  }, []);

  const sair = useCallback(() => {
    authService.sair();
    setUsuario(null);
  }, []);

  // permite atualizar o nome/estado sem novo login (ex.: instituição aprovada)
  const recarregar = useCallback(async () => {
    const u = await authService.usuarioAtual();
    setUsuario(u);
    return u;
  }, []);

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, sair, cadastrarPadrinho, cadastrarInstituicao, recarregar, setUsuario }),
    [usuario, carregando, entrar, sair, cadastrarPadrinho, cadastrarInstituicao, recarregar],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
