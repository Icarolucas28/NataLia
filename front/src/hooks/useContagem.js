import { useEffect, useState } from 'react';

// Dias até uma data (contagem regressiva da campanha)
export function useContagem(dataIso) {
  const calcular = () => Math.max(0, Math.ceil((new Date(`${dataIso}T23:59:59`) - new Date()) / 86400000));
  const [dias, setDias] = useState(calcular);
  useEffect(() => {
    const t = setInterval(() => setDias(calcular()), 60000);
    return () => clearInterval(t);
  }, [dataIso]); // eslint-disable-line react-hooks/exhaustive-deps
  return dias;
}
