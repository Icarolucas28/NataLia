import { http } from '../api/httpClient';
import { endpoints } from '../api/endpoints';

// Monta multipart/form-data: a foto vai como arquivo (RF11)
function paraFormData(dados) {
  const fd = new FormData();
  Object.entries(dados).forEach(([chave, valor]) => {
    if (valor === undefined || valor === null || valor === '') return;
    if (Array.isArray(valor)) valor.forEach((v) => fd.append(chave, v));
    else fd.append(chave, valor);
  });
  return fd;
}

export const instituicaoService = {
  minha: () => http.get(endpoints.minhaInstituicao()),
  cartinhas: () => http.get(endpoints.minhasCartinhas()),
  cartinha: (id) => http.get(endpoints.cartinha(id)),
  criarCartinha: (dados) => http.post(endpoints.cartinhas(), paraFormData(dados)),
  editarCartinha: (id, dados) => http.put(endpoints.cartinha(id), paraFormData(dados)),
  marcarEntregue: (id) => http.patch(endpoints.marcarEntregue(id)),
};
