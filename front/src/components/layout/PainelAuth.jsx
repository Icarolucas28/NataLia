/* Layout dividido das telas de entrar/cadastro:
 * painel azul decorado à esquerda + formulário à direita. */
import { Neve } from '../../elementos/Neve';
import { Guirlanda } from '../../elementos/Guirlanda';
import { Mascote } from '../../elementos/Mascote';
import { CenaInverno } from '../../elementos/CenaInverno';
import './PainelAuth.css';

export function PainelAuth({ sobrelinha, titulo, texto, children, lista, tom = 'noite', formulario, extra }) {
  return (
    <div className="container auth">
      <aside className={`auth__painel auth__painel--${tom} card-decorado`}>
        <Neve quantidade={12} />
        <span className="deco auth__guirlanda">
          <Guirlanda tamanho={84} />
        </span>
        <CenaInverno tom={tom} />
        <span className="deco auth__mascote">
          <Mascote tamanho={84} />
        </span>
        <div className="auth__texto">
          {sobrelinha && <span className="auth__sobrelinha">{sobrelinha}</span>}
          <h1>{titulo}</h1>
          {texto && <p>{texto}</p>}
          {lista && (
            <ul className="auth__lista">
              {lista.map((item, i) => (
                <li key={i}>
                  <span>{item.icone ?? i + 1}</span>
                  <div>
                    <strong>{item.titulo}</strong>
                    {item.texto && <small>{item.texto}</small>}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {extra}
          {children}
        </div>
      </aside>
      <section className="auth__form card">{formulario}</section>
    </div>
  );
}
