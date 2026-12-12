# Contrato entre o front-end e a API

Este é o acordo entre o time de front e o time de back-end (FastAPI).
O front chama **exatamente** estas rotas, com estes formatos. Todas estão
listadas em `src/api/endpoints.js`.

- Base: `VITE_API_URL` (ex.: `http://localhost:8000/api`)
- Formato: JSON, nomes de campos em `snake_case` (iguais às colunas do banco)
- Datas: ISO 8601 (`2026-12-09T14:30:00Z`)
- Autenticação: `Authorization: Bearer <token JWT>` (RNF02)
- Erros: status HTTP + `{ "detail": "mensagem para o usuário" }` (padrão do FastAPI).
  O front mostra o `detail` direto na tela, então escreva a mensagem para o usuário.
- `401` em qualquer rota desloga o usuário automaticamente
- CORS: libere a origem do front (ex.: `http://localhost:5173`)

## Fluxo do apadrinhamento

```
1. Padrinho informa o valor      →  POST /recomendacoes { orcamento }
2. Sistema recomenda cartinhas   ←  sugestoes[] (filtradas, pontuadas e explicadas)
3. Padrinho escolhe e paga       →  POST /apadrinhamentos { cartinha_ids[] }
                                    cartinhas: disponivel → apadrinhada
4. Instituição compra o presente    (fora do sistema, com o valor pago)
5. Instituição informa a entrega →  PATCH /cartinhas/{id}/entregue
                                    cartinha: apadrinhada → entregue
```

O padrinho **não** compra nem leva presentes: ele só paga. A instituição
compra o presente e entrega à criança.

## Fluxo de dados

```
Tela (pages/)  →  service (services/)  →  httpClient (api/)  →  FastAPI  →  PostgreSQL
                                                                  └──→  modelo de IA (scikit-learn)
```

As telas nunca chamam `fetch` direto: só os services. O front **nunca**
calcula a recomendação; ele envia o orçamento e recebe a lista pronta.

## Status (vocabulário único)

| Entidade | Valores |
|---|---|
| Cartinha | `disponivel` → `apadrinhada` → `entregue` |
| Apadrinhamento | `apadrinhada`, `entregue` (acompanha o status da cartinha) |
| Instituição | `pendente`, `aprovada`, `recusada` |

Definidos em `src/utils/constantes.js`.

## Autenticação

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| POST | `/auth/login` | `{ email, senha }` | `{ token, usuario }` |
| GET | `/auth/me` | — | `usuario` |

`usuario` = `{ id, nome, email, perfil: "padrinho" | "instituicao" | "admin", instituicao_id?, status_instituicao? }`

## Página pública (árvore e números da página inicial)

| Método | Rota | Resposta |
|---|---|---|
| GET | `/campanha/numeros` | `{ total, disponiveis, apadrinhadas, entregues }` |

Contagem das cartinhas da campanha do ano, **por status**:

```json
{ "total": 60, "disponiveis": 14, "apadrinhadas": 30, "entregues": 16 }
```

- `total` = todas as cartinhas do ano
- `disponiveis` / `apadrinhadas` / `entregues` = quantas estão em cada status

O front calcula "com padrinho" = `apadrinhadas + entregues`. Esse valor
acende as bolinhas da árvore e preenche a barra de progresso. Rota pública,
sem login, e nunca devolve dados de crianças (RF01, RF20).

## Padrinho

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| POST | `/padrinhos` | `{ nome, email, senha, cidade, bairro, interesses[], preferencia_genero, filhos[] }` | `{ token, usuario }` |
| GET | `/padrinhos/me` | — | `perfil` |
| PUT | `/padrinhos/me` | `{ nome, cidade, bairro, interesses[], preferencia_genero, filhos[] }` | `perfil` |

`filhos[]` = `[{ idade, genero, interesses[] }]` (tabela `filhos_padrinho`)

`perfil` = dados acima + `{ email, cartinhas_apadrinhadas, presentes_entregues }`

### Recomendação (motor de IA)

`POST /recomendacoes` com `{ "orcamento": 150 }`

```json
{
  "orcamento": 150,
  "menor_valor_disponivel": 25.0,
  "total": 18,
  "sugestoes": [
    {
      "posicao": 1,
      "afinidade": 86,          // nota 0–100 da IA; o front mostra só a faixa, sem %
      "motivo": "Vocês gostam de eletrônicos e música.",
      "prioridade": true,
      "dias_esperando": 95,
      "na_combinacao": true,
      "cartinha": {
        "id": 1001, "primeiro_nome": "Ana", "idade": 9, "genero": "F",
        "interesses": ["leitura"], "presente_pedido": "Coleção de livros", "categoria_pedido": "leitura",
        "escreveu_carta": true, "texto_carta": "Querido Papai Noel…",
        "valor_estimado": 68.8, "foto_cartinha_url": null, "status": "disponivel"
      }
    }
  ]
}
```

