-- =====================================================================
-- NataLIA · ESTRUTURA DO BANCO (igual ao Supabase "projeto grinch" em 09/12/2026)
-- Serve para recriar o banco do zero (ex.: um Supabase novo ou um PostgreSQL local).
-- NÃO rode no banco atual: as tabelas já existem lá.
-- Ordem: 01_estrutura.sql  ->  02_dados_iniciais.sql
-- =====================================================================

-- Name: administrador; Type: TABLE; Schema: public

CREATE TABLE public.administrador (
    id_administrador integer NOT NULL,
    nome character varying NOT NULL,
    email text NOT NULL,
    senha_hash text NOT NULL
);

-- Name: administrador_id_administrador_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.administrador_id_administrador_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: administrador_id_administrador_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.administrador_id_administrador_seq OWNED BY public.administrador.id_administrador;

-- Name: apadrinhamento; Type: TABLE; Schema: public

CREATE TABLE public.apadrinhamento (
    id_apadrinhamento integer NOT NULL,
    fkid_cartinha integer NOT NULL,
    fkid_padrinho integer NOT NULL,
    apadrinhado_em timestamp without time zone DEFAULT now() NOT NULL,
    status character varying DEFAULT 'apadrinhada'::character varying NOT NULL,
    entregue_em timestamp without time zone,
    valor numeric(10,2) NOT NULL,
    pontuacao numeric,
    justificativa text,
    pagamento_id character varying,
    pagamento_status character varying DEFAULT 'pendente'::character varying NOT NULL,
    CONSTRAINT apadrinhamento_pagamento_status_check CHECK (((pagamento_status)::text = ANY ((ARRAY['pendente'::character varying, 'pago'::character varying, 'falhou'::character varying, 'estornado'::character varying])::text[]))),
    CONSTRAINT apadrinhamento_status_check CHECK (((status)::text = ANY ((ARRAY['apadrinhada'::character varying, 'entregue'::character varying])::text[]))),
    CONSTRAINT apadrinhamento_valor_check CHECK ((valor > (0)::numeric))
);

-- Name: apadrinhamento_id_apadrinhamento_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.apadrinhamento_id_apadrinhamento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: apadrinhamento_id_apadrinhamento_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.apadrinhamento_id_apadrinhamento_seq OWNED BY public.apadrinhamento.id_apadrinhamento;

-- Name: bairro; Type: TABLE; Schema: public

CREATE TABLE public.bairro (
    id_bairro integer NOT NULL,
    nome character varying NOT NULL
);

-- Name: bairro_id_bairro_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.bairro_id_bairro_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: bairro_id_bairro_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.bairro_id_bairro_seq OWNED BY public.bairro.id_bairro;

-- Name: cartinha; Type: TABLE; Schema: public

CREATE TABLE public.cartinha (
    id_cartinha integer NOT NULL,
    escreveu_carta boolean DEFAULT false NOT NULL,
    texto_carta text,
    presente_pedido character varying NOT NULL,
    fkid_categoria integer NOT NULL,
    valor_estimado numeric NOT NULL,
    data_cadastro date DEFAULT CURRENT_DATE NOT NULL,
    status character varying DEFAULT 'disponivel'::character varying NOT NULL,
    fkid_instituicao integer NOT NULL,
    ano integer DEFAULT (EXTRACT(year FROM now()))::integer NOT NULL,
    primeiro_nome character varying NOT NULL,
    idade integer NOT NULL,
    genero character(1),
    foto_cartinha_url text,
    CONSTRAINT cartinha_genero_check CHECK ((genero = ANY (ARRAY['M'::bpchar, 'F'::bpchar]))),
    CONSTRAINT cartinha_idade_check CHECK (((idade >= 0) AND (idade <= 17))),
    CONSTRAINT cartinha_status_check CHECK (((status)::text = ANY ((ARRAY['disponivel'::character varying, 'apadrinhada'::character varying, 'entregue'::character varying])::text[]))),
    CONSTRAINT cartinha_valor_estimado_check CHECK (((valor_estimado >= (1)::numeric) AND (valor_estimado <= (1000)::numeric)))
);

-- Name: cartinha_id_cartinha_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.cartinha_id_cartinha_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: cartinha_id_cartinha_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.cartinha_id_cartinha_seq OWNED BY public.cartinha.id_cartinha;

-- Name: cartinha_interesse; Type: TABLE; Schema: public

CREATE TABLE public.cartinha_interesse (
    fkid_cartinha integer NOT NULL,
    fkid_categoria integer NOT NULL
);

