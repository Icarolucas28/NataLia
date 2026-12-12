/* Vocabulário único do sistema. Os valores (chaves) são os mesmos que o
 * back-end e o banco de dados usam; os rótulos são o que aparece na tela. */

export const PERFIS = {
  PADRINHO: 'padrinho',
  INSTITUICAO: 'instituicao',
  ADMIN: 'admin',
};

/* Status da cartinha (RN16): Disponível → Apadrinhada → Entregue
 *  disponivel  · esperando um padrinho
 *  apadrinhada · o padrinho pagou; a instituição compra o presente
 *  entregue    · a instituição entregou o presente à criança
 * O apadrinhamento usa os mesmos status (apadrinhada | entregue). */
export const STATUS_CARTINHA = {
  DISPONIVEL: 'disponivel',
  APADRINHADA: 'apadrinhada',
  ENTREGUE: 'entregue',
};

// Status da instituição (aprovação pelo administrador, RN04)
export const STATUS_INSTITUICAO = {
  PENDENTE: 'pendente',
  APROVADA: 'aprovada',
  RECUSADA: 'recusada',
};

export const ROTULOS_STATUS = {
  disponivel: 'Disponível',
  apadrinhada: 'Apadrinhada',
  entregue: 'Entregue',
  pendente: 'Em análise',
  aprovada: 'Aprovada',
  recusada: 'Recusada',
};

// Rota inicial de cada perfil depois do login
export const ROTA_INICIAL = {
  padrinho: '/padrinho/sugestoes',
  instituicao: '/instituicao/cartinhas',
  admin: '/admin/instituicoes',
};

// Foto da cartinha em papel (RNF06)
export const FOTO = {
  tipos: ['image/jpeg', 'image/png'],
  tamanhoMaxMB: 5,
};
