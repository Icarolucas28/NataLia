-- =====================================================================
-- NataLIA - Sistema Inteligente de Recomendação para Apadrinhamento Solidário
-- Banco de dados (PostgreSQL)
--
-- Como usar:
--   1. Crie um banco vazio chamado natalia (no pgAdmin: Databases > Create > Database).
--   2. Abra o Query Tool conectado ao banco natalia, abra este arquivo e execute (F5).
--
-- Atenção: o script APAGA e recria as tabelas, se já existirem.
-- Use só num banco de desenvolvimento.
-- =====================================================================

DROP TABLE IF EXISTS apadrinhamentos, cartinhas, filhos_padrinho, padrinhos, instituicoes, usuarios CASCADE;

-- ---------------------------------------------------------------------
-- 1. USUARIOS: o login de todos os perfis
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
    id                      SERIAL PRIMARY KEY,
    nome                    TEXT        NOT NULL,
    email                   TEXT        NOT NULL UNIQUE,
    senha_hash              TEXT        NOT NULL,                       -- nunca a senha em texto
    tipo                    TEXT        NOT NULL CHECK (tipo IN ('admin', 'instituicao', 'padrinho')),
    ativo                   BOOLEAN     NOT NULL DEFAULT TRUE,
    troca_senha_obrigatoria BOOLEAN     NOT NULL DEFAULT FALSE,         -- TRUE quando o admin cria a conta
    criado_em               TIMESTAMP   NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 2. PADRINHOS: o perfil de quem doa
-- ---------------------------------------------------------------------
CREATE TABLE padrinhos (
    usuario_id          INT         PRIMARY KEY REFERENCES usuarios(id) ON DELETE RESTRICT,
    tipo_padrinho       TEXT        NOT NULL CHECK (tipo_padrinho IN ('pessoa_fisica', 'familia')),
    bairro              TEXT        NOT NULL CHECK (bairro IN ('Centro', 'Renascença', 'Cohama', 'Turu',
                                                               'Angelim', 'Cohab', 'Calhau', 'São Francisco')),
    cidade              TEXT        NOT NULL DEFAULT 'São Luís',
    interesses          TEXT[]      NOT NULL DEFAULT '{}'
                        CHECK (interesses <@ ARRAY['brinquedo', 'esporte', 'leitura', 'arte',
                                                   'eletronico', 'ar_livre', 'musica']),
    preferencia_genero  TEXT        CHECK (preferencia_genero IN ('M', 'F')),   -- opcional (vazio = sem preferência)
    orcamento_atual     NUMERIC(10,2) CHECK (orcamento_atual > 0)                -- último valor informado; base do saldo
);

-- ---------------------------------------------------------------------
-- 3. FILHOS_PADRINHO: só para o tipo família
-- ---------------------------------------------------------------------
CREATE TABLE filhos_padrinho (
    id              SERIAL PRIMARY KEY,
    padrinho_id     INT         NOT NULL REFERENCES padrinhos(usuario_id) ON DELETE CASCADE,
    idade           INT         NOT NULL CHECK (idade BETWEEN 0 AND 17),
    genero          TEXT        NOT NULL CHECK (genero IN ('M', 'F')),
    interesses      TEXT[]      NOT NULL DEFAULT '{}'
                    CHECK (interesses <@ ARRAY['brinquedo', 'esporte', 'leitura', 'arte',
                                               'eletronico', 'ar_livre', 'musica'])
);

-- ---------------------------------------------------------------------
-- 4. INSTITUICOES: as casas de acolhimento (criadas só pelo administrador)
-- ---------------------------------------------------------------------
CREATE TABLE instituicoes (
    usuario_id          INT         PRIMARY KEY REFERENCES usuarios(id) ON DELETE RESTRICT,
    nome                TEXT        NOT NULL,
    endereco_entrega    TEXT        NOT NULL,                     -- só aparece ao padrinho depois de reservar
    bairro              TEXT        NOT NULL CHECK (bairro IN ('Centro', 'Renascença', 'Cohama', 'Turu',
                                                               'Angelim', 'Cohab', 'Calhau', 'São Francisco')),
    cidade              TEXT        NOT NULL DEFAULT 'São Luís',
    ativa               BOOLEAN     NOT NULL DEFAULT TRUE,
    criada_por          INT         NOT NULL REFERENCES usuarios(id)
);

