"""
"Combinar": entre as cartinhas sugeridas, escolhe o conjunto com a MAIOR soma de notas
cuja soma de valores cabe no orçamento (problema da mochila). Essas recebem na_combinacao = true.
Os valores viram centavos para a conta ser exata.
"""


def melhor_combinacao(itens, orcamento):
    """itens = [(id, valor_em_reais, nota)] -> conjunto de ids escolhidos."""
    limite = int(round(orcamento * 100))
    # melhor[c] = (soma das notas, ids) usando no máximo c centavos
    melhor = {0: (0.0, ())}
    for id_, valor, nota in itens:
        custo = int(round(valor * 100))
        if custo > limite:
            continue
        for gasto, (soma, ids) in list(melhor.items()):
            novo = gasto + custo
            if novo <= limite and (novo not in melhor or melhor[novo][0] < soma + nota):
                melhor[novo] = (soma + nota, ids + (id_,))
    _, escolhidos = max(melhor.values(), key=lambda x: x[0])
    return set(escolhidos)
