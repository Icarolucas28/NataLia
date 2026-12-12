import { http, token } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

export const authService = {
  async entrar(email, senha) {
    const resposta = await http.post(endpoints.login(), { email: email.trim(), senha });
    token.salvar(resposta.token);
    return resposta.usuario;
  },
  usuarioAtual: () => http.get(endpoints.eu()),
  temSessao: () => Boolean(token.ler()),
  sair: () => token.limpar(),
  // cadastros devolvem token + usuário: a pessoa já entra logada
  async cadastrarPadrinho(dados) {
    const resposta = await http.post(endpoints.cadastrarPadrinho(), dados);
    token.salvar(resposta.token);
    return resposta.usuario;
  },
  async cadastrarInstituicao(dados) {
    const resposta = await http.post(endpoints.cadastrarInstituicao(), dados);
    token.salvar(resposta.token);
    return resposta.usuario;
  },
};
