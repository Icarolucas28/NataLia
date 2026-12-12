"""
Fotos das cartinhas em papel (RF11 / RNF06).
A imagem fica na pasta uploads/cartinhas; o banco guarda só o caminho.
"""
import uuid

from fastapi import HTTPException, UploadFile

from ..config import config

TIPOS = {"image/jpeg": ".jpg", "image/png": ".png"}
TAMANHO_MAX = 5 * 1024 * 1024          # 5 MB


def salvar_foto(arquivo: UploadFile) -> str:
    """Salva a foto e devolve o caminho para o banco (ex.: /uploads/cartinhas/abc.jpg)."""
    extensao = TIPOS.get(arquivo.content_type)
    if not extensao:
        raise HTTPException(400, "A foto precisa ser JPG ou PNG.")
    conteudo = arquivo.file.read(TAMANHO_MAX + 1)
    if len(conteudo) > TAMANHO_MAX:
        raise HTTPException(400, "A foto pode ter no máximo 5 MB.")
    nome = f"{uuid.uuid4().hex}{extensao}"
    pasta = config.pasta_uploads / "cartinhas"
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / nome).write_bytes(conteudo)
    return f"/uploads/cartinhas/{nome}"


def apagar_foto(caminho):
    if caminho and caminho.startswith("/uploads/"):
        arquivo = config.pasta_uploads / caminho.removeprefix("/uploads/")
        arquivo.unlink(missing_ok=True)


def url_foto(caminho):
    """Caminho do banco -> endereço completo que o front usa no <img>."""
    if not caminho:
        return None
    if caminho.startswith("http"):
        return caminho
    return config.url_publica.rstrip("/") + caminho
