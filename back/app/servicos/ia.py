"""
Ponte entre o back e o modelo de IA (pasta ia/).

O código da IA NÃO é alterado: o back só chama recomendar(padrinho, orcamento, cartinhas).
O trabalho daqui é CONVERTER os dados do banco para o formato que a IA espera:

  banco                                   ->  IA
  interesses ['arte', 'musica']           ->  "arte|musica"
  escreveu_carta True/False               ->  "Sim"/"Não"   (se errar, a IA não avisa: só piora a nota)
  valor_estimado Decimal                  ->  float
  data_cadastro                           ->  dias_esperando (dias desde o cadastro)
  interesses do padrinho + hobbies_texto  ->  "arte, musica, futebol"
  filhos [{idade 8, F, [arte, musica]}]   ->  "8-F-arte; 8-F-musica"   (um pedaço por interesse)
  padrinho sem filhos                     ->  None
"""
import sys
import threading
from datetime import date

import pandas as pd
from fastapi import HTTPException

from ..config import config

_trava = threading.Lock()
_recomendar = None


def _carregar_ia():
    """Importa o recomendar.py só na primeira busca (ele carrega os modelos .joblib)."""
    global _recomendar
    with _trava:
        if _recomendar is None:
            pasta = str(config.pasta_ia.resolve())
            modelos = config.pasta_ia / "modelos"
            if not (modelos / "modelo_match.joblib").exists() or not (modelos / "modelo_chance_presente.joblib").exists():
                raise HTTPException(503, "O modelo de IA ainda não foi treinado. Rode o treino da pasta ia (veja o README).")
            if pasta not in sys.path:
                sys.path.insert(0, pasta)
            import matplotlib
            matplotlib.use("Agg")                 # o recomendar.py importa o matplotlib; sem janela no servidor
            from recomendar import recomendar     # noqa: E402  (código da pasta ia)
            _recomendar = recomendar
    return _recomendar


def ia_disponivel():
    try:
        _carregar_ia()
        return True
    except Exception:
        return False


# ---------- Conversões ----------
def cartinhas_para_ia(linhas):
    """Linhas do SELECT_CARTINHA -> DataFrame com as colunas que a IA usa."""
    hoje = date.today()
    registros = [{
        "crianca_id": c["id_cartinha"],                       # a IA chama de crianca_id
        "primeiro_nome": c["primeiro_nome"],
        "idade": float(c["idade"]),
        "genero": c["genero"],
        "bairro_instituicao": c["bairro_instituicao"],
        "escreveu_carta": "Sim" if c["escreveu_carta"] else "Não",
        "texto_carta": c["texto_carta"] or None,
        "presente_pedido": c["presente_pedido"],
        "categoria_pedido": c["categoria_pedido"],
        "valor_estimado": float(c["valor_estimado"]),
        "interesses": "|".join(c["interesses"]) if c["interesses"] else None,
        "dias_esperando": (hoje - c["data_cadastro"]).days,
    } for c in linhas]
    return pd.DataFrame(registros)


def padrinho_para_ia(padrinho, interesses, filhos):
    """Dados do padrinho -> dict que a IA espera (bairro, hobbies, detalhes_filhos)."""
    gostos = list(interesses)
    if padrinho.get("hobbies_texto"):
        gostos += [h.strip() for h in padrinho["hobbies_texto"].split(",") if h.strip()]
    pedacos = []
    for f in filhos:
        genero = f["genero"] or "X"
        for interesse in (f["interesses"] or [""]):       # filho sem interesse: guarda ao menos a idade
            pedacos.append(f"{f['idade']}-{genero}-{interesse}")
    return {
        "padrinho_id": padrinho["id_padrinho"],
        "bairro": padrinho["bairro"],
        "hobbies": ", ".join(gostos) if gostos else None,
        "detalhes_filhos": "; ".join(pedacos) if pedacos else None,
    }


def recomendar(padrinho_ia, orcamento, cartinhas_df, tamanho=20):
    """Chama a IA e devolve a lista (DataFrame) ordenada, com afinidade, prioridade, nota e justificativa."""
    funcao = _carregar_ia()
    lista, _ = funcao(padrinho_ia, float(orcamento), cartinhas_df, tamanho=tamanho)
    return lista
