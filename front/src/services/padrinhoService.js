import { http } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

export const padrinhoService = {
  meuPerfil: () => http.get(endpoints.meuPerfil()),
  atualizarPerfil: (dados) => http.put(endpoints.meuPerfil(), dados),
};
