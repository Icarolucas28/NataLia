import { http } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

/* RF20 · números agregados da página inicial (nunca dados de crianças).
 * O back-end conta as cartinhas do ano pelo status:
 *   { total, disponiveis, apadrinhadas, entregues }
 * "atendidas" (com padrinho) = apadrinhadas + entregues, calculado aqui. */
export const campanhaService = {
  async numeros() {
    const n = await http.get(endpoints.numerosCampanha());
    const num = (v) => Number(v) || 0;
    const apadrinhadas = num(n?.apadrinhadas);
    const entregues = num(n?.entregues);
    return {
      total: num(n?.total),
      disponiveis: num(n?.disponiveis),
      apadrinhadas,
      entregues,
      atendidas: apadrinhadas + entregues,
    };
  },
};
