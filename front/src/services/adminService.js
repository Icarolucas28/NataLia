import { http } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

export const adminService = {
  instituicoes: (status) => http.get(endpoints.adminInstituicoes(), { params: { status } }),
  instituicao: (id) => http.get(endpoints.adminInstituicao(id)),
  editarInstituicao: (id, dados) => http.put(endpoints.adminInstituicao(id), dados),
  aprovar: (id) => http.patch(endpoints.aprovarInstituicao(id)),
  recusar: (id) => http.patch(endpoints.recusarInstituicao(id)),
};
