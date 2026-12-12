/* =====================================================================
 * httpClient · a ÚNICA porta de saída do front para o back-end.
 *  - Coloca o token JWT no cabeçalho Authorization
 *  - Converte respostas de erro em ApiError (com status e mensagem)
 * Os services (src/services) usam só este arquivo; as telas usam só os
 * services. A URL da API vem de VITE_API_URL (arquivo .env).
 * ===================================================================== */
import { env } from '../config/env';
import { armazenamento } from '../utils/armazenamento';

const CHAVE_TOKEN = 'natal.token';

export class ApiError extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.detalhes = detalhes;
  }
}

export const token = {
  ler: () => armazenamento.ler(CHAVE_TOKEN),
  salvar: (valor) => armazenamento.salvar(CHAVE_TOKEN, valor),
  limpar: () => armazenamento.remover(CHAVE_TOKEN),
};

// Avisa o app quando a sessão expira (o AuthContext escuta este evento)
const avisarSessaoExpirada = () => window.dispatchEvent(new CustomEvent('natal:sessao-expirada'));

async function requisicao(metodo, caminho, corpo, { params } = {}) {
  // aceita URL completa (http://...) ou relativa (/api, atrás de um proxy)
  const url = new URL(env.apiUrl.replace(/\/$/, '') + caminho, window.location.origin);
  if (params) Object.entries(params).forEach(([k, v]) => v != null && url.searchParams.set(k, v));

  const ehFormData = corpo instanceof FormData;
  const cabecalhos = { Accept: 'application/json' };
  if (!ehFormData && corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  const jwt = token.ler();
  if (jwt) cabecalhos.Authorization = `Bearer ${jwt}`;

  let resposta;
  try {
    resposta = await fetch(url, {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : ehFormData ? corpo : JSON.stringify(corpo),
    });
  } catch {
    throw new ApiError(0, 'Não foi possível falar com o servidor. Verifique sua conexão.');
  }

  const dados = resposta.status === 204 ? null : await resposta.json().catch(() => null);
  if (!resposta.ok) {
    if (resposta.status === 401) avisarSessaoExpirada();
    // FastAPI devolve erros em { detail: "..." }
    const mensagem = typeof dados?.detail === 'string' ? dados.detail : 'Algo deu errado. Tente de novo.';
    throw new ApiError(resposta.status, mensagem, dados);
  }
  return dados;
}

export const http = {
  get: (caminho, opcoes) => requisicao('GET', caminho, undefined, opcoes),
  post: (caminho, corpo, opcoes) => requisicao('POST', caminho, corpo, opcoes),
  put: (caminho, corpo, opcoes) => requisicao('PUT', caminho, corpo, opcoes),
  patch: (caminho, corpo, opcoes) => requisicao('PATCH', caminho, corpo, opcoes),
  delete: (caminho, opcoes) => requisicao('DELETE', caminho, undefined, opcoes),
};