O back-end faz: **Filtrar** (disponíveis com valor ≤ orçamento) → **Pontuar**
(afinidade + Random Forest) → **Combinar** (marca `na_combinacao`, soma ≤
orçamento) → **Explicar** (`motivo`). `menor_valor_disponivel` é `null`
quando não há nenhuma cartinha disponível.

### Apadrinhamentos (escolher e pagar)

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/apadrinhamentos` | — | `apadrinhamento[]` do padrinho logado |
| POST | `/apadrinhamentos` | `{ cartinha_ids[], pontuacoes{}, justificativas{} }` | `{ total, pagamento_url, apadrinhamentos[] }` |

`apadrinhamento` = `{ id, status, apadrinhado_em, entregue_em, pontuacao, justificativa, cartinha, instituicao: { nome } }`

Resposta do `POST`:

```json
{
  "total": 118.8,
  "pagamento_url": "https://pagamento.exemplo/checkout/abc123",
  "apadrinhamentos": [ { "id": 1, "status": "apadrinhada", "cartinha": { }, "instituicao": { "nome": "..." } } ]
}
```

- `pagamento_url` é **opcional**: se vier, o front mostra o botão
  "Ir para o pagamento" (gateway/Pix definido pelo back-end). Se vier `null`,
  o front mostra só "Apadrinhamento registrado".
- `pontuacoes` e `justificativas` são objetos `{ cartinha_id: valor }`, para
  guardar a nota e o motivo da recomendação no apadrinhamento.

Regras que o back-end precisa garantir:
- só cartinhas `disponivel` podem ser apadrinhadas (`409` se outra pessoa já apadrinhou)
- tudo ou nada: todas as cartinhas do pedido ou nenhuma (`409`)
- a soma dos `valor_estimado` é o valor a pagar
- o apadrinhamento nasce com pagamento `pendente`; o back muda para `pago`,
  `falhou` ou `estornado` quando o meio de pagamento avisar. Se falhar ou for
  estornado, a cartinha volta a `disponivel`.

## Instituição

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| POST | `/instituicoes` | `{ nome, cnpj, email, senha, telefone, responsavel, endereco, bairro, cidade }` | `{ token, usuario }` (status `pendente`) |
| GET | `/instituicoes/me` | — | `instituicao` |
| GET | `/instituicoes/me/cartinhas` | — | `cartinha[]` com `apadrinhado_em`, `entregue_em` |
| POST | `/cartinhas` | **multipart**: campos + `foto` (opcional) | `cartinha` |
| GET | `/cartinhas/{id}` | — | `cartinha` |
| PUT | `/cartinhas/{id}` | **multipart**: campos + `foto` + `remover_foto` | `cartinha` |
| PATCH | `/cartinhas/{id}/entregue` | — | `cartinha` (status `entregue`, com `entregue_em`) |

Campos da cartinha: `primeiro_nome, idade, genero, interesses (repetido), escreveu_carta ("true"/"false"), texto_carta, presente_pedido, categoria_pedido, valor_estimado`.

- `categoria_pedido` é uma das 7 categorias (tabela `categoria`); vai para a IA como categoria do presente.
- `texto_carta` só é obrigatório quando `escreveu_carta` é `true`.
- A cartinha guarda `ano`; a campanha considera só as cartinhas do ano atual.

### Interesses (vocabulário único)

Em todas as rotas, `interesses` usa **só** as 7 categorias do modelo de IA,
escritas exatamente assim (iguais à tabela `categoria`):

`brinquedo` · `esporte` · `leitura` · `arte` · `eletronico` · `ar_livre` · `musica`

O front mostra rótulos bonitos ("Eletrônicos e games", "Ar livre"), mas envia e
recebe sempre esses valores. A lista fica em `site.config.js` (`listas.interesses`).
Foto: JPG ou PNG até 5 MB, salva em pasta; o banco guarda só o caminho (RF11).

`PATCH /cartinhas/{id}/entregue` é chamado quando a instituição já comprou
o presente e o entregou à criança. Só vale para cartinhas `apadrinhada`.

## Administração

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/admin/instituicoes?status=` | — | `instituicao[]` com contagens |
| GET | `/admin/instituicoes/{id}` | — | `instituicao` + contagens + `cartinhas_recentes[]` |
| PUT | `/admin/instituicoes/{id}` | dados da instituição | `instituicao` |
| PATCH | `/admin/instituicoes/{id}/aprovar` | — | `instituicao` |
| PATCH | `/admin/instituicoes/{id}/recusar` | — | `instituicao` |

`instituicao` = `{ id, nome, cnpj, email, telefone, responsavel, endereco, bairro, cidade, status, criado_em }`

Contagens = `{ total_cartinhas, disponiveis, apadrinhadas, entregues }`

A instituição se cadastra sozinha (`POST /instituicoes`); o administrador só
aprova ou recusa. A conta do administrador é criada direto no banco pelo back.

O painel do administrador usa `GET /campanha/numeros` para os números do topo.
