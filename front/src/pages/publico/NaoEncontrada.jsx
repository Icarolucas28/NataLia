import { Botao } from '../../components/ui/Botao';
import { Mascote } from '../../elementos/Mascote';
import { Cabecalho } from '../../components/layout/Cabecalho';

export default function NaoEncontrada() {
  return (
    <>
      <Cabecalho />
      <main className="container pagina">
        <div className="vazio card card--painel">
          <Mascote tamanho={140} />
          <h1 className="titulo-secao">Esta cartinha se perdeu no correio.</h1>
          <p>A página que você procurou não existe ou mudou de endereço.</p>
          <Botao para="/" icone="voltar">
            Voltar ao início
          </Botao>
        </div>
      </main>
    </>
  );
}