-- Name: categoria; Type: TABLE; Schema: public

CREATE TABLE public.categoria (
    id_categoria integer NOT NULL,
    nome character varying NOT NULL
);

-- Name: categoria_id_categoria_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.categoria_id_categoria_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: categoria_id_categoria_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.categoria_id_categoria_seq OWNED BY public.categoria.id_categoria;

-- Name: filho_interesse; Type: TABLE; Schema: public

CREATE TABLE public.filho_interesse (
    fkid_filho integer NOT NULL,
    fkid_categoria integer NOT NULL
);

-- Name: filho_padrinho; Type: TABLE; Schema: public

CREATE TABLE public.filho_padrinho (
    id_filho integer NOT NULL,
    fkid_padrinho integer NOT NULL,
    idade integer NOT NULL,
    genero character(1),
    CONSTRAINT filho_padrinho_idade_check CHECK (((idade >= 0) AND (idade <= 17))),
    CONSTRAINT filho_padrinho_sexo_check CHECK ((genero = ANY (ARRAY['M'::bpchar, 'F'::bpchar])))
);

-- Name: filho_padrinho_id_filho_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.filho_padrinho_id_filho_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: filho_padrinho_id_filho_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.filho_padrinho_id_filho_seq OWNED BY public.filho_padrinho.id_filho;

-- Name: instituicao; Type: TABLE; Schema: public

CREATE TABLE public.instituicao (
    id_instituicao integer NOT NULL,
    nome character varying NOT NULL,
    cnpj character(14) NOT NULL,
    fkid_bairro integer NOT NULL,
    endereco character varying NOT NULL,
    telefone character varying,
    email character varying NOT NULL,
    responsavel character varying NOT NULL,
    senha_hash character varying NOT NULL,
    fkid_validado_por integer,
    status character varying DEFAULT 'pendente'::character varying NOT NULL,
    validado_em timestamp without time zone,
    cidade character varying DEFAULT 'São Luís'::character varying NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT instituicao_status_check CHECK (((status)::text = ANY ((ARRAY['pendente'::character varying, 'aprovada'::character varying, 'recusada'::character varying])::text[])))
);

-- Name: instituicao_id_instituicao_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.instituicao_id_instituicao_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: instituicao_id_instituicao_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.instituicao_id_instituicao_seq OWNED BY public.instituicao.id_instituicao;

-- Name: padrinho; Type: TABLE; Schema: public

CREATE TABLE public.padrinho (
    id_padrinho integer NOT NULL,
    nome character varying NOT NULL,
    email character varying NOT NULL,
    telefone character varying,
    senha_hash character varying NOT NULL,
    fkid_bairro integer NOT NULL,
    orcamento numeric,
    hobbies_texto text,
    data_cadastro timestamp without time zone DEFAULT now() NOT NULL,
    cidade character varying DEFAULT 'São Luís'::character varying NOT NULL,
    preferencia_genero character(1),
    CONSTRAINT padrinho_orcamento_check CHECK ((orcamento > (0)::numeric)),
    CONSTRAINT padrinho_preferencia_genero_check CHECK ((preferencia_genero = ANY (ARRAY['M'::bpchar, 'F'::bpchar])))
);

-- Name: padrinho_id_padrinho_seq; Type: SEQUENCE; Schema: public

CREATE SEQUENCE public.padrinho_id_padrinho_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: padrinho_id_padrinho_seq; Type: SEQUENCE OWNED BY; Schema: public

ALTER SEQUENCE public.padrinho_id_padrinho_seq OWNED BY public.padrinho.id_padrinho;

-- Name: padrinho_interesse; Type: TABLE; Schema: public

CREATE TABLE public.padrinho_interesse (
    fkid_padrinho integer NOT NULL,
    fkid_categoria integer NOT NULL
);

-- Name: administrador id_administrador; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.administrador ALTER COLUMN id_administrador SET DEFAULT nextval('public.administrador_id_administrador_seq'::regclass);

-- Name: apadrinhamento id_apadrinhamento; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.apadrinhamento ALTER COLUMN id_apadrinhamento SET DEFAULT nextval('public.apadrinhamento_id_apadrinhamento_seq'::regclass);

-- Name: bairro id_bairro; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.bairro ALTER COLUMN id_bairro SET DEFAULT nextval('public.bairro_id_bairro_seq'::regclass);

-- Name: cartinha id_cartinha; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.cartinha ALTER COLUMN id_cartinha SET DEFAULT nextval('public.cartinha_id_cartinha_seq'::regclass);

