/* =====================================================================
 * site.config.js · O PAINEL DE CONTROLE DO SITE
 * ---------------------------------------------------------------------
 * Tudo que tem o comentário  // EDITÁVEL  pode ser trocado livremente
 * sem quebrar nenhuma tela. Os valores abaixo são o PADRÃO do bootcamp.
 *
 * Como funciona:
 *  - cores      → viram variáveis CSS (--cor-...) aplicadas no <html>
 *  - fontes     → viram --fonte-titulo, --fonte-texto, --fonte-manuscrita
 *  - elementos  → escolhem QUAL desenho aparece (mascote, selo, enfeites)
 *  - textos     → todo o conteúdo escrito da página inicial e avisos
 *
 * Para criar um mascote ou selo novo: veja src/elementos/Mascote.jsx
 * e src/elementos/SeloPostal.jsx (é só adicionar uma entrada no catálogo).
 * ===================================================================== */

export const siteConfig = {
  /* ---------------------------------------------------------------- */
  /* 1 · IDENTIDADE DA CAMPANHA                                       */
  /* ---------------------------------------------------------------- */
  campanha: {
    nome: 'Natal Solidário', // EDITÁVEL
    assinatura: 'Liga LIA · Ceuma', // EDITÁVEL
    ano: 2026, // EDITÁVEL
    cidade: 'São Luís, MA', // EDITÁVEL
    dataFim: '2026-12-20', // EDITÁVEL · usada na contagem regressiva (AAAA-MM-DD)
    diasParaPrioridade: 7, // selo "Prioridade" a partir de X dias de espera (RN12 · mesma regra da IA: 7/14/21)
  },

  /* ---------------------------------------------------------------- */
  /* 2 · PALETA GLOBAL (vale para o site inteiro)                     */
  /* ---------------------------------------------------------------- */
  cores: {
    vermelho: '#C41E3A', // EDITÁVEL · ação do padrinho, botões principais
    verde: '#17694C', // EDITÁVEL · instituição, sucesso
    noite: '#152A4A', // EDITÁVEL · cards escuros, céu da vila
    dourado: '#F2B544', // EDITÁVEL · destaques (sempre com texto escuro)
    papel: '#F5F5F7', // EDITÁVEL · fundo das páginas (cinza-claro estilo Apple)
    tinta: '#1D1D1F', // EDITÁVEL · cor do texto principal
  },

  /* ---------------------------------------------------------------- */
  /* 3 · CORES EM LUGARES ESPECÍFICOS                                 */
  /*    Cada chave muda só aquele ponto do site.                      */
  /* ---------------------------------------------------------------- */
  coresLocais: {
    ceuVilaTopo: '#0E1C36', // EDITÁVEL · céu da vila (parte de cima)
    ceuVilaBase: '#22406E', // EDITÁVEL · céu da vila (perto do horizonte)
    janelasAcesas: '#FFD27A', // EDITÁVEL · luz das janelas das casinhas
    botaoHeroFundo: '#F2B544', // EDITÁVEL · botão "Quero apadrinhar" do topo
    botaoHeroTexto: '#1D1D1F', // EDITÁVEL
    faixaCorreio: ['#C41E3A', '#152A4A'], // EDITÁVEL · listras da faixa de correio aéreo
    seloFundo: '#FFF8E7', // EDITÁVEL · fundo do selo postal da cartinha
    seloBorda: '#C41E3A', // EDITÁVEL
    carimbo: '#17694C', // EDITÁVEL · cor do carimbo postal
    luzesVaral: ['#C41E3A', '#F2B544', '#17694C', '#4A8FE7'], // EDITÁVEL · lâmpadas do varal
    bolinhasArvore: ['#C41E3A', '#F2B544', '#E9E2D0', '#4A8FE7'], // EDITÁVEL · enfeites acesos da árvore
    papelCartinha: '#FFFEFA', // EDITÁVEL · papel das cartinhas
    linhasCartinha: '#EFE8D8', // EDITÁVEL · pauta do papel
  },

  /* ---------------------------------------------------------------- */
  /* 4 · FONTES                                                        */
  /*    Para usar outra fonte: instale @fontsource/<nome> e importe    */
  /*    em src/styles/fontes.css                                       */
  /* ---------------------------------------------------------------- */
  fontes: {
    titulo: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif', // EDITÁVEL · títulos (SF Pro no Mac, Inter nos demais)
    texto: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif', // EDITÁVEL · leitura e campos
    manuscrita: '"Caveat", "Segoe Script", cursive', // EDITÁVEL · "Querido Papai Noel" e assinaturas
    destaque: '"Playfair Display", Georgia, serif', // EDITÁVEL · itálico do título da página inicial
  },

  /* ---------------------------------------------------------------- */
  /* 5 · ELEMENTOS VISUAIS                                            */
  /* ---------------------------------------------------------------- */
  elementos: {
    mascote: 'rena', // EDITÁVEL · 'rena' | 'boneco' | 'pinguim' (ou um novo do catálogo)
    selo: 'estrela', // EDITÁVEL · 'estrela' | 'pinheiro' | 'sino' (ou um novo do catálogo)
    enfeiteCard: 'azevinho', // EDITÁVEL · 'azevinho' | 'bolas' | 'laco' | 'nenhum'
    neve: {
      ativa: true, // EDITÁVEL
      quantidade: 20, // EDITÁVEL · densidade da neve: até 16 = leve, acima = mais flocos
    },
    varalDeLuzes: true, // EDITÁVEL · varal abaixo do cabeçalho
    guirlandaNoLogo: true, // EDITÁVEL · guirlanda com sino ao lado do nome
    sinoBalanca: true, // EDITÁVEL · sino do logo balança ao passar o mouse
    trenoNoCeu: false, // EDITÁVEL · true = trenó cruzando o céu entre as nuvens
    animacaoEnvio: true, // EDITÁVEL · carimbo + envelope voando ao confirmar o apadrinhamento
    temaInicial: 'claro', // EDITÁVEL · 'claro' | 'escuro' | 'sistema'
  },

  /* ---------------------------------------------------------------- */
  /* 6 · TEXTOS DA PÁGINA INICIAL                                     */
  /* ---------------------------------------------------------------- */
  textos: {
    hero: {
      sobrelinha: 'Campanha de Natal 2026', // EDITÁVEL
      titulo: 'Uma cartinha.', // EDITÁVEL
      tituloDestaque: 'Um Natal mais feliz.', // EDITÁVEL · parte em itálico dourado
      subtitulo:
        'Realize o pedido de Natal de uma criança acolhida em São Luís. Você informa quanto quer contribuir e recebe cartinhas que cabem no seu orçamento, cada uma com o motivo da sugestão.', // EDITÁVEL
      botaoPrincipal: 'Quero apadrinhar', // EDITÁVEL
      botaoSecundario: 'Sou uma instituição', // EDITÁVEL
      aviso: 'Você paga o presente. A instituição compra e entrega à criança.', // EDITÁVEL
      cartinhaSaudacao: 'Querido Papai Noel,', // EDITÁVEL · texto manuscrito da cartinha ilustrativa
      cartinhaPedido: 'eu queria um presente especial…', // EDITÁVEL · cabe em uma linha
    },
    impacto: {
      sobrelinha: 'A campanha em números', // EDITÁVEL
      titulo: 'Cada presente acende uma luz.', // EDITÁVEL
      legenda: 'Cada bolinha da árvore é uma cartinha. As acesas já têm padrinho.', // EDITÁVEL
    },
    caminho: {
      sobrelinha: 'Do papel ao presente', // EDITÁVEL
      titulo: 'O caminho da cartinha', // EDITÁVEL
      passos: [
        {
          titulo: 'A cartinha é escrita', // EDITÁVEL
          texto: 'A criança escreve no papel e a instituição transcreve só o primeiro nome, a idade e o pedido.', // EDITÁVEL
        },
        {
          titulo: 'Você informa o valor', // EDITÁVEL
          texto: 'Diga quanto quer contribuir. O sistema sugere cartinhas que combinam com você e cabem nesse valor.', // EDITÁVEL
        },
        {
          titulo: 'Escolhe e paga', // EDITÁVEL
          texto: 'Escolha as cartinhas e pague o valor dos presentes. Sua parte termina aqui.', // EDITÁVEL
        },
        {
          titulo: 'A instituição entrega', // EDITÁVEL
          texto: 'Com o valor arrecadado, a instituição compra o presente e entrega à criança. Você acompanha o status.', // EDITÁVEL
        },
      ],
    },
    compromissos: [
      {
        icone: 'escudo',
        titulo: 'Privacidade das crianças', // EDITÁVEL
        texto: 'Sem fotos, sem sobrenome, sem endereço. Você vê só o primeiro nome, a idade e o pedido.', // EDITÁVEL
      },
      {
        icone: 'carteira',
        titulo: 'Cabe no seu bolso', // EDITÁVEL
        texto: 'As sugestões respeitam o valor que você informou. Você paga só o que escolheu.', // EDITÁVEL
      },
      {
        icone: 'relogio',
        titulo: 'Ninguém fica para trás', // EDITÁVEL
        texto: 'Cartinhas que esperam há mais tempo sobem na lista, sempre que combinarem com você.', // EDITÁVEL
      },
    ],
    duvidas: {
      sobrelinha: 'Dúvidas comuns', // EDITÁVEL
      titulo: 'Perguntas frequentes', // EDITÁVEL
      texto: 'O essencial sobre como o seu apadrinhamento vira presente nas mãos de uma criança.', // EDITÁVEL
      correioTitulo: 'Você paga, a instituição entrega.', // EDITÁVEL · texto ao lado da caixa de correio
      correioTexto: 'Depois do pagamento, acompanhe cada cartinha na sua área até o presente chegar à criança.', // EDITÁVEL
    },
    faq: [
      {
        pergunta: 'O que exatamente eu pago?', // EDITÁVEL
        resposta: 'Só o valor estimado dos presentes das cartinhas que você escolheu. Não há taxa extra, e o valor nunca passa do orçamento que você informou.',
      },
      {
        pergunta: 'Preciso comprar ou entregar o presente?',
        resposta: 'Não. Sua parte é escolher a cartinha e pagar. Com o valor arrecadado, a instituição compra o presente e entrega à criança.',
      },
      {
        pergunta: 'Como sei que o presente chegou?',
        resposta: 'Em "Meus apadrinhamentos" você acompanha cada cartinha. Quando a instituição entrega o presente à criança, o status muda para Entregue.',
      },
      {
        pergunta: 'Como as cartinhas são sugeridas para mim?',
        resposta: 'Comparamos seus interesses, a idade dos seus filhos e a proximidade com cada cartinha. Quem espera há mais tempo ganha prioridade, e cada sugestão explica o motivo.',
      },
      {
        pergunta: 'Os dados das crianças ficam protegidos?',
        resposta: 'Sim. Guardamos só o primeiro nome, a idade, os interesses e o pedido. Nunca há foto, sobrenome ou endereço da criança.',
      },
    ],
    chamadaFinal: {
      titulo: 'Uma cartinha está esperando por você.', // EDITÁVEL
      texto: 'Crie seu perfil em poucos minutos, informe quanto quer contribuir e veja os pedidos que combinam com você.', // EDITÁVEL
      botao: 'Quero apadrinhar', // EDITÁVEL
    },
    instituicoes: {
      sobrelinha: 'Para casas de acolhimento', // EDITÁVEL
      titulo: 'Leve sua instituição para a campanha', // EDITÁVEL
      texto: 'Após a aprovação da equipe, cadastre as cartinhas do ano, compre os presentes com o valor dos padrinhos e informe cada entrega.', // EDITÁVEL
      botao: 'Cadastrar instituição', // EDITÁVEL
    },
    rodape: {
      descricao: 'Uma campanha da Liga LIA · Ceuma para levar o pedido de cada cartinha até quem pode realizá-lo.', // EDITÁVEL
      privacidade: 'Nenhuma foto ou dado pessoal de criança é exibido.', // EDITÁVEL
    },
  },

  /* ---------------------------------------------------------------- */
  /* 7 · LISTAS USADAS EM FORMULÁRIOS                                 */
  /*    Precisam bater com o back-end (tabela de interesses).         */
  /* ---------------------------------------------------------------- */
  listas: {
    /* As 7 categorias do modelo de IA. "valor" é o que vai para a API e para a
     * tabela categoria (exatamente como a IA foi treinada); "rotulo" é o texto
     * que aparece na tela e pode ser editado à vontade. Não mude os valores. */
    interesses: [
      { valor: 'brinquedo', rotulo: 'Brinquedos' }, // EDITÁVEL (só o rótulo)
      { valor: 'esporte', rotulo: 'Esporte' }, // EDITÁVEL (só o rótulo)
      { valor: 'leitura', rotulo: 'Leitura' }, // EDITÁVEL (só o rótulo)
      { valor: 'arte', rotulo: 'Arte' }, // EDITÁVEL (só o rótulo)
      { valor: 'eletronico', rotulo: 'Eletrônicos e games' }, // EDITÁVEL (só o rótulo)
      { valor: 'ar_livre', rotulo: 'Ar livre' }, // EDITÁVEL (só o rótulo)
      { valor: 'musica', rotulo: 'Música' }, // EDITÁVEL (só o rótulo)
    ],
    bairros: ['Centro', 'Renascença', 'Cohama', 'Turu', 'Angelim', 'Cohab', 'Calhau', 'São Francisco'],
  },
};

export default siteConfig;
