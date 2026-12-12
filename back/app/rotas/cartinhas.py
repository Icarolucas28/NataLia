"""Cartinhas: cadastro pela instituição aprovada e informe de entrega (RF03 · RF09 · RF10 · RN01-RN03)."""
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from ..db import get_db, um
from ..seguranca import exigir, exigir_instituicao_aprovada
from ..servicos import cartinhas as svc
from ..servicos.fotos import apagar_foto, salvar_foto
from ..servicos.vocabulario import id_categoria, ids_categorias

router = APIRouter(prefix="/cartinhas", tags=["Cartinhas"])


def _sim(valor):
    return str(valor).lower() in ("true", "1", "sim", "on")


def _numero(valor):
    """'68,80' ou '68.80' -> 68.8"""
    try:
        return float(str(valor).replace(",", "."))
    except ValueError:
        raise HTTPException(400, "Informe o valor estimado.")


def _ler_formulario(primeiro_nome, idade, genero, interesses, escreveu_carta, texto_carta,
                    presente_pedido, categoria_pedido, valor_estimado):
    escreveu = _sim(escreveu_carta)
    dados = {
        "primeiro_nome": (primeiro_nome or "").strip(),
        "idade": idade,
        "genero": genero if genero in ("M", "F") else None,
        "interesses": interesses or [],
        "escreveu_carta": escreveu,
        "texto_carta": (texto_carta or "").strip() if escreveu else None,
        "presente_pedido": (presente_pedido or "").strip(),
        "categoria_pedido": categoria_pedido,
        "valor_estimado": _numero(valor_estimado),
    }
    if not dados["primeiro_nome"]:
        raise HTTPException(400, "Informe o primeiro nome ou apelido da criança.")
    if not 0 <= idade <= 17:
        raise HTTPException(400, "Informe uma idade entre 0 e 17.")
    if not dados["interesses"]:
        raise HTTPException(400, "Marque pelo menos um interesse.")
    if escreveu and not dados["texto_carta"]:
        raise HTTPException(400, "Transcreva o texto da carta.")
    if not dados["presente_pedido"]:
        raise HTTPException(400, "Informe o presente pedido.")
    if not categoria_pedido:
        raise HTTPException(400, "Escolha o tipo do presente.")
    if not 1 <= dados["valor_estimado"] <= 1000:
        raise HTTPException(400, "O valor estimado deve ficar entre R$ 1 e R$ 1.000.")
    return dados


def _da_instituicao(conn, id_cartinha, id_instituicao):
    linhas = svc.buscar(conn, "where c.id_cartinha = %s and c.fkid_instituicao = %s", (id_cartinha, id_instituicao))
    if not linhas:
        raise HTTPException(404, "Cartinha não encontrada.")
    return linhas[0]


def _gravar_interesses(conn, id_cartinha, interesses):
    conn.execute("delete from cartinha_interesse where fkid_cartinha = %s", (id_cartinha,))
    for id_cat in ids_categorias(conn, interesses):
        conn.execute("insert into cartinha_interesse (fkid_cartinha, fkid_categoria) values (%s, %s)", (id_cartinha, id_cat))


@router.post("", status_code=201)
def criar(
    primeiro_nome: str = Form(...), idade: int = Form(...), genero: Optional[str] = Form(None),
    interesses: list[str] = Form([]), escreveu_carta: str = Form("false"), texto_carta: Optional[str] = Form(None),
    presente_pedido: str = Form(...), categoria_pedido: Optional[str] = Form(None), valor_estimado: str = Form(...),
    foto: Optional[UploadFile] = File(None),
    usuario=Depends(exigir_instituicao_aprovada), conn=Depends(get_db),
):
    d = _ler_formulario(primeiro_nome, idade, genero, interesses, escreveu_carta, texto_carta,
                        presente_pedido, categoria_pedido, valor_estimado)
    caminho_foto = salvar_foto(foto) if foto and foto.filename else None
    nova = um(conn, """
        insert into cartinha (fkid_instituicao, primeiro_nome, idade, genero, escreveu_carta, texto_carta,
                              presente_pedido, fkid_categoria, valor_estimado, foto_cartinha_url)
        values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s) returning id_cartinha""",
        (usuario["id"], d["primeiro_nome"], d["idade"], d["genero"], d["escreveu_carta"], d["texto_carta"],
         d["presente_pedido"], id_categoria(conn, d["categoria_pedido"]), d["valor_estimado"], caminho_foto))
    _gravar_interesses(conn, nova["id_cartinha"], d["interesses"])
    return svc.formatar(_da_instituicao(conn, nova["id_cartinha"], usuario["id"]))


