/* Lista editável de filhos do padrinho (tabela filhos_padrinho):
 * zero ou vários, cada um com idade, gênero e interesses. */
import { Campo } from '../ui/Campo';
import { Botao } from '../ui/Botao';
import { SeletorInteresses } from '../ui/SeletorInteresses';

const FILHO_VAZIO = { idade: '', genero: '', interesses: [] };

export function EditorFilhos({ filhos, onChange }) {
  const atualizar = (i, campo, valor) => onChange(filhos.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)));
  const remover = (i) => onChange(filhos.filter((_, j) => j !== i));

  return (
    <div className="pilha">
      {filhos.length === 0 && <p className="texto-2 mini">Se tiver filhos, adicione a idade e os gostos deles: isso aproxima cartinhas parecidas.</p>}
      {filhos.map((filho, i) => (
        <div className="filho" key={i}>
          <div className="linha entre">
            <strong className="mini">Filho {i + 1}</strong>
            <button type="button" className="link mini" onClick={() => remover(i)}>
              Remover
            </button>
          </div>
          <div className="campos">
            <Campo rotulo="Idade" type="number" min="0" max="18" value={filho.idade} onChange={(e) => atualizar(i, 'idade', e.target.value === '' ? '' : Number(e.target.value))} />
            <Campo rotulo="Gênero" como="select" value={filho.genero} onChange={(e) => atualizar(i, 'genero', e.target.value)}>
              <option value="">Prefiro não dizer</option>
              <option value="F">Menina</option>
              <option value="M">Menino</option>
            </Campo>
          </div>
          <SeletorInteresses rotulo="Interesses do filho" valor={filho.interesses} onChange={(v) => atualizar(i, 'interesses', v)} />
        </div>
      ))}
      <Botao variante="contorno" pequeno icone="mais" onClick={() => onChange([...filhos, { ...FILHO_VAZIO }])} style={{ alignSelf: 'flex-start' }}>
        {filhos.length ? 'Adicionar outro filho' : 'Adicionar filho'}
      </Botao>
    </div>
  );
}
