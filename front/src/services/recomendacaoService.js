import { http } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

/* O front NUNCA calcula a recomendação: ele só envia o orçamento.
 * A API (FastAPI) filtra, pontua (afinidade + Random Forest), combina e
 * explica, e devolve:
 * {
 *   orcamento, menor_valor_disponivel, total,
 *   sugestoes: [{ posicao, afinidade, motivo, prioridade, dias_esperando,
 *                 na_combinacao, cartinha: { id, primeiro_nome, idade, genero,
 *                 interesses, presente_pedido, valor_estimado, foto_cartinha_url } }]
 * } */
export const recomendacaoService = {
  buscar: (orcamento) => http.post(endpoints.recomendacoes(), { orcamento }),
};
