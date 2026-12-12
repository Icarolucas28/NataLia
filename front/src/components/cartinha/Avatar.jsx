/* Avatar com a inicial. Cor pela faixa etária: 3–6 verde, 7–10 dourado,
 * 11+ azul. NUNCA foto da criança (RN02). */
import { faixaEtaria, inicial } from '../../utils/formatadores';
import './Avatar.css';

export function Avatar({ nome, idade, tamanho = 44 }) {
  return (
    <span className={`avatar avatar--${faixaEtaria(idade)}`} style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.42 }} aria-hidden="true">
      {inicial(nome)}
    </span>
  );
}
