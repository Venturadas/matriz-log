-- Tabela de caminhões (rodar no SQL Editor do Supabase)
create table if not exists caminhoes (
    id               bigint generated always as identity primary key,
    placa            varchar(7)   not null unique,
    modelo           varchar(255) not null,
    marca            varchar(255) not null,
    ano              integer,
    cor              varchar(255),
    eixos            integer      not null,
    km               bigint,
    motorista        varchar(255) not null,
    empresa          varchar(255) not null,
    tipo_carga       varchar(255),
    licenciamento    date,
    documentacao_ok  boolean      not null default false,
    bloqueado        boolean      not null default false,
    observacoes      varchar(255)
);

-- Bloqueia acesso pela API pública do Supabase; o backend conecta direto no banco
alter table caminhoes enable row level security;