-- ---------------------------------------------------------------------
-- 5. CARTINHAS: o pedido de cada ano (nunca um perfil fixo da criança)
-- ---------------------------------------------------------------------
CREATE TABLE cartinhas (
    id                  SERIAL PRIMARY KEY,
    instituicao_id      INT         NOT NULL REFERENCES instituicoes(usuario_id) ON DELETE RESTRICT,
    ano                 INT         NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()),
    primeiro_nome       TEXT        NOT NULL,                     -- só o primeiro nome ou apelido
    idade               INT         NOT NULL CHECK (idade BETWEEN 0 AND 17),
    genero              TEXT        CHECK (genero IN ('M', 'F')), -- a IA não usa
    interesses          TEXT[]      NOT NULL DEFAULT '{}'
                        CHECK (interesses <@ ARRAY['brinquedo', 'esporte', 'leitura', 'arte',
                                                   'eletronico', 'ar_livre', 'musica']),
    presente_pedido     TEXT        NOT NULL,
    categoria_pedido    TEXT        NOT NULL CHECK (categoria_pedido IN ('brinquedo', 'esporte', 'leitura', 'arte',
                                                                         'eletronico', 'ar_livre', 'musica')),
    valor_estimado      NUMERIC(10,2) NOT NULL CHECK (valor_estimado > 0),
    escreveu_carta      BOOLEAN     NOT NULL DEFAULT FALSE,
    texto_carta         TEXT,                                     -- transcrição revisada: sem sobrenome nem endereço
    foto_cartinha_url   TEXT,                                     -- só o caminho da imagem
    status              TEXT        NOT NULL DEFAULT 'disponivel'
                        CHECK (status IN ('disponivel', 'reservada', 'entregue')),
    data_cadastro       TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cartinhas_busca ON cartinhas (status, ano, valor_estimado);

-- ---------------------------------------------------------------------
-- 6. APADRINHAMENTOS: as reservas
-- ---------------------------------------------------------------------
CREATE TABLE apadrinhamentos (
    id              SERIAL PRIMARY KEY,
    padrinho_id     INT         NOT NULL REFERENCES padrinhos(usuario_id) ON DELETE RESTRICT,
    cartinha_id     INT         NOT NULL REFERENCES cartinhas(id) ON DELETE RESTRICT,
    valor           NUMERIC(10,2) NOT NULL CHECK (valor > 0),    -- preço na hora da reserva; base do saldo
    justificativa   TEXT,                                         -- o motivo mostrado na sugestão
    status          TEXT        NOT NULL DEFAULT 'ativa'
                    CHECK (status IN ('ativa', 'entregue', 'cancelada', 'expirada')),
    data_reserva    TIMESTAMP   NOT NULL DEFAULT NOW(),
    prazo_entrega   TIMESTAMP   NOT NULL DEFAULT NOW() + INTERVAL '7 days',
    data_entrega    TIMESTAMP
);

-- Uma cartinha nunca tem duas reservas ativas ao mesmo tempo
CREATE UNIQUE INDEX uma_reserva_ativa_por_cartinha
    ON apadrinhamentos (cartinha_id) WHERE status = 'ativa';

CREATE INDEX idx_apadrinhamentos_padrinho ON apadrinhamentos (padrinho_id, status);

-- =====================================================================
-- DADOS DE EXEMPLO (fictícios) para a demonstração
-- Senha de todos os usuários de exemplo: natal2026
-- =====================================================================
INSERT INTO usuarios (id, nome, email, senha_hash, tipo, troca_senha_obrigatoria) VALUES
  (1, 'Maria Souza',   'maria@natalia.org',        '$2b$12$JxTGKjQZwhTbZey9TZKyaunbxArMplD5onO5NahyPCvmz02n2nt2q', 'admin',       FALSE),
  (2, 'Lar Esperança', 'contato@laresperanca.org', '$2b$12$JxTGKjQZwhTbZey9TZKyaunbxArMplD5onO5NahyPCvmz02n2nt2q', 'instituicao', TRUE),
  (3, 'Casa Acolher',  'casa@acolher.org',         '$2b$12$JxTGKjQZwhTbZey9TZKyaunbxArMplD5onO5NahyPCvmz02n2nt2q', 'instituicao', FALSE),
  (4, 'João Lima',     'joao@exemplo.com',         '$2b$12$JxTGKjQZwhTbZey9TZKyaunbxArMplD5onO5NahyPCvmz02n2nt2q', 'padrinho',    FALSE),
  (5, 'Carla Mendes',  'carla@exemplo.com',        '$2b$12$JxTGKjQZwhTbZey9TZKyaunbxArMplD5onO5NahyPCvmz02n2nt2q', 'padrinho',    FALSE);
SELECT setval('usuarios_id_seq', 5);