@router.get("/{id_cartinha}")
def ver(id_cartinha: int, usuario=Depends(exigir("instituicao")), conn=Depends(get_db)):
    return svc.formatar(_da_instituicao(conn, id_cartinha, usuario["id"]))


@router.put("/{id_cartinha}")
def editar(
    id_cartinha: int,
    primeiro_nome: str = Form(...), idade: int = Form(...), genero: Optional[str] = Form(None),
    interesses: list[str] = Form([]), escreveu_carta: str = Form("false"), texto_carta: Optional[str] = Form(None),
    presente_pedido: str = Form(...), categoria_pedido: Optional[str] = Form(None), valor_estimado: str = Form(...),
    foto: Optional[UploadFile] = File(None), remover_foto: Optional[str] = Form(None),
    usuario=Depends(exigir_instituicao_aprovada), conn=Depends(get_db),
):
    atual = _da_instituicao(conn, id_cartinha, usuario["id"])
    if atual["status"] != "disponivel":
        raise HTTPException(409, "Esta cartinha já tem padrinho e não pode mais ser editada.")
    d = _ler_formulario(primeiro_nome, idade, genero, interesses, escreveu_carta, texto_carta,
                        presente_pedido, categoria_pedido, valor_estimado)

    caminho_foto = atual["foto_cartinha_url"]
    if foto and foto.filename:
        novo = salvar_foto(foto)
        apagar_foto(caminho_foto)
        caminho_foto = novo
    elif _sim(remover_foto):
        apagar_foto(caminho_foto)
        caminho_foto = None

    conn.execute("""
        update cartinha set primeiro_nome = %s, idade = %s, genero = %s, escreveu_carta = %s, texto_carta = %s,
               presente_pedido = %s, fkid_categoria = %s, valor_estimado = %s, foto_cartinha_url = %s
        where id_cartinha = %s""",
        (d["primeiro_nome"], d["idade"], d["genero"], d["escreveu_carta"], d["texto_carta"], d["presente_pedido"],
         id_categoria(conn, d["categoria_pedido"]), d["valor_estimado"], caminho_foto, id_cartinha))
    _gravar_interesses(conn, id_cartinha, d["interesses"])
    return svc.formatar(_da_instituicao(conn, id_cartinha, usuario["id"]))


@router.patch("/{id_cartinha}/entregue")
def marcar_entregue(id_cartinha: int, usuario=Depends(exigir_instituicao_aprovada), conn=Depends(get_db)):
    atual = _da_instituicao(conn, id_cartinha, usuario["id"])
    if atual["status"] != "apadrinhada":
        raise HTTPException(409, "Só cartinhas apadrinhadas podem ser marcadas como entregues.")
    pago = um(conn, """select id_apadrinhamento from apadrinhamento
                       where fkid_cartinha = %s and pagamento_status = 'pago'""", (id_cartinha,))
    if not pago:
        raise HTTPException(409, "O pagamento desta cartinha ainda não foi confirmado.")
    conn.execute("update cartinha set status = 'entregue' where id_cartinha = %s", (id_cartinha,))
    conn.execute("update apadrinhamento set status = 'entregue', entregue_em = now() where id_apadrinhamento = %s",
                 (pago["id_apadrinhamento"],))
    return svc.formatar(_da_instituicao(conn, id_cartinha, usuario["id"]))
