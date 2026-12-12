/* Guarda as cartinhas escolhidas nas Sugestões até a tela de confirmação.
 * Fica só na memória: nada de dados de crianças no navegador. */
import { createContext, useContext, useMemo, useState } from 'react';

const SelecaoContext = createContext(null);

export function SelecaoProvider({ children }) {
  const [orcamento, setOrcamento] = useState(null);
  const [selecionadas, setSelecionadas] = useState([]); // lista de sugestões
  const [apadrinhamentoFeito, setApadrinhamentoFeito] = useState(null); // { total, pagamento_url, apadrinhamentos[] }

  const valor = useMemo(() => {
    const total = selecionadas.reduce((s, x) => s + x.cartinha.valor_estimado, 0);
    return {
      orcamento,
      setOrcamento,
      selecionadas,
      setSelecionadas,
      total,
      restante: orcamento ? orcamento - total : 0,
      alternar: (sugestao) =>
        setSelecionadas((lista) =>
          lista.some((s) => s.cartinha.id === sugestao.cartinha.id)
            ? lista.filter((s) => s.cartinha.id !== sugestao.cartinha.id)
            : [...lista, sugestao],
        ),
      limpar: () => setSelecionadas([]),
      apadrinhamentoFeito,
      setApadrinhamentoFeito,
    };
  }, [orcamento, selecionadas, apadrinhamentoFeito]);

  return <SelecaoContext.Provider value={valor}>{children}</SelecaoContext.Provider>;
}

export const useSelecao = () => useContext(SelecaoContext);
