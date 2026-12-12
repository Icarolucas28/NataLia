"""
Apadrinhamento: o padrinho escolhe as cartinhas e paga (RF05 · RN05-RN08).

Regras:
  - só cartinhas 'disponivel' (se outra pessoa pegou antes: 409)
  - tudo ou nada: ou todas as cartinhas do pedido, ou nenhuma (409)
  - o valor a pagar é a soma dos valores estimados
  - nasce com pagamento 'pendente'; a cartinha já fica 'apadrinhada' (reservada)
"""
import uuid

import psycopg
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..db import ano_atual, get_db, iso, varios
from ..seguranca import exigir
from ..servicos import cartinhas as svc
from ..servicos import pagamento

router = APIRouter(prefix="/apadrinhamentos", tags=["Apadrinhamento"])

CONFLITO = "Uma ou mais cartinhas já foram apadrinhadas por outra pessoa. Atualize a lista e escolha de novo."


class Pedido(BaseModel):
    cartinha_ids: list[int]
    pontuacoes: dict[str, float] = Field(default_factory=dict)
    justificativas: dict[str, str] = Field(default_factory=dict)


def _listar(conn, id_padrinho, pedido=None):
    filtro = "and a.pagamento_id = %s" if pedido else ""
    params = (id_padrinho, pedido) if pedido else (id_padrinho,)
    linhas = varios(conn, f"""
        select a.id_apadrinhamento, a.fkid_cartinha, a.status, a.apadrinhado_em, a.entregue_em, a.valor,
               a.pontuacao, a.justificativa, a.pagamento_status
        from apadrinhamento a
        where a.fkid_padrinho = %s and a.pagamento_status in ('pendente', 'pago') {filtro}
        order by a.apadrinhado_em desc, a.id_apadrinhamento""", params)
    if not linhas:
        return []
    cartinhas = {c["id_cartinha"]: c for c in svc.buscar(conn, "where c.id_cartinha = any(%s)", ([l["fkid_cartinha"] for l in linhas],))}
    resultado = []
    for a in linhas:
        c = cartinhas[a["fkid_cartinha"]]
        resultado.append({
            "id": a["id_apadrinhamento"], "status": a["status"],
            "apadrinhado_em": iso(a["apadrinhado_em"]), "entregue_em": iso(a["entregue_em"]),
            "valor": float(a["valor"]), "pagamento_status": a["pagamento_status"],
            "pontuacao": float(a["pontuacao"]) if a["pontuacao"] is not None else None,
            "justificativa": a["justificativa"],
            "cartinha": svc.formatar(c, completa=False),
            "instituicao": {"nome": c["instituicao_nome"]},
        })
    return resultado


@router.get("")
def meus(usuario=Depends(exigir("padrinho")), conn=Depends(get_db)):
    pagamento.liberar_vencidos(conn)
    return _listar(conn, usuario["id"])


@router.post("", status_code=201)
def apadrinhar(pedido: Pedido, usuario=Depends(exigir("padrinho")), conn=Depends(get_db)):
    ids = list(dict.fromkeys(pedido.cartinha_ids))
    if not ids:
        raise HTTPException(400, "Escolha pelo menos uma cartinha.")
    pagamento.liberar_vencidos(conn)

    # "for update" trava as linhas: dois padrinhos ao mesmo tempo não pegam a mesma cartinha
    livres = varios(conn, """
        select c.id_cartinha, c.valor_estimado from cartinha c
        join instituicao i on i.id_instituicao = c.fkid_instituicao
        where c.id_cartinha = any(%s) and c.status = 'disponivel' and c.ano = %s and i.status = 'aprovada'
        for update of c""", (ids, ano_atual()))
    if len(livres) != len(ids):
        raise HTTPException(409, CONFLITO)

    codigo = uuid.uuid4().hex                     # um código de pagamento para o pedido inteiro
    try:
        for c in livres:
            chave = str(c["id_cartinha"])
            conn.execute("""
                insert into apadrinhamento (fkid_cartinha, fkid_padrinho, valor, pontuacao, justificativa, pagamento_id)
                values (%s, %s, %s, %s, %s, %s)""",
                (c["id_cartinha"], usuario["id"], c["valor_estimado"], pedido.pontuacoes.get(chave),
                 pedido.justificativas.get(chave), codigo))
        conn.execute("update cartinha set status = 'apadrinhada' where id_cartinha = any(%s)", (ids,))
    except psycopg.errors.UniqueViolation:
        raise HTTPException(409, CONFLITO)

    total = round(sum(float(c["valor_estimado"]) for c in livres), 2)
    return {"total": total, "pagamento_url": pagamento.gerar_url(codigo),
            "apadrinhamentos": _listar(conn, usuario["id"], codigo)}