INSERT INTO instituicoes (usuario_id, nome, endereco_entrega, bairro, criada_por) VALUES
  (2, 'Lar Esperança', 'Rua das Flores, 120',    'Cohama',     1),
  (3, 'Casa Acolher',  'Av. dos Holandeses, 45', 'Renascença', 1);

INSERT INTO padrinhos (usuario_id, tipo_padrinho, bairro, interesses, preferencia_genero, orcamento_atual) VALUES
  (4, 'pessoa_fisica', 'Renascença', '{esporte,eletronico}', NULL, 200.00),
  (5, 'familia',       'Cohama',     '{arte,leitura}',       'F',  150.00);

INSERT INTO filhos_padrinho (padrinho_id, idade, genero, interesses) VALUES
  (5, 8, 'F', '{arte,musica}'),
  (5, 5, 'M', '{brinquedo}');

INSERT INTO cartinhas (id, instituicao_id, ano, primeiro_nome, idade, genero, interesses, presente_pedido,
                       categoria_pedido, valor_estimado, escreveu_carta, texto_carta, status, data_cadastro) VALUES
  (1, 3, 2026, 'Lucas',  8, 'M', '{esporte}',          'Bola de futebol',    'esporte',    75.00,  TRUE,  'Querido Papai Noel, eu queria uma bola de futebol.', 'reservada',  '2026-12-01'),
  (2, 2, 2026, 'Ana',    7, 'F', '{arte,leitura}',     'Kit de pintura',     'arte',       60.00,  TRUE,  'Querido Papai Noel, eu gosto de pintar.',            'disponivel', '2026-11-28'),
  (3, 2, 2026, 'Bia',    9, 'F', '{musica}',           'Teclado infantil',   'musica',     140.00, FALSE, NULL,                                                 'disponivel', '2026-12-05'),
  (4, 3, 2026, 'Theo',  11, 'M', '{eletronico}',       'Fone de ouvido',     'eletronico', 90.00,  TRUE,  'Querido Papai Noel, quero um fone de ouvido.',       'entregue',   '2026-11-20'),
  (5, 2, 2026, 'Davi',   6, 'M', '{brinquedo}',        'Carrinho de controle','brinquedo', 120.00, TRUE,  'Querido Papai Noel, quero um carrinho.',             'disponivel', '2026-11-25'),
  (6, 3, 2026, 'Helena', 10, 'F', '{leitura}',         'Kit de livros',      'leitura',    90.00,  TRUE,  'Querido Papai Noel, eu amo ler.',                    'disponivel', '2026-12-03'),
  (7, 2, 2026, 'Miguel', 12, 'M', '{esporte,ar_livre}','Chuteira',           'esporte',    130.00, FALSE, NULL,                                                 'disponivel', '2026-11-22'),
  (8, 3, 2026, 'Sofia',  4, 'F', '{brinquedo,arte}',   'Boneca',             'brinquedo',  80.00,  TRUE,  'Querido Papai Noel, eu queria uma boneca.',          'disponivel', '2026-12-06');
SELECT setval('cartinhas_id_seq', 8);

INSERT INTO apadrinhamentos (padrinho_id, cartinha_id, valor, justificativa, status, data_reserva, prazo_entrega, data_entrega) VALUES
  (4, 1, 75.00, 'Gosta de esporte, como você; a instituição fica no seu bairro', 'ativa',    '2026-12-06', '2026-12-13', NULL),
  (4, 4, 90.00, 'Gosta de eletrônico, como você',                                'entregue', '2026-11-21', '2026-11-28', '2026-11-25');

-- =====================================================================
-- SEGURANÇA PARA O SUPABASE
-- No Supabase, as tabelas do schema public podem ficar expostas pela API automática.
-- Ligar o RLS sem criar políticas bloqueia esse acesso: só o back-end, conectado
-- com o usuário postgres (dono das tabelas), lê e grava os dados.
-- Num PostgreSQL comum, estes comandos não atrapalham nada.
-- =====================================================================
ALTER TABLE usuarios        ENABLE ROW LEVEL SECURITY;
ALTER TABLE padrinhos       ENABLE ROW LEVEL SECURITY;
ALTER TABLE filhos_padrinho ENABLE ROW LEVEL SECURITY;
ALTER TABLE instituicoes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cartinhas       ENABLE ROW LEVEL SECURITY;
ALTER TABLE apadrinhamentos ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON usuarios, padrinhos, filhos_padrinho, instituicoes, cartinhas, apadrinhamentos
      FROM anon, authenticated;
  END IF;
END $$;
