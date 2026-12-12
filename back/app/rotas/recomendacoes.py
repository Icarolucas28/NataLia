"""
Recomendação (motor de IA) · POST /recomendacoes { orcamento }

  1. Filtrar   cartinhas disponíveis do ano, de instituições aprovadas, com valor <= orçamento
  2. Pontuar   a IA calcula afinidade (match) + prioridade (risco e espera) e aplica a regra dos dias
  3. Combinar  o back marca na_combinacao: o melhor conjunto que cabe no orçamento
  4. Explicar  o motivo de cada sugestão vem da IA
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..db import ano_atual, get_db, um, varios
from ..seguranca import exigir
from ..servicos import cartinhas as svc
from ..servicos import ia
from ..servicos.combinacao import melhor_combinacao
from ..servicos.pagamento import liberar_vencidos
from ..servicos.vocabulario import nomes_interesses

router = APIRouter(prefix="/recomendacoes", tags=["Recomendação"])

DIAS_PRIORIDADE = 7          # mesma regra da IA (REGRAS_ESPERA: mais de 7 dias)

FILTRO_DISPONIVEIS = """
    where c.status = 'disponivel' and c.ano = %s and i.status = 'aprovada'
"""


class Busca(BaseModel):
    orcamento: float


def _dados_padrinho(conn, id_padrinho):
    p = um(conn, """select p.id_padrinho, p.hobbies_texto, b.nome as bairro
                    from padrinho p join bairro b on b.id_bairro = p.fkid_bairro where p.id_padrinho = %s""", (id_padrinho,))
    interesses = nomes_interesses(conn, "padrinho_interesse", "fkid_padrinho", id_padrinho)
    filhos = [{"idade": f["idade"], "genero": f["genero"],
               "interesses": nomes_interesses(conn, "filho_interesse", "fkid_filho", f["id_filho"])}
              for f in varios(conn, "select id_filho, idade, genero from filho_padrinho where fkid_padrinho = %s", (id_padrinho,))]
    return ia.padrinho_para_ia(p, interesses, filhos)


@router.post("")
def recomendar(busca: Busca, usuario=Depends(exigir("padrinho")), conn=Depends(get_db)):
    orcamento = round(busca.orcamento, 2)
    if orcamento <= 0:
        raise HTTPException(400, "Informe quanto você quer gastar.")

    liberar_vencidos(conn)
    ano = ano_atual()
    menor = um(conn, f"select min(c.valor_estimado) as v from cartinha c join instituicao i on i.id_instituicao = c.fkid_instituicao {FILTRO_DISPONIVEIS}", (ano,))
    resposta = {"orcamento": orcamento, "menor_valor_disponivel": float(menor["v"]) if menor["v"] is not None else None,
                "total": 0, "sugestoes": []}

    # 1. Filtrar
    linhas = svc.buscar(conn, FILTRO_DISPONIVEIS + " and c.valor_estimado <= %s", (ano, orcamento), ordem="")
    if not linhas:
        return resposta

    # 2. Pontuar (IA)
    lista = ia.recomendar(_dados_padrinho(conn, usuario["id"]), orcamento, ia.cartinhas_para_ia(linhas))
    if lista.empty:
        return resposta

    # 3. Combinar
    por_id = {c["id_cartinha"]: c for c in linhas}
    escolhidas = melhor_combinacao(
        [(int(s.crianca_id), float(s.valor_estimado), float(s.nota)) for s in lista.itertuples()], orcamento)

    # 4. Explicar e montar a resposta (só os campos do contrato: a IA devolve 30+ colunas)
    sugestoes = []
    for s in lista.itertuples():
        id_ = int(s.crianca_id)
        dias = int(s.dias_esperando)
        sugestoes.append({
            "posicao": int(s.posicao),
            "afinidade": int(round(float(s.afinidade))),
            "motivo": s.justificativa,
            "prioridade": bool(s.promovida) or dias > DIAS_PRIORIDADE,
            "dias_esperando": dias,
            "na_combinacao": id_ in escolhidas,
            "cartinha": svc.formatar(por_id[id_], completa=False) | {
                "escreveu_carta": por_id[id_]["escreveu_carta"], "texto_carta": por_id[id_]["texto_carta"]},
        })
    resposta.update(total=len(sugestoes), sugestoes=sugestoes)
    return resposta
