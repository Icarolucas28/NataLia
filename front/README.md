# Natal Solidário · Front-end

Front-end do **Sistema Inteligente de Recomendação para Apadrinhamento Solidário**
(Liga LIA · Ceuma). React + Vite, CSS puro com variáveis, identidade
**Natal elegante + Correio natalino**.

## Rodando

```bash
npm install
cp .env.example .env     # ajuste VITE_API_URL para a URL da API
npm run dev              # http://localhost:5173
```

O front não tem dados de exemplo: todas as telas leem da API real
(`VITE_API_URL`). Sem o back-end no ar, as telas mostram o aviso de erro
com o botão "Tentar de novo".

## Fluxo do apadrinhamento

1. O padrinho informa quanto quer contribuir.
2. O sistema recomenda cartinhas que cabem nesse valor.
3. O padrinho escolhe e **paga** (cartinha: `disponivel` → `apadrinhada`).
4. A instituição compra o presente com o valor pago.
5. A instituição entrega à criança e informa no sistema (`apadrinhada` → `entregue`).

O padrinho não compra nem leva presentes: ele só paga.

## As 3 áreas do sistema

| Área | Rotas | O que faz |
|---|---|---|
| **Apadrinhamento** | `/padrinho/*` | Sugestões por orçamento, confirmar e pagar, apadrinhamento confirmado, meus apadrinhamentos, perfil |
| **Instituição** | `/instituicao/*` | Gestão de cartinhas, nova/editar cartinha com prévia, informar entrega, tela "em análise" |
| **ADM** | `/admin/*` | Aprovar/recusar, criar e editar instituições, ver as cartinhas de cada uma |

Mais as páginas públicas: início, entrar, cadastro de padrinho e de instituição.

## Estrutura de pastas

```
src/
├── config/
│   ├── site.config.js      ← PAINEL DE CONTROLE: textos, cores, fontes, elementos (// EDITÁVEL)
│   └── env.js              ← lê o .env (URL da API, tipo de rota)
├── api/
│   ├── endpoints.js        ← todas as rotas da API em um lugar (contrato)
│   └── httpClient.js       ← fetch + token JWT + erros (única saída para a API)
├── services/               ← uma função por chamada (auth, padrinho, recomendação, …)
├── context/                ← Auth (login/perfil), Tema (config + modo escuro), Aviso, Seleção
├── hooks/                  ← useCarregar, useContagem, useNumeroAnimado
├── routes/                 ← mapa de telas e proteção por perfil
├── layouts/                ← um layout por área (público, padrinho, instituição, ADM)
├── components/
│   ├── ui/                 ← Botao, Campo, Status, Modal, Abas, Icone…
│   ├── cartinha/           ← <Cartinha /> (componente central), Avatar, CartinhaLinha
│   ├── layout/             ← Cabecalho, Rodape, Logo, PainelAuth
│   ├── padrinho/           ← EditorFilhos, EnvioAnimado
│   └── instituicao/        ← FormDadosInstituicao (usado também no ADM)
├── elementos/              ← ELEMENTOS NATALINOS (SVG): Mascote, SeloPostal, Carimbo,
│                              Guirlanda, VaralDeLuzes, VilaNatalina, ArvoreImpacto, Neve…
├── pages/                  ← as telas: publico/, padrinho/, instituicao/, admin/
├── styles/                 ← fontes, tokens (variáveis CSS) e base
└── utils/                  ← constantes (status, perfis), formatadores, validações
docs/CONTRATO_API.md        ← rotas e JSON que o back-end deve implementar
```

## Ligando no back-end, no banco e na IA

1. O back-end (FastAPI) implementa as rotas de `docs/CONTRATO_API.md`.
2. No `.env`: `VITE_API_URL=http://localhost:8000/api` (e CORS liberado na API).
3. Pronto: nenhuma tela muda. Só o `httpClient` fala com a API.

- **Banco de dados:** os campos usam os mesmos nomes das colunas
  (`primeiro_nome`, `valor_estimado`, `apadrinhado_em`, `entregue_em`…).
- **Números da página inicial:** `GET /campanha/numeros` devolve a contagem
  real das cartinhas por status; a árvore e a barra de progresso usam isso.
- **Pagamento:** `POST /apadrinhamentos` pode devolver `pagamento_url`; o
  front leva o padrinho até ele. O meio de pagamento é do back-end.
- **Modelo de IA:** o front só envia `POST /recomendacoes { orcamento }`.
  Afinidade, Random Forest, combinação e frase de motivo ficam no back-end.
- **Login:** o token JWT fica salvo e vai em `Authorization: Bearer …`.
  Um `401` desloga automaticamente.

## Personalização (bootcamp)

Tudo que pode ser trocado está marcado com `// EDITÁVEL` em
`src/config/site.config.js`:

- **Paleta global e cores por lugar:** céu da vila, janelas, botão do topo,
  faixa de correio, selo, carimbo, lâmpadas do varal, bolinhas da árvore…
- **Fontes:** título, texto e manuscrita.
- **Elementos:** mascote (`rena`, `boneco`, `pinguim`), modelo do selo
  (`estrela`, `pinheiro`, `sino`), enfeite dos cards, neve, varal, trenó,
  animação de envio, tema inicial.
- **Textos:** todo o conteúdo da página inicial, passos, FAQ e rodapé.

Para criar um **mascote** ou **selo** novo, adicione uma entrada no catálogo
em `src/elementos/Mascote.jsx` ou `src/elementos/SeloPostal.jsx` e coloque o
nome dela no config.

## Regras que a interface respeita

- Nenhuma foto, sobrenome ou endereço de criança; avatar com a inicial (RN02).
- Página pública só com números agregados (RF01).
- O padrinho só paga; a instituição compra e entrega o presente.
- Soma das cartinhas nunca passa do orçamento (RN06).
- Selo "Prioridade" com mais de 30 dias de espera (RN12).
- Instituição só cadastra cartinhas depois de aprovada (RF09).
- Foto da cartinha: JPG/PNG até 5 MB, com conferência obrigatória (RN03, RNF06).
- Textos com no mínimo 13 px, campos e botões de 40–52 px, foco visível,
  `prefers-reduced-motion` respeitado.

## Publicação

- **Vercel:** `VITE_ROUTER=browser` + o `vercel.json` incluso.
- **Qualquer hospedagem estática:** `VITE_ROUTER=hash` (padrão) e `npm run build`.
