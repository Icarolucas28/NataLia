"""
Conexão com o PostgreSQL (Supabase).

Usamos SQL puro com o psycopg: cada rota recebe uma conexão (get_db).
Se a rota termina sem erro, tudo é salvo (commit); se dá erro, nada é salvo (rollback).
"""
from datetime import date, datetime

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from .config import config

pool = ConnectionPool(
    config.database_url,
    min_size=1,
    max_size=5,
    open=False,
    kwargs={"row_factory": dict_row, "prepare_threshold": None},   # prepare_threshold=None: compatível com o pooler
)


def get_db():
    """Dependência do FastAPI: entrega uma conexão e faz commit/rollback no fim da requisição."""
    with pool.connection() as conn:
        yield conn


def um(conn, sql, params=None):
    """Executa e devolve uma linha (dict) ou None."""
    return conn.execute(sql, params).fetchone()


def varios(conn, sql, params=None):
    """Executa e devolve uma lista de linhas (dicts)."""
    return conn.execute(sql, params).fetchall()


def ano_atual():
    return date.today().year


def iso(valor):
    """Data/hora do banco -> texto ISO 8601. As horas do Supabase estão em UTC, por isso o 'Z'."""
    if valor is None:
        return None
    if isinstance(valor, datetime):
        return valor.isoformat() + ("Z" if valor.tzinfo is None else "")
    if isinstance(valor, date):
        return valor.isoformat()
    return valor
