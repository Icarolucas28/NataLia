/* =====================================================================
 * Contrato entre o front-end e a API (FastAPI).
 * Cada função devolve o caminho relativo a VITE_API_URL.
 * O back-end deve implementar exatamente estas rotas.
 * Veja a tabela completa (corpos e respostas) em docs/CONTRATO_API.md
 * ===================================================================== */
export const endpoints = {
  // Autenticação (RF08, RNF01, RNF02)
  login: () => '/auth/login', //                         POST
  eu: () => '/auth/me', //                               GET

  // Página pública (RF01, RF20)
  numerosCampanha: () => '/campanha/numeros', //         GET

  // Padrinho (RF02, RF04, RF05)
  cadastrarPadrinho: () => '/padrinhos', //              POST
  meuPerfil: () => '/padrinhos/me', //                   GET · PUT
  recomendacoes: () => '/recomendacoes', //              POST { orcamento } → motor de IA
  meusApadrinhamentos: () => '/apadrinhamentos', //      GET · POST { cartinha_ids } → pagamento

  // Instituição (RF03, RF06, RF09, RF10, RF17)
  cadastrarInstituicao: () => '/instituicoes', //        POST
  minhaInstituicao: () => '/instituicoes/me', //         GET
  minhasCartinhas: () => '/instituicoes/me/cartinhas', // GET
  cartinhas: () => '/cartinhas', //                      POST (multipart, foto opcional)
  cartinha: (id) => `/cartinhas/${id}`, //               GET · PUT
  marcarEntregue: (id) => `/cartinhas/${id}/entregue`, // PATCH · presente entregue à criança

  // Administração (RF07)
  adminInstituicoes: () => '/admin/instituicoes', //     GET ?status=
  adminInstituicao: (id) => `/admin/instituicoes/${id}`, // GET · PUT
  aprovarInstituicao: (id) => `/admin/instituicoes/${id}/aprovar`, // PATCH
  recusarInstituicao: (id) => `/admin/instituicoes/${id}/recusar`, // PATCH
};
