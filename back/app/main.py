"""
NataLIA · API (FastAPI)

Liga as três partes:
  front (React)  ->  esta API  ->  banco (Supabase/PostgreSQL)
                                  └->  IA (pasta ia/, chamada em /recomendacoes)

Rodar:  uvicorn app.main:app --reload      (dentro da pasta back, com o .venv ativado)
Documentação automática das rotas: http://localhost:8000/docs
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .config import config
from .db import pool
from .rotas import admin, apadrinhamentos, auth, campanha, cartinhas, instituicoes, padrinhos, pagamentos, recomendacoes
from .servicos.ia import ia_disponivel


@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    pool.open()                     # abre as conexões com o banco ao ligar
    yield
    pool.close()                    # e fecha ao desligar


app = FastAPI(title="NataLIA · API", version="1.0", lifespan=ciclo_de_vida)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.origens,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def erro_de_validacao(request: Request, exc: RequestValidationError):
    """Erros de formato viram uma frase em { detail }, que o front mostra na tela."""
    erro = exc.errors()[0] if exc.errors() else {}
    campo = ".".join(str(p) for p in erro.get("loc", []) if p not in ("body", "query", "path"))
    return JSONResponse(status_code=422, content={"detail": f"Confira o campo {campo or 'enviado'}: valor inválido ou faltando."})


for modulo in (auth, campanha, padrinhos, recomendacoes, apadrinhamentos, pagamentos, instituicoes, cartinhas, admin):
    app.include_router(modulo.router, prefix="/api")

config.pasta_uploads.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=config.pasta_uploads), name="uploads")


@app.get("/api/saude", tags=["Saúde"])
def saude():
    """Confere se o banco e a IA estão respondendo."""
    try:
        with pool.connection() as conn:
            conn.execute("select 1")
        banco = "ok"
    except Exception as erro:          # mostra o motivo para facilitar o diagnóstico
        banco = f"erro: {erro.__class__.__name__}"
    return {"api": "ok", "banco": banco, "ia": "ok" if ia_disponivel() else "modelo não treinado"}
