"""
Senhas (bcrypt) e login (JWT).

Três perfis entram no sistema, cada um na sua tabela:
  admin       -> administrador
  padrinho    -> padrinho
  instituicao -> instituicao
O token guarda o perfil e o id; as rotas usam exigir("perfil") para barrar quem não pode.
"""
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import config
from .db import get_db, um

_bearer = HTTPBearer(auto_error=False)


# ---------- Senhas ----------
def gerar_hash(senha: str) -> str:
    return bcrypt.hashpw(senha.encode(), bcrypt.gensalt()).decode()


def senha_confere(senha: str, hash_salvo: str) -> bool:
    try:
        return bcrypt.checkpw(senha.encode(), hash_salvo.encode())
    except ValueError:            # hash inválido no banco
        return False


# ---------- Token ----------
def gerar_token(perfil: str, id_: int) -> str:
    agora = datetime.now(timezone.utc)
    dados = {"sub": f"{perfil}:{id_}", "perfil": perfil, "id": id_,
             "iat": agora, "exp": agora + timedelta(hours=config.jwt_horas)}
    return jwt.encode(dados, config.jwt_segredo, algorithm="HS256")


def _ler_token(credenciais):
    if credenciais is None:
        raise HTTPException(401, "Faça login para continuar.")
    try:
        return jwt.decode(credenciais.credentials, config.jwt_segredo, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Sua sessão expirou. Entre de novo.")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Sessão inválida. Entre de novo.")


# ---------- Usuário logado ----------
def montar_usuario(conn, perfil, id_):
    """Devolve o 'usuario' do contrato: { id, nome, email, perfil, instituicao_id?, status_instituicao? }"""
    if perfil == "admin":
        u = um(conn, "select id_administrador as id, nome, email from administrador where id_administrador = %s", (id_,))
    elif perfil == "padrinho":
        u = um(conn, "select id_padrinho as id, nome, email from padrinho where id_padrinho = %s", (id_,))
    elif perfil == "instituicao":
        u = um(conn, "select id_instituicao as id, nome, email, status from instituicao where id_instituicao = %s", (id_,))
        if u:
            u["instituicao_id"] = u["id"]
            u["status_instituicao"] = u.pop("status")
    else:
        u = None
    if not u:
        raise HTTPException(401, "Usuário não encontrado. Entre de novo.")
    u["perfil"] = perfil
    return u


def usuario_atual(credenciais: HTTPAuthorizationCredentials = Depends(_bearer), conn=Depends(get_db)):
    dados = _ler_token(credenciais)
    return montar_usuario(conn, dados["perfil"], dados["id"])


def exigir(*perfis):
    """Uso: usuario = Depends(exigir("padrinho"))"""
    def verificar(usuario=Depends(usuario_atual)):
        if usuario["perfil"] not in perfis:
            raise HTTPException(403, "Você não tem permissão para esta ação.")
        return usuario
    return verificar


def exigir_instituicao_aprovada(usuario=Depends(exigir("instituicao"))):
    if usuario["status_instituicao"] != "aprovada":
        raise HTTPException(403, "Sua instituição ainda não foi aprovada pelo administrador.")
    return usuario