-- Name: categoria id_categoria; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.categoria ALTER COLUMN id_categoria SET DEFAULT nextval('public.categoria_id_categoria_seq'::regclass);

-- Name: filho_padrinho id_filho; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.filho_padrinho ALTER COLUMN id_filho SET DEFAULT nextval('public.filho_padrinho_id_filho_seq'::regclass);

-- Name: instituicao id_instituicao; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.instituicao ALTER COLUMN id_instituicao SET DEFAULT nextval('public.instituicao_id_instituicao_seq'::regclass);

-- Name: padrinho id_padrinho; Type: DEFAULT; Schema: public

ALTER TABLE ONLY public.padrinho ALTER COLUMN id_padrinho SET DEFAULT nextval('public.padrinho_id_padrinho_seq'::regclass);

-- Name: administrador administrador_email_key; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.administrador
    ADD CONSTRAINT administrador_email_key UNIQUE (email);

-- Name: administrador administrador_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.administrador
    ADD CONSTRAINT administrador_pkey PRIMARY KEY (id_administrador);

-- Name: apadrinhamento apadrinhamento_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.apadrinhamento
    ADD CONSTRAINT apadrinhamento_pkey PRIMARY KEY (id_apadrinhamento);

-- Name: bairro bairro_nome_key; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.bairro
    ADD CONSTRAINT bairro_nome_key UNIQUE (nome);

-- Name: bairro bairro_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.bairro
    ADD CONSTRAINT bairro_pkey PRIMARY KEY (id_bairro);

-- Name: cartinha_interesse cartinha_interesse_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.cartinha_interesse
    ADD CONSTRAINT cartinha_interesse_pkey PRIMARY KEY (fkid_cartinha, fkid_categoria);

-- Name: cartinha cartinha_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.cartinha
    ADD CONSTRAINT cartinha_pkey PRIMARY KEY (id_cartinha);

-- Name: categoria categoria_nome_key; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_nome_key UNIQUE (nome);

-- Name: categoria categoria_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_pkey PRIMARY KEY (id_categoria);

-- Name: filho_interesse filho_interesse_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.filho_interesse
    ADD CONSTRAINT filho_interesse_pkey PRIMARY KEY (fkid_filho, fkid_categoria);

-- Name: filho_padrinho filho_padrinho_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.filho_padrinho
    ADD CONSTRAINT filho_padrinho_pkey PRIMARY KEY (id_filho);

-- Name: instituicao instituicao_cnpj_key; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.instituicao
    ADD CONSTRAINT instituicao_cnpj_key UNIQUE (cnpj);

-- Name: instituicao instituicao_email_key; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.instituicao
    ADD CONSTRAINT instituicao_email_key UNIQUE (email);

-- Name: instituicao instituicao_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.instituicao
    ADD CONSTRAINT instituicao_pkey PRIMARY KEY (id_instituicao);

-- Name: padrinho padrinho_email_key; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.padrinho
    ADD CONSTRAINT padrinho_email_key UNIQUE (email);

-- Name: padrinho_interesse padrinho_interesse_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.padrinho_interesse
    ADD CONSTRAINT padrinho_interesse_pkey PRIMARY KEY (fkid_padrinho, fkid_categoria);

-- Name: padrinho padrinho_pkey; Type: CONSTRAINT; Schema: public

ALTER TABLE ONLY public.padrinho
    ADD CONSTRAINT padrinho_pkey PRIMARY KEY (id_padrinho);

-- Name: idx_apadrinhamento_padrinho; Type: INDEX; Schema: public

CREATE INDEX idx_apadrinhamento_padrinho ON public.apadrinhamento USING btree (fkid_padrinho);

-- Name: idx_apadrinhamento_pagamento; Type: INDEX; Schema: public

CREATE INDEX idx_apadrinhamento_pagamento ON public.apadrinhamento USING btree (pagamento_id);

-- Name: idx_cartinha_busca; Type: INDEX; Schema: public

CREATE INDEX idx_cartinha_busca ON public.cartinha USING btree (status, ano, valor_estimado);

-- Name: idx_cartinha_instituicao; Type: INDEX; Schema: public

CREATE INDEX idx_cartinha_instituicao ON public.cartinha USING btree (fkid_instituicao);

-- Name: uma_reserva_ativa_por_cartinha; Type: INDEX; Schema: public

CREATE UNIQUE INDEX uma_reserva_ativa_por_cartinha ON public.apadrinhamento USING btree (fkid_cartinha) WHERE ((pagamento_status)::text = ANY ((ARRAY['pendente'::character varying, 'pago'::character varying])::text[]));

