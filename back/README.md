# back · API do NataLIA (FastAPI)

Liga o front ao banco (Supabase) e à IA. As rotas seguem exatamente `front/docs/CONTRATO_API.md`.

## Rodar

```powershell
.venv\Scripts\activate
uvicorn app.main:app --reload
```

A documentação, onde dá para testar cada rota, fica em http://localhost:8000/docs.
A instalação está no README da raiz.

## Organização

```
back/
├── app/
│   ├── main.py            liga tudo: CORS, rotas, pasta de fotos, /api/saude
│   ├── config.py          lê o .env
│   ├── db.py              conexão com o banco (SQL puro com psycopg)
│   ├── seguranca.py       senhas (bcrypt), login (JWT) e permissões por perfil
│   ├── rotas/             uma rota por assunto
│   │   ├── auth.py            POST /auth/login · GET /auth/me
│   │   ├── campanha.py        GET /campanha/numeros
│   │   ├── padrinhos.py       POST /padrinhos · GET/PUT /padrinhos/me
│   │   ├── recomendacoes.py   POST /recomendacoes  (chama a IA)
│   │   ├── apadrinhamentos.py GET/POST /apadrinhamentos
│   │   ├── pagamentos.py      página de pagamento simulado
│   │   ├── instituicoes.py    POST /instituicoes · GET /instituicoes/me(/cartinhas)
│   │   ├── cartinhas.py       POST/GET/PUT /cartinhas · PATCH /cartinhas/{id}/entregue
│   │   └── admin.py           /admin/instituicoes (listar, ver, editar, aprovar, recusar)
│   └── servicos/          regras usadas por várias rotas
│       ├── ia.py              conversões banco -> IA e chamada do recomendar()
│       ├── combinacao.py      "na_combinacao": melhor conjunto que cabe no orçamento
│       ├── pagamento.py       confirmar, cancelar e liberar pagamentos vencidos
│       ├── cartinhas.py       formato único da cartinha nas respostas
│       ├── fotos.py           salvar, apagar e montar o link das fotos
│       └── vocabulario.py     nomes (interesses, bairros) <-> ids do banco
├── scripts/criar_admin.py    cria o administrador (não existe tela para isso)
├── uploads/cartinhas/        fotos das cartinhas (o banco guarda só o caminho)
├── requirements.txt
└── .env                      senhas e endereços (não vai para o Git)
```

## Perfis e permissões

| Perfil | Tabela | Pode |
|---|---|---|
| `admin` | administrador | aprovar, recusar e editar instituições |
| `instituicao` | instituicao | cadastrar e editar cartinhas (se aprovada) e informar a entrega |
| `padrinho` | padrinho | receber sugestões, apadrinhar e pagar |

O mesmo e-mail não pode existir em dois perfis.

## Conversões para a IA (`app/servicos/ia.py`)

| Banco | IA |
|---|---|
| interesses `['arte', 'musica']` | `"arte\|musica"` |
| `escreveu_carta` true/false | `"Sim"` / `"Não"` |
| `valor_estimado` (Decimal) | float |
| `data_cadastro` | `dias_esperando` |
| interesses do padrinho + `hobbies_texto` | `"arte, musica, futebol"` |
| filhos | `"8-F-arte; 8-F-musica"` (um pedaço por interesse) |
| padrinho sem filhos | `None` |

A IA devolve mais de 30 colunas. O back envia ao front só os campos do contrato.

## Pagamento

Hoje: `PAGAMENTO_MODO=simulado`. O `pagamento_url` abre uma página de teste deste back, com os botões "Pagar (teste)" e "Cancelar".
Para usar um meio de pagamento real, troque `gerar_url()` em `servicos/pagamento.py` pela criação da cobrança e chame `confirmar()` ou `cancelar()` no webhook do serviço.

## Erros

Todo erro volta como `{ "detail": "mensagem" }`. O front mostra a mensagem na tela, então ela é escrita para o usuário.
