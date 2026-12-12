/* localStorage com proteção: em alguns navegadores/abas ele não existe
 * ou lança erro. Nunca guarde dados de crianças aqui. */
export const armazenamento = {
  ler(chave) {
    try {
      return window.localStorage.getItem(chave);
    } catch {
      return null;
    }
  },
  salvar(chave, valor) {
    try {
      window.localStorage.setItem(chave, valor);
    } catch {
      /* sem armazenamento: segue só em memória */
    }
  },
  remover(chave) {
    try {
      window.localStorage.removeItem(chave);
    } catch {
      /* ignora */
    }
  },
};
