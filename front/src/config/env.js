/* Variáveis de ambiente (arquivo .env na raiz do projeto).
 * O Vite só expõe variáveis que começam com VITE_. */
export const env = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  router: import.meta.env.VITE_ROUTER || 'hash',
};
