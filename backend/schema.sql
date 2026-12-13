create extension if not exists pgcrypto;
create table if not exists usuarios(
 id uuid primary key default gen_random_uuid(),
 usuario text unique not null, senha_hash text not null, nome text,
 papel text not null check (papel in ('staff','producao')),
 ativo boolean not null default true, criado_em timestamptz not null default now());
create table if not exists pedidos(
 id bigserial primary key, modelo text not null, tecido text not null,
 quantidade int not null check (quantidade>0),
 data_pedido date not null default current_date, previsao_entrega date, observacoes text,
 status text not null default 'pendente' check (status in ('pendente','concluido')),
 criado_por uuid references usuarios(id), concluido_por uuid references usuarios(id),
 criado_em timestamptz not null default now(), concluido_em timestamptz);
create table if not exists relatorios_enviados(
 id bigserial primary key, enviado_em timestamptz not null default now(), ate timestamptz not null);
-- RLS ligado e sem políticas: só a API (conexão direta ao banco) acessa os dados
alter table usuarios enable row level security;
alter table pedidos enable row level security;
alter table relatorios_enviados enable row level security;
