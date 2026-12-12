"""Padrinho: cadastro e perfil (RF02 · RF04)."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..db import get_db, um, varios
from ..seguranca import exigir, gerar_hash, gerar_token, montar_usuario
from ..servicos.vocabulario import id_bairro, ids_categorias, nomes_interesses
from .auth import email_em_uso

router = APIRouter(prefix="/padrinhos", tags=["Padrinho"])


class Filho(BaseModel):
    idade: int | str | None = None
    genero: Optional[str] = None
    interesses: list[str] = []


class DadosPadrinho(BaseModel):
    nome: str
    cidade: str = "São Luís"
    bairro: str
    interesses: list[str] = Field(default_factory=list)
    preferencia_genero: Optional[str] = None
    filhos: list[Filho] = Field(default_factory=list)


class NovoPadrinho(DadosPadrinho):
    email: str
    senha: str


def _validar(dados: DadosPadrinho):
    if not dados.nome.strip():
        raise HTTPException(400, "Informe seu nome.")
    if not dados.interesses:
        raise HTTPException(400, "Marque pelo menos um interesse.")
    if dados.preferencia_genero not in (None, "", "M", "F"):
        raise HTTPException(400, "Preferência de gênero inválida.")


def _salvar_gostos_e_filhos(conn, id_padrinho, dados: DadosPadrinho):
    """Apaga e grava de novo os interesses e os filhos (mais simples do que comparar um a um)."""
    conn.execute("delete from padrinho_interesse where fkid_padrinho = %s", (id_padrinho,))
    for id_cat in ids_categorias(conn, dados.interesses):
        conn.execute("insert into padrinho_interesse (fkid_padrinho, fkid_categoria) values (%s, %s)", (id_padrinho, id_cat))

    conn.execute("delete from filho_padrinho where fkid_padrinho = %s", (id_padrinho,))   # filho_interesse sai junto (cascade)
    for filho in dados.filhos:
        if filho.idade in (None, ""):
            continue                                     # linha vazia do formulário
        idade = int(filho.idade)
        if not 0 <= idade <= 17:
            raise HTTPException(400, "A idade dos filhos deve ficar entre 0 e 17 anos.")
        genero = filho.genero if filho.genero in ("M", "F") else None
        novo = um(conn, "insert into filho_padrinho (fkid_padrinho, idade, genero) values (%s, %s, %s) returning id_filho",
                  (id_padrinho, idade, genero))
        for id_cat in ids_categorias(conn, filho.interesses):
            conn.execute("insert into filho_interesse (fkid_filho, fkid_categoria) values (%s, %s)", (novo["id_filho"], id_cat))


def montar_perfil(conn, id_padrinho):
    p = um(conn, """
        select p.id_padrinho, p.nome, p.email, p.cidade, b.nome as bairro, p.preferencia_genero
        from padrinho p join bairro b on b.id_bairro = p.fkid_bairro where p.id_padrinho = %s""", (id_padrinho,))
    filhos = varios(conn, "select id_filho, idade, genero from filho_padrinho where fkid_padrinho = %s order by id_filho", (id_padrinho,))
    contagem = um(conn, """
        select count(*) filter (where a.pagamento_status in ('pendente', 'pago')) as cartinhas_apadrinhadas,
               count(*) filter (where a.status = 'entregue' and a.pagamento_status = 'pago') as presentes_entregues
        from apadrinhamento a where a.fkid_padrinho = %s""", (id_padrinho,))
    return {
        "id": p["id_padrinho"], "nome": p["nome"], "email": p["email"], "cidade": p["cidade"], "bairro": p["bairro"],
        "preferencia_genero": p["preferencia_genero"],
        "interesses": nomes_interesses(conn, "padrinho_interesse", "fkid_padrinho", id_padrinho),
        "filhos": [{"idade": f["idade"], "genero": f["genero"],
                    "interesses": nomes_interesses(conn, "filho_interesse", "fkid_filho", f["id_filho"])} for f in filhos],
        **contagem,
    }


@router.post("", status_code=201)
def cadastrar(dados: NovoPadrinho, conn=Depends(get_db)):
    _validar(dados)
    if "@" not in dados.email:
        raise HTTPException(400, "Informe um e-mail válido.")
    if len(dados.senha) < 6:
        raise HTTPException(400, "A senha precisa ter pelo menos 6 caracteres.")
    if email_em_uso(conn, dados.email):
        raise HTTPException(409, "Este e-mail já está cadastrado. Tente entrar.")
    novo = um(conn, """
        insert into padrinho (nome, email, senha_hash, fkid_bairro, cidade, preferencia_genero, data_cadastro)
        values (%s, %s, %s, %s, %s, %s, now()) returning id_padrinho""",
        (dados.nome.strip(), dados.email.strip().lower(), gerar_hash(dados.senha), id_bairro(conn, dados.bairro),
         dados.cidade.strip() or "São Luís", dados.preferencia_genero or None))
    _salvar_gostos_e_filhos(conn, novo["id_padrinho"], dados)
    return {"token": gerar_token("padrinho", novo["id_padrinho"]), "usuario": montar_usuario(conn, "padrinho", novo["id_padrinho"])}


@router.get("/me")
def meu_perfil(usuario=Depends(exigir("padrinho")), conn=Depends(get_db)):
    return montar_perfil(conn, usuario["id"])


@router.put("/me")
def atualizar_perfil(dados: DadosPadrinho, usuario=Depends(exigir("padrinho")), conn=Depends(get_db)):
    _validar(dados)
    conn.execute("""
        update padrinho set nome = %s, cidade = %s, fkid_bairro = %s, preferencia_genero = %s where id_padrinho = %s""",
        (dados.nome.strip(), dados.cidade.strip() or "São Luís", id_bairro(conn, dados.bairro),
         dados.preferencia_genero or None, usuario["id"]))
    _salvar_gostos_e_filhos(conn, usuario["id"], dados)
    return montar_perfil(conn, usuario["id"])
