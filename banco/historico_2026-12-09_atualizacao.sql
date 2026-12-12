-- JÁ APLICADO no Supabase em 09/12/2026. Guardado só como histórico: NÃO rode de novo.
-- =====================================================================
-- NataLIA · Atualização do banco (09/12/2026)
-- Alinha o banco com o front e com as decisões do grupo:
--   * vocabulário de status do front
--   * instituição se cadastra sozinha; o administrador só valida
--   * o padrinho paga; a instituição compra e entrega o presente
--   * cartinha com os dados do pedido do ano (sem perfil fixo da criança)
-- Tudo numa transação: se algo falhar, nada é aplicado.
-- =====================================================================
begin;

-- Trava de segurança: só aplica se as tabelas que mudam estiverem vazias
do $$
begin
  if (select count(*) from public.crianca) + (select count(*) from public.crianca_interesse)
   + (select count(*) from public.cartinha) + (select count(*) from public.apadrinhamento)
   + (select count(*) from public.filho_padrinho) > 0 then
    raise exception 'Há dados em crianca, cartinha, apadrinhamento ou filho_padrinho. Atualização cancelada para não perder dados.';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 1. INSTITUIÇÃO: cadastro próprio + validação pelo administrador
-- ---------------------------------------------------------------------
alter table public.instituicao drop column troca_senha_obrigatoria;
alter table public.instituicao drop column ativa;
alter table public.instituicao alter column fkid_administrador drop not null;
alter table public.instituicao rename column fkid_administrador to fkid_validado_por;  -- quem aprovou ou recusou
alter table public.instituicao
  add column status      varchar   not null default 'pendente'
                         check (status in ('pendente', 'aprovada', 'recusada')),
  add column validado_em timestamp,
  add column cidade      varchar   not null default 'São Luís',
  add column criado_em   timestamp not null default now();

-- ---------------------------------------------------------------------
-- 2. PADRINHO: campos que o front envia
-- ---------------------------------------------------------------------
alter table public.padrinho alter column orcamento drop not null;   -- o valor é informado a cada busca
alter table public.padrinho alter column fkid_bairro set not null;  -- o cadastro exige bairro
alter table public.padrinho
  add column cidade             varchar not null default 'São Luís',
  add column preferencia_genero char(1) check (preferencia_genero in ('M', 'F'));  -- opcional

-- ---------------------------------------------------------------------
-- 3. FILHOS: gênero + vários interesses por filho (o front envia uma lista)
-- ---------------------------------------------------------------------
alter table public.filho_padrinho rename column sexo to genero;
alter table public.filho_padrinho drop column fkid_categoria;

create table public.filho_interesse (
  fkid_filho     integer not null references public.filho_padrinho(id_filho) on delete cascade,
  fkid_categoria integer not null references public.categoria(id_categoria),
  primary key (fkid_filho, fkid_categoria)
);

-- ---------------------------------------------------------------------
-- 4. CARTINHA: o pedido do ano, com os dados que o front e a IA usam
--    (a tabela crianca sai: não há perfil permanente da criança, RN01)
-- ---------------------------------------------------------------------
alter table public.cartinha drop column fkid_crianca;
alter table public.cartinha
  add column fkid_instituicao  integer not null references public.instituicao(id_instituicao),
  add column ano               integer not null default extract(year from now())::int,
  add column primeiro_nome     varchar not null,
  add column idade             integer not null check (idade between 0 and 17),
  add column genero            char(1) check (genero in ('M', 'F')),
  add column foto_cartinha_url text;                                  -- só o caminho da imagem

alter table public.cartinha drop constraint cartinha_status_check;
alter table public.cartinha alter column status set default 'disponivel';
alter table public.cartinha add constraint cartinha_status_check
  check (status in ('disponivel', 'apadrinhada', 'entregue'));
alter table public.cartinha alter column escreveu_carta set default false;
alter table public.cartinha alter column data_cadastro set default current_date;

create table public.cartinha_interesse (
  fkid_cartinha  integer not null references public.cartinha(id_cartinha) on delete cascade,
  fkid_categoria integer not null references public.categoria(id_categoria),
  primary key (fkid_cartinha, fkid_categoria)
);

drop table public.crianca_interesse;
drop table public.crianca;

create index idx_cartinha_busca       on public.cartinha (status, ano, valor_estimado);
create index idx_cartinha_instituicao on public.cartinha (fkid_instituicao);

-- ---------------------------------------------------------------------
-- 5. APADRINHAMENTO: vocabulário do front + pagamento
-- ---------------------------------------------------------------------
alter table public.apadrinhamento rename column data_escolha to apadrinhado_em;
alter table public.apadrinhamento rename column data_entrega to entregue_em;
alter table public.apadrinhamento alter column apadrinhado_em set default now();

alter table public.apadrinhamento drop constraint apadrinhamento_status_check;
alter table public.apadrinhamento alter column status set default 'apadrinhada';
alter table public.apadrinhamento add constraint apadrinhamento_status_check
  check (status in ('apadrinhada', 'entregue'));

alter table public.apadrinhamento
  add column valor            numeric(10,2) not null check (valor > 0),   -- valor pago pela cartinha
  add column pontuacao        numeric,                                     -- nota da recomendação
  add column justificativa    text,                                        -- motivo da recomendação
  add column pagamento_id     varchar,                                     -- id do pedido no meio de pagamento
  add column pagamento_status varchar not null default 'pendente'
                              check (pagamento_status in ('pendente', 'pago', 'falhou', 'estornado'));

-- Uma cartinha só pode ter um apadrinhamento com pagamento pendente ou pago
drop index public.uma_reserva_ativa_por_cartinha;
create unique index uma_reserva_ativa_por_cartinha
  on public.apadrinhamento (fkid_cartinha) where pagamento_status in ('pendente', 'pago');

create index idx_apadrinhamento_padrinho  on public.apadrinhamento (fkid_padrinho);
create index idx_apadrinhamento_pagamento on public.apadrinhamento (pagamento_id);

-- ---------------------------------------------------------------------
-- 6. SEGURANÇA: RLS nas tabelas novas e sem acesso pela API pública
-- ---------------------------------------------------------------------
alter table public.filho_interesse    enable row level security;
alter table public.cartinha_interesse enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.filho_interesse, public.cartinha_interesse from anon, authenticated;
  end if;
end $$;

commit;
