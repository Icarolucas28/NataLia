import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export function Modal({ aberto, aoFechar, titulo, children, acoes, largo }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;
    const anterior = document.activeElement;
    ref.current?.focus();
    const tecla = (e) => e.key === 'Escape' && aoFechar?.();
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
      anterior?.focus?.();
    };
  }, [aberto, aoFechar]);

  if (!aberto) return null;
  return createPortal(
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar?.()}>
      <div className={`modal ${largo ? 'modal--largo' : ''}`} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}>
        {titulo && <h2>{titulo}</h2>}
        {children}
        {acoes && <div className="modal__acoes">{acoes}</div>}
      </div>
    </div>,
    document.body,
  );
}
