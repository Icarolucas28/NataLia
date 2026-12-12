/* Aviso rápido (toast) que some em 3 segundos depois de uma ação */
import { createContext, useCallback, useContext, useRef, useState } from 'react';

const AvisoContext = createContext(null);

export function AvisoProvider({ children }) {
  const [aviso, setAviso] = useState(null);
  const timer = useRef();

  const avisar = useCallback((texto, tipo = 'sucesso') => {
    clearTimeout(timer.current);
    setAviso({ texto, tipo, chave: Date.now() });
    timer.current = setTimeout(() => setAviso(null), 3000);
  }, []);

  return (
    <AvisoContext.Provider value={avisar}>
      {children}
      <div className="aviso-area" role="status" aria-live="polite">
        {aviso && (
          <div key={aviso.chave} className={`aviso aviso--${aviso.tipo}`}>
            <span className="aviso__icone" aria-hidden="true">{aviso.tipo === 'erro' ? '!' : '✓'}</span>
            {aviso.texto}
          </div>
        )}
      </div>
    </AvisoContext.Provider>
  );
}

export const useAviso = () => useContext(AvisoContext);
