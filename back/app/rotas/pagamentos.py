"""
Pagamento SIMULADO (só para desenvolvimento e para o bootcamp).

O link pagamento_url leva a esta página, que mostra o total e dois botões:
"Pagar (teste)" -> pagamento 'pago'      |      "Cancelar" -> 'falhou' e as cartinhas voltam a ficar disponíveis.
Num meio de pagamento real, quem chama confirmar()/cancelar() é o webhook do serviço.
"""
from html import escape

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse

from ..config import config
from ..db import get_db, um
from ..servicos import pagamento

router = APIRouter(prefix="/pagamentos/simulado", tags=["Pagamento (simulado)"])


def _verificar_modo():
    if config.pagamento_modo != "simulado":
        raise HTTPException(404, "Pagamento simulado desligado.")


def _voltar():
    return RedirectResponse(f"{config.url_front.rstrip('/')}/padrinho/apadrinhamentos", status_code=303)


@router.get("/{pedido}", response_class=HTMLResponse)
def pagina(pedido: str, conn=Depends(get_db)):
    _verificar_modo()
    p = um(conn, """select count(*) as qtd, coalesce(sum(valor), 0) as total,
                           bool_and(pagamento_status = 'pendente') as pendente
                    from apadrinhamento where pagamento_id = %s""", (pedido,))
    if not p["qtd"]:
        raise HTTPException(404, "Pagamento não encontrado.")
    total = f"R$ {float(p['total']):,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if p["pendente"]:
        acoes = f"""
          <form method="post" action="{escape(pedido)}/confirmar"><button class="pagar">Pagar (teste)</button></form>
          <form method="post" action="{escape(pedido)}/cancelar"><button class="cancelar">Cancelar</button></form>"""
    else:
        acoes = '<p>Este pagamento já foi processado.</p>'
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Pagamento de teste · NataLIA</title>
<style>body{{font-family:system-ui,sans-serif;background:#f6f1e7;display:grid;place-items:center;min-height:100vh;margin:0}}
.card{{background:#fff;padding:32px;border-radius:16px;max-width:380px;text-align:center;box-shadow:0 8px 30px #0001}}
.aviso{{background:#fff4d6;padding:8px 12px;border-radius:8px;font-size:14px}}
button{{width:100%;padding:12px;border:0;border-radius:10px;font-size:16px;margin-top:10px;cursor:pointer}}
.pagar{{background:#17694C;color:#fff}} .cancelar{{background:#eee}}</style></head>
<body><div class="card"><p class="aviso">Ambiente de teste: nenhum dinheiro é cobrado.</p>
<h1>Pagamento</h1><p>{p['qtd']} cartinha(s)</p><h2>{total}</h2>{acoes}</div></body></html>"""


@router.post("/{pedido}/confirmar")
def confirmar(pedido: str, conn=Depends(get_db)):
    _verificar_modo()
    pagamento.confirmar(conn, pedido)
    return _voltar()


@router.post("/{pedido}/cancelar")
def cancelar(pedido: str, conn=Depends(get_db)):
    _verificar_modo()
    pagamento.cancelar(conn, pedido)
    return _voltar()
