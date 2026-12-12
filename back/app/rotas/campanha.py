"""Números públicos da campanha (RF01 · RF20). Nunca devolve dados de crianças."""
from fastapi import APIRouter, Depends

from ..db import ano_atual, get_db, um
from ..servicos.pagamento import liberar_vencidos

router = APIRouter(prefix="/campanha", tags=["Página pública"])


@router.get("/numeros")
def numeros(conn=Depends(get_db)):
    liberar_vencidos(conn)
    return um(conn, """
        select count(*) as total,
               count(*) filter (where c.status = 'disponivel') as disponiveis,
               count(*) filter (where c.status = 'apadrinhada') as apadrinhadas,
               count(*) filter (where c.status = 'entregue') as entregues
        from cartinha c join instituicao i on i.id_instituicao = c.fkid_instituicao
        where c.ano = %s and i.status = 'aprovada'""", (ano_atual(),))
