import { http } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

export const apadrinhamentoService = {
  meus: () => http.get(endpoints.meusApadrinhamentos()),
  /* Apadrinha as cartinhas escolhidas. O padrinho só paga: a instituição
   * compra o presente com o valor e informa a entrega à criança.
   * Resposta: { total, pagamento_url, apadrinhamentos[] } (ver docs/CONTRATO_API.md) */
  apadrinhar: (sugestoes) =>
    http.post(endpoints.meusApadrinhamentos(), {
      cartinha_ids: sugestoes.map((s) => s.cartinha.id),
      pontuacoes: Object.fromEntries(sugestoes.map((s) => [s.cartinha.id, s.afinidade])),
      justificativas: Object.fromEntries(sugestoes.map((s) => [s.cartinha.id, s.motivo])),
    }),
};
