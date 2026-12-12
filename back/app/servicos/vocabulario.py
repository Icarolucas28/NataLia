"""
Tradução entre o que o front envia (nomes) e o que o banco guarda (ids).

  interesses: os 7 nomes da IA  <->  tabela categoria
  bairro:     nome do bairro    <->  tabela bairro
"""
from fastapi import HTTPException

from ..db import um, varios

INTERESSES = ["brinquedo", "esporte", "leitura", "arte", "eletronico", "ar_livre", "musica"]


def id_categoria(conn, nome):
    linha = um(conn, "select id_categoria from categoria where nome = %s", (nome,))
    if not linha:
        raise HTTPException(400, f"Interesse desconhecido: {nome}. Use um de: {', '.join(INTERESSES)}.")
    return linha["id_categoria"]


def ids_categorias(conn, nomes):
    """Lista de nomes -> lista de ids (sem repetir)."""
    return [id_categoria(conn, n) for n in dict.fromkeys(nomes or [])]


def id_bairro(conn, nome):
    if not nome or not str(nome).strip():
        raise HTTPException(400, "Escolha o bairro.")
    linha = um(conn, "select id_bairro from bairro where lower(nome) = lower(%s)", (str(nome).strip(),))
    if not linha:
        raise HTTPException(400, f"Bairro não encontrado: {nome}.")
    return linha["id_bairro"]


def nomes_interesses(conn, tabela, coluna, id_):
    """Interesses (nomes) ligados a um registro. tabela/coluna vêm do código, nunca do usuário."""
    linhas = varios(conn, f"""
        select c.nome from {tabela} t join categoria c on c.id_categoria = t.fkid_categoria
        where t.{coluna} = %s order by c.id_categoria""", (id_,))
    return [l["nome"] for l in linhas]
