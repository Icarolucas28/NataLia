"""
Cria (ou troca a senha de) um administrador direto no banco.
Não existe tela para isso, de propósito: só quem tem acesso ao servidor cria administradores.

Uso (dentro da pasta back, com o .venv ativado):
    python -m scripts.criar_admin
"""
from getpass import getpass

import psycopg

from app.config import config
from app.seguranca import gerar_hash


def main():
    print("== Novo administrador do NataLIA ==")
    nome = input("Nome: ").strip()
    email = input("E-mail: ").strip().lower()
    senha = getpass("Senha (não aparece enquanto digita): ")
    if not nome or "@" not in email or len(senha) < 6:
        print("Dados inválidos: informe nome, e-mail e uma senha com pelo menos 6 caracteres.")
        return
    if senha != getpass("Repita a senha: "):
        print("As senhas não conferem.")
        return
    with psycopg.connect(config.database_url, prepare_threshold=None) as conn:
        existe = conn.execute("select id_administrador from administrador where email = %s", (email,)).fetchone()
        if existe:
            conn.execute("update administrador set nome = %s, senha_hash = %s where email = %s", (nome, gerar_hash(senha), email))
            print(f"Administrador {email} atualizado.")
        else:
            conn.execute("insert into administrador (nome, email, senha_hash) values (%s, %s, %s)", (nome, email, gerar_hash(senha)))
            print(f"Administrador {email} criado. Já pode entrar no site.")


if __name__ == "__main__":
    main()
