"""
Pagamento do apadrinhamento.

Cada pedido (as cartinhas escolhidas de uma vez) recebe um pagamento_id em comum.
Os apadrinhamentos nascem com pagamento_status = 'pendente'.

  confirmar(pedido)  -> 'pago'     (a instituição pode comprar o presente)
  cancelar(pedido)   -> 'falhou'   (as cartinhas voltam para 'disponivel')

Hoje o modo é "simulado": o próprio back mostra uma página de teste (rotas/pagamentos.py).
Para usar um meio de pagamento de verdade (ex.: Mercado Pago / Pix), troque gerar_url()
pela criação da cobrança no serviço e chame confirmar()/cancelar() no webhook dele.
"""
from ..config import config
from ..db import varios


def gerar_url(pedido):
    if config.pagamento_modo == "simulado":
        return f"{config.url_publica.rstrip('/')}/api/pagamentos/simulado/{pedido}"
    return None                       # "desligado": o front mostra só "Apadrinhamento registrado"


def confirmar(conn, pedido):
    linhas = varios(conn, """
        update apadrinhamento set pagamento_status = 'pago'
        where pagamento_id = %s and pagamento_status = 'pendente' returning id_apadrinhamento""", (pedido,))
    return len(linhas)


def cancelar(conn, pedido, motivo="falhou"):
    linhas = varios(conn, """
        update apadrinhamento set pagamento_status = %s
        where pagamento_id = %s and pagamento_status = 'pendente' returning fkid_cartinha""", (motivo, pedido))
    _liberar_cartinhas(conn, [l["fkid_cartinha"] for l in linhas])
    return len(linhas)


def liberar_vencidos(conn):
    """Pagamento pendente há mais de prazo_pagamento_min: a cartinha volta a ficar disponível."""
    linhas = varios(conn, """
        update apadrinhamento set pagamento_status = 'falhou'
        where pagamento_status = 'pendente' and apadrinhado_em < now() - make_interval(mins => %s)
        returning fkid_cartinha""", (config.prazo_pagamento_min,))
    _liberar_cartinhas(conn, [l["fkid_cartinha"] for l in linhas])


def _liberar_cartinhas(conn, ids):
    if ids:
        conn.execute("update cartinha set status = 'disponivel' where id_cartinha = any(%s) and status = 'apadrinhada'", (ids,))
