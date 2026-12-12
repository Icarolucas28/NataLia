"""
Leitura das cartinhas no formato que o front espera.
Um único SELECT base, usado por várias rotas, para o formato ser sempre o mesmo.
"""
from ..db import iso, varios
from .fotos import url_foto

# Cartinha + interesses + categoria do pedido + bairro da instituição + apadrinhamento ativo
SELECT_CARTINHA = """
    select c.id_cartinha, c.primeiro_nome, c.idade, c.genero, c.escreveu_carta, c.texto_carta,
           c.presente_pedido, cat.nome as categoria_pedido, c.valor_estimado, c.foto_cartinha_url,
           c.status, c.ano, c.data_cadastro, c.fkid_instituicao,
           i.nome as instituicao_nome, b.nome as bairro_instituicao,
           coalesce((select array_agg(ct.nome order by ct.id_categoria)
                     from cartinha_interesse ci join categoria ct on ct.id_categoria = ci.fkid_categoria
                     where ci.fkid_cartinha = c.id_cartinha), '{}') as interesses,
           a.apadrinhado_em, a.entregue_em
    from cartinha c
    join categoria cat on cat.id_categoria = c.fkid_categoria
    join instituicao i on i.id_instituicao = c.fkid_instituicao
    join bairro b on b.id_bairro = i.fkid_bairro
    left join apadrinhamento a on a.fkid_cartinha = c.id_cartinha
                              and a.pagamento_status in ('pendente', 'pago')
"""


def formatar(c, completa=True):
    """Linha do banco -> dict da cartinha do contrato."""
    dados = {
        "id": c["id_cartinha"],
        "primeiro_nome": c["primeiro_nome"],
        "idade": c["idade"],
        "genero": c["genero"],
        "interesses": list(c["interesses"] or []),
        "presente_pedido": c["presente_pedido"],
        "categoria_pedido": c["categoria_pedido"],
        "valor_estimado": float(c["valor_estimado"]),
        "foto_cartinha_url": url_foto(c["foto_cartinha_url"]),
        "status": c["status"],
    }
    if completa:
        dados.update({
            "escreveu_carta": c["escreveu_carta"],
            "texto_carta": c["texto_carta"],
            "ano": c["ano"],
            "data_cadastro": iso(c["data_cadastro"]),
            "apadrinhado_em": iso(c["apadrinhado_em"]),
            "entregue_em": iso(c["entregue_em"]),
        })
    return dados


def buscar(conn, where="", params=(), ordem="order by c.id_cartinha desc", limite=""):
    return varios(conn, f"{SELECT_CARTINHA} {where} {ordem} {limite}", params)
