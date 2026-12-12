# banco · PostgreSQL no Supabase

O banco de verdade está no **Supabase**, no projeto **"projeto grinch"** (organização natalia).
Os arquivos desta pasta servem para **recriar** o banco ou para **estudar** a estrutura.

| Arquivo | Para quê |
|---|---|
| `01_estrutura.sql` | Todas as tabelas, regras e índices, iguais ao Supabase hoje |
| `02_dados_iniciais.sql` | As 7 categorias da IA e os 161 bairros |
| `historico_2026-12-09_atualizacao.sql` | A atualização já aplicada em 09/12. **Não rode de novo** |

Para recriar o banco do zero, rode no SQL Editor nesta ordem: `01` e depois `02`.

## Tabelas

| Tabela | Guarda |
|---|---|
| administrador | Quem valida as instituições. É criado pelo back (`python -m scripts.criar_admin`) |
| instituicao | Cadastro próprio. `status`: pendente → aprovada / recusada |
| padrinho, padrinho_interesse | O padrinho e os gostos dele |
| filho_padrinho, filho_interesse | Os filhos do padrinho e os gostos de cada um |
| cartinha, cartinha_interesse | O pedido do ano. `status`: disponivel → apadrinhada → entregue |
| apadrinhamento | Quem apadrinhou, o valor e o pagamento (`pendente`, `pago`, `falhou`, `estornado`) |
| categoria | As 7 categorias da IA. **Os nomes não podem mudar** |
| bairro | Bairros de São Luís |

## Regras que o próprio banco garante

- Os status só aceitam os valores da lista.
- Uma cartinha só pode ter um apadrinhamento com pagamento pendente ou pago (índice `uma_reserva_ativa_por_cartinha`).
- A idade vai de 0 a 17 anos, e o valor estimado de R$ 1 a R$ 1.000.
- O RLS está ligado em todas as tabelas, e a API pública do Supabase não acessa nada. Só o back, com a senha do banco, lê e grava.

Para conectar o VS Code ao banco, use a extensão SQLTools com o driver PostgreSQL.
Os dados ficam em Supabase > Connect > Direct > **Session pooler**.
