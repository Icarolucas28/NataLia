"""Administração: o administrador só valida as instituições (RF07 · RN04)."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from ..db import ano_atual, get_db, um, varios
from ..seguranca import exigir
from ..servicos import cartinhas as svc
from ..servicos.vocabulario import id_bairro
from .instituicoes import (GROUP_INSTITUICAO, SELECT_INSTITUICAO, DadosInstituicao, buscar_instituicao,
                           formatar_instituicao, validar_instituicao)

router = APIRouter(prefix="/admin/instituicoes", tags=["Administração"], dependencies=[Depends(exigir("admin"))])


@router.get("")
def listar(status: Optional[str] = None, conn=Depends(get_db)):
    if status and status not in ("pendente", "aprovada", "recusada"):
        raise HTTPException(400, "Status inválido.")
    filtro = "where i.status = %(status)s" if status else ""
    linhas = varios(conn, f"{SELECT_INSTITUICAO} {filtro} {GROUP_INSTITUICAO} order by i.criado_em desc",
                    {"ano": ano_atual(), "status": status})
    return [formatar_instituicao(i) for i in linhas]


@router.get("/{id_instituicao}")
def detalhe(id_instituicao: int, conn=Depends(get_db)):
    inst = buscar_instituicao(conn, id_instituicao)
    recentes = svc.buscar(conn, "where c.fkid_instituicao = %s", (id_instituicao,), limite="limit 10")
    inst["cartinhas_recentes"] = [svc.formatar(c, completa=False) for c in recentes]
    return inst


@router.put("/{id_instituicao}")
def editar(id_instituicao: int, dados: DadosInstituicao, conn=Depends(get_db)):
    buscar_instituicao(conn, id_instituicao)
    cnpj = validar_instituicao(dados)
    if um(conn, "select 1 from instituicao where cnpj = %s and id_instituicao <> %s", (cnpj, id_instituicao)):
        raise HTTPException(409, "Já existe outra instituição com este CNPJ.")
    if um(conn, "select 1 from instituicao where lower(email) = lower(%s) and id_instituicao <> %s", (dados.email.strip(), id_instituicao)):
        raise HTTPException(409, "Já existe outra instituição com este e-mail.")
    conn.execute("""
        update instituicao set nome = %s, cnpj = %s, email = %s, telefone = %s, responsavel = %s,
               endereco = %s, fkid_bairro = %s, cidade = %s
        where id_instituicao = %s""",
        (dados.nome.strip(), cnpj, dados.email.strip().lower(), dados.telefone or None, dados.responsavel.strip(),
         dados.endereco.strip(), id_bairro(conn, dados.bairro), dados.cidade.strip() or "São Luís", id_instituicao))
    return detalhe(id_instituicao, conn)


def _validar(conn, id_instituicao, novo_status, admin):
    buscar_instituicao(conn, id_instituicao)
    conn.execute("""update instituicao set status = %s, fkid_validado_por = %s, validado_em = now()
                    where id_instituicao = %s""", (novo_status, admin["id"], id_instituicao))
    return buscar_instituicao(conn, id_instituicao)


@router.patch("/{id_instituicao}/aprovar")
def aprovar(id_instituicao: int, admin=Depends(exigir("admin")), conn=Depends(get_db)):
    return _validar(conn, id_instituicao, "aprovada", admin)


@router.patch("/{id_instituicao}/recusar")
def recusar(id_instituicao: int, admin=Depends(exigir("admin")), conn=Depends(get_db)):
    return _validar(conn, id_instituicao, "recusada", admin)
