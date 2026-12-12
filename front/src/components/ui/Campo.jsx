/* Campo com rótulo, ajuda e mensagem de erro já ligados por acessibilidade.
 * como="input" | "select" | "textarea" */
import { useId } from 'react';

export function Campo({ rotulo, ajuda, erro, como = 'input', children, className = '', prefixo, ...props }) {
  const id = useId();
  const idAjuda = ajuda ? `${id}-ajuda` : undefined;
  const idErro = erro ? `${id}-erro` : undefined;
  const Elemento = como;

  const controle = (
    <Elemento
      id={id}
      aria-invalid={erro ? 'true' : undefined}
      aria-describedby={[idAjuda, idErro].filter(Boolean).join(' ') || undefined}
      {...props}
    >
      {children}
    </Elemento>
  );

  return (
    <div className={`campo ${erro ? 'campo--erro' : ''} ${className}`}>
      <label htmlFor={id}>{rotulo}</label>
      {prefixo ? (
        <div className="campo-moeda">
          <span>{prefixo}</span>
          {controle}
        </div>
      ) : (
        controle
      )}
      {ajuda && !erro && (
        <span id={idAjuda} className="campo__ajuda">
          {ajuda}
        </span>
      )}
      {erro && (
        <span id={idErro} className="campo__erro" role="alert">
          {erro}
        </span>
      )}
    </div>
  );
}
