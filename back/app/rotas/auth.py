"""Login dos três perfis (RF08 · RNF01 · RNF02)."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..db import get_db, um
from ..seguranca import gerar_token, montar_usuario, senha_confere, usuario_atual

router = APIRouter(prefix="/auth", tags=["Login"])


class Login(BaseModel):
    email: str
    senha: str


# Onde procurar o e-mail, na ordem
TABELAS = [
    ("admin", "select id_administrador as id, senha_hash from administrador where lower(email) = lower(%s)"),
    ("instituicao", "select id_instituicao as id, senha_hash from instituicao where lower(email) = lower(%s)"),
    ("padrinho", "select id_padrinho as id, senha_hash from padrinho where lower(email) = lower(%s)"),
]


@router.post("/login")
def login(dados: Login, conn=Depends(get_db)):
    email = dados.email.strip()
    for perfil, sql in TABELAS:
        conta = um(conn, sql, (email,))
        if conta and senha_confere(dados.senha, conta["senha_hash"]):
            return {"token": gerar_token(perfil, conta["id"]), "usuario": montar_usuario(conn, perfil, conta["id"])}
    raise HTTPException(401, "E-mail ou senha incorretos.")


@router.get("/me")
def eu(usuario=Depends(usuario_atual)):
    return usuario


def email_em_uso(conn, email):
    """O mesmo e-mail não pode existir em dois perfis (o login procura nas três tabelas)."""
    for _, sql in TABELAS:
        if um(conn, sql, (email.strip(),)):
            return True
    return False