-- Name: apadrinhamento apadrinhamento_fkid_cartinha_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.apadrinhamento
    ADD CONSTRAINT apadrinhamento_fkid_cartinha_fkey FOREIGN KEY (fkid_cartinha) REFERENCES public.cartinha(id_cartinha);

-- Name: apadrinhamento apadrinhamento_fkid_padrinho_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.apadrinhamento
    ADD CONSTRAINT apadrinhamento_fkid_padrinho_fkey FOREIGN KEY (fkid_padrinho) REFERENCES public.padrinho(id_padrinho);

-- Name: cartinha cartinha_fkid_categoria_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.cartinha
    ADD CONSTRAINT cartinha_fkid_categoria_fkey FOREIGN KEY (fkid_categoria) REFERENCES public.categoria(id_categoria);

-- Name: cartinha cartinha_fkid_instituicao_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.cartinha
    ADD CONSTRAINT cartinha_fkid_instituicao_fkey FOREIGN KEY (fkid_instituicao) REFERENCES public.instituicao(id_instituicao);

-- Name: cartinha_interesse cartinha_interesse_fkid_cartinha_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.cartinha_interesse
    ADD CONSTRAINT cartinha_interesse_fkid_cartinha_fkey FOREIGN KEY (fkid_cartinha) REFERENCES public.cartinha(id_cartinha) ON DELETE CASCADE;

-- Name: cartinha_interesse cartinha_interesse_fkid_categoria_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.cartinha_interesse
    ADD CONSTRAINT cartinha_interesse_fkid_categoria_fkey FOREIGN KEY (fkid_categoria) REFERENCES public.categoria(id_categoria);

-- Name: filho_interesse filho_interesse_fkid_categoria_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.filho_interesse
    ADD CONSTRAINT filho_interesse_fkid_categoria_fkey FOREIGN KEY (fkid_categoria) REFERENCES public.categoria(id_categoria);

-- Name: filho_interesse filho_interesse_fkid_filho_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.filho_interesse
    ADD CONSTRAINT filho_interesse_fkid_filho_fkey FOREIGN KEY (fkid_filho) REFERENCES public.filho_padrinho(id_filho) ON DELETE CASCADE;

-- Name: filho_padrinho filho_padrinho_fkid_padrinho_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.filho_padrinho
    ADD CONSTRAINT filho_padrinho_fkid_padrinho_fkey FOREIGN KEY (fkid_padrinho) REFERENCES public.padrinho(id_padrinho) ON DELETE CASCADE;

-- Name: instituicao instituicao_fkid_administrador_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.instituicao
    ADD CONSTRAINT instituicao_fkid_administrador_fkey FOREIGN KEY (fkid_validado_por) REFERENCES public.administrador(id_administrador);

-- Name: instituicao instituicao_fkid_bairro_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.instituicao
    ADD CONSTRAINT instituicao_fkid_bairro_fkey FOREIGN KEY (fkid_bairro) REFERENCES public.bairro(id_bairro);

-- Name: padrinho padrinho_fkid_bairro_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.padrinho
    ADD CONSTRAINT padrinho_fkid_bairro_fkey FOREIGN KEY (fkid_bairro) REFERENCES public.bairro(id_bairro);

-- Name: padrinho_interesse padrinho_interesse_fkid_categoria_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.padrinho_interesse
    ADD CONSTRAINT padrinho_interesse_fkid_categoria_fkey FOREIGN KEY (fkid_categoria) REFERENCES public.categoria(id_categoria);

-- Name: padrinho_interesse padrinho_interesse_fkid_padrinho_fkey; Type: FK CONSTRAINT; Schema: public

ALTER TABLE ONLY public.padrinho_interesse
    ADD CONSTRAINT padrinho_interesse_fkid_padrinho_fkey FOREIGN KEY (fkid_padrinho) REFERENCES public.padrinho(id_padrinho) ON DELETE CASCADE;

-- Name: cartinha_interesse; Type: ROW SECURITY; Schema: public

-- Name: filho_interesse; Type: ROW SECURITY; Schema: public


-- Segurança: RLS ligado em todas as tabelas. O front nunca fala direto com o banco;
-- só o back, que entra com o usuário dono das tabelas.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['administrador','apadrinhamento','bairro','cartinha','cartinha_interesse','categoria',
                           'filho_interesse','filho_padrinho','instituicao','padrinho','padrinho_interesse'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    END IF;
  END LOOP;
END $$;
