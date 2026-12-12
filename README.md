# NataLIA · Sistema Inteligente de Recomendação para Apadrinhamento Solidário

LIGA LIA · CEUMA · São Luís

```
NataLIA/
├── banco/   PostgreSQL (Supabase): estrutura, dados iniciais e histórico
├── back/    API em FastAPI: liga o front, o banco e a IA
├── ia/      modelo de recomendação (scikit-learn), já treinado
├── front/   site em React + Vite
└── NataLIA.code-workspace   abre as 4 pastas juntas no VS Code
```

## Como as partes conversam

```
front (React, porta 5173)
   │  HTTP + JSON, com login por token (JWT)
   ▼
back (FastAPI, porta 8000) ──── SQL ────▶ banco (Supabase / PostgreSQL)
   │
   └── chama recomendar() ──▶ ia (modelos .joblib)
```

- O front **nunca** fala com o banco nem com a IA: só com o back.
- O back converte os dados do banco para o formato da IA (veja `back/app/servicos/ia.py`).
- O código da IA não foi alterado.

## Primeira vez (Windows)

Você precisa de: **Python 3.12** e **Node.js 20 ou mais novo**.
No instalador do Python, marque "Add Python to PATH".

### 1. Back

Abra um terminal no VS Code (Terminal > New Terminal), escolha a pasta **back** e rode:

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Abra o arquivo `back/.env` e troque `[SENHA-DO-BANCO]` pela senha do banco do Supabase.
Se esqueceu a senha: Supabase > Project Settings > Database > Reset database password.

Crie o administrador. Você digita a senha no terminal; ela não aparece enquanto digita:

```powershell
python -m scripts.criar_admin
```

### 2. Front

Num **segundo** terminal, na pasta **front**:

```powershell
npm install
```

## Para rodar (todo dia)

| Terminal | Pasta | Comando |
|---|---|---|
| 1 | back | `.venv\Scripts\activate` e depois `uvicorn app.main:app --reload` |
| 2 | front | `npm run dev` |

- Site: http://localhost:5173
- API (documentação automática): http://localhost:8000/docs
- Saúde da API: http://localhost:8000/api/saude deve mostrar `banco: ok` e `ia: ok`

## Teste rápido do fluxo completo

1. Cadastre uma instituição pelo site. Ela fica "Em análise".
2. Entre como administrador e aprove a instituição.
3. Entre como instituição e cadastre algumas cartinhas.
4. Cadastre um padrinho, informe um valor e veja as sugestões.
5. Escolha as cartinhas. Na página de **pagamento de teste**, clique em "Pagar (teste)".
6. Entre como instituição e marque a cartinha como "Entregue à criança".

## Regras importantes já garantidas

- A instituição se cadastra sozinha; o administrador só aprova ou recusa.
- Só instituição aprovada cadastra cartinhas, e só as cartinhas dela aparecem para os padrinhos.
- Uma cartinha só pode ter um padrinho. Se dois tentam ao mesmo tempo, o segundo recebe um aviso.
- O apadrinhamento é tudo ou nada: ou todas as cartinhas escolhidas, ou nenhuma.
- Um pagamento pendente por mais de 30 minutos, ou cancelado, devolve a cartinha para "disponível".
- A instituição só marca "entregue" depois que o pagamento foi confirmado.

## O que ainda falta decidir

- **Meio de pagamento real** (Mercado Pago, Pix…). Hoje o pagamento é simulado. Veja `back/app/servicos/pagamento.py`.
- **Bairros:** a IA conhece 8 bairros e o banco tem 161. O front oferece só os 8 por enquanto.
- **Idade 0 a 2 anos:** o cadastro aceita, mas a IA foi treinada com crianças de 3 a 17.
- **`preferencia_genero` do padrinho:** é salva, mas a IA não usa.
