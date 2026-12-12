"""Instituição: cadastro próprio e consulta (RF03 · RF06). O administrador só aprova ou recusa."""
import re
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..db import ano_atual, get_db, iso, um
from ..seguranca import exigir, gerar_hash, gerar_token, montar_usuario
from ..servicos import cartinhas as svc_cartinhas
from ..servicos.vocabulario import id_bairro
from .auth import email_em_uso

router = APIRouter(prefix="/instituicoes", tags=["Instituição"])


class DadosInstituicao(BaseModel):
    nome: str
    cnpj: str
    email: str
    telefone: Optional[str] = None
    responsavel: Optional[str] = None
    endereco: str
    bairro: str
    cidade: str = "São Luís"


class NovaInstituicao(DadosInstituicao):
    senha: str


def validar_instituicao(dados: DadosInstituicao):
    """Confere os campos e devolve o CNPJ só com números."""
    cnpj = re.sub(r"\D", "", dados.cnpj or "")
    if not dados.nome.strip():
        raise HTTPException(400, "Informe o nome da instituição.")
    if len(cnpj) != 14:
        raise HTTPException(400, "Informe um CNPJ com 14 dígitos.")
    if "@" not in dados.email:
        raise HTTPException(400, "Informe um e-mail válido.")
    if not (dados.responsavel or "").strip():
        raise HTTPException(400, "Informe o nome do responsável.")
    if not dados.endereco.strip():
        raise HTTPException(400, "Informe o endereço da instituição.")
    return cnpj


SELECT_INSTITUICAO = """
    select i.id_instituicao as id, i.nome, i.cnpj, i.email, i.telefone, i.responsavel, i.endereco,
           b.nome as bairro, i.cidade, i.status, i.criado_em, i.validado_em,
           count(c.id_cartinha) as total_cartinhas,
           count(c.id_cartinha) filter (where c.status = 'disponivel') as disponiveis,
           count(c.id_cartinha) filter (where c.status = 'apadrinhada') as apadrinhadas,
           count(c.id_cartinha) filter (where c.status = 'entregue') as entregues
    from instituicao i
    join bairro b on b.id_bairro = i.fkid_bairro
    left join cartinha c on c.fkid_instituicao = i.id_instituicao and c.ano = %(ano)s
"""
GROUP_INSTITUICAO = "group by i.id_instituicao, b.nome"


def formatar_instituicao(i):
    return {**i, "cnpj": (i["cnpj"] or "").strip(), "criado_em": iso(i["criado_em"]), "validado_em": iso(i["validado_em"])}


def buscar_instituicao(conn, id_):
    i = um(conn, f"{SELECT_INSTITUICAO} where i.id_instituicao = %(id)s {GROUP_INSTITUICAO}", {"ano": ano_atual(), "id": id_})
    if not i:
        raise HTTPException(404, "Instituição não encontrada.")
    return formatar_instituicao(i)


@router.post("", status_code=201)
def cadastrar(dados: NovaInstituicao, conn=Depends(get_db)):
    cnpj = validar_instituicao(dados)
    if len(dados.senha) < 6:
        raise HTTPException(400, "A senha precisa ter pelo menos 6 caracteres.")
    if email_em_uso(conn, dados.email):
        raise HTTPException(409, "Este e-mail já está cadastrado. Tente entrar.")
    if um(conn, "select 1 from instituicao where cnpj = %s", (cnpj,)):
        raise HTTPException(409, "Já existe uma instituição com este CNPJ.")
    nova = um(conn, """
        insert into instituicao (nome, cnpj, fkid_bairro, endereco, telefone, email, responsavel, senha_hash, cidade)
        values (%s, %s, %s, %s, %s, %s, %s, %s, %s) returning id_instituicao""",
        (dados.nome.strip(), cnpj, id_bairro(conn, dados.bairro), dados.endereco.strip(), dados.telefone or None,
         dados.email.strip().lower(), dados.responsavel.strip(), gerar_hash(dados.senha), dados.cidade.strip() or "São Luís"))
    # nasce com status 'pendente' (padrão do banco): entra logada, mas só cadastra cartinhas depois de aprovada
    return {"token": gerar_token("instituicao", nova["id_instituicao"]),
            "usuario": montar_usuario(conn, "instituicao", nova["id_instituicao"])}


@router.get("/me")
def minha(usuario=Depends(exigir("instituicao")), conn=Depends(get_db)):
    return buscar_instituicao(conn, usuario["id"])


@router.get("/me/cartinhas")
def minhas_cartinhas(usuario=Depends(exigir("instituicao")), conn=Depends(get_db)):
    linhas = svc_cartinhas.buscar(conn, "where c.fkid_instituicao = %s and c.ano = %s", (usuario["id"], ano_atual()))
    return [svc_cartinhas.formatar(c) for c in linhas]
