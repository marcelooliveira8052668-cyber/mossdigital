-- ============================================================
-- Cinema Prime — SQL de integração (Supabase / PostgreSQL)
-- Como usar: Supabase > SQL Editor > colar tudo > Run.
-- Guia completo: INTEGRACAO-BANCO.md
-- ATENÇÃO: rode uma vez só (criação). Para recomeçar do zero,
-- apague as tabelas no painel antes de rodar de novo.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Programação ----------
create table if not exists public.movies (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  genre       text not null default 'Drama',
  duration_min integer not null default 0,
  rating      text not null default 'Livre',   -- Livre, 10, 12, 14, 16...
  synopsis    text not null default '',
  photo_slug  text,                            -- ex.: 'orion' -> imagens/orion.webp (ou null = arte gerada)
  score       numeric(2,1),                    -- ex.: 4.8 (null = calculado no site)
  sort_order  integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- Bomboniere ----------
create table if not exists public.snacks (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  description text not null default '',
  price_cents integer not null default 0,      -- guarde centavos: R$ 18,00 = 1800
  sort_order integer not null default 0,
  active     boolean not null default true
);

-- ---------- Sessões (salas/horários por filme) ----------
create table if not exists public.sessions (
  id       uuid primary key default gen_random_uuid(),
  movie_id uuid not null references public.movies(id) on delete cascade,
  room     text not null default 'Sala 1',
  format   text not null default '2D',         -- '2D · Dublado', '3D · Legendado'...
  show_date date not null,
  show_time time not null,
  created_at timestamptz not null default now()
);

-- ---------- Pedidos ----------
-- O site grava aqui via PostgREST (anon key). Os itens vão em jsonb
-- para este demo; se o cinema precisar de relatório por item,
-- normalize em order_items depois (ver INTEGRACAO-BANCO.md).
create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  code           text unique,
  items          jsonb not null,
  coupon         text,
  subtotal_cents integer not null default 0,
  discount_cents integer not null default 0,
  total_cents    integer not null default 0,
  status         text not null default 'simulacao',
  created_at     timestamptz not null default now()
);

-- ---------- Segurança: RLS ----------
alter table public.movies   enable row level security;
alter table public.snacks   enable row level security;
alter table public.sessions enable row level security;
alter table public.orders   enable row level security;

-- Catálogo público: qualquer visitante lê filmes/lanches/sessões ativos.
create policy "catalogo publico pode ler filmes"
  on public.movies for select using (active = true);
create policy "catalogo publico pode ler lanches"
  on public.snacks for select using (active = true);
create policy "catalogo publico pode ler sessoes"
  on public.sessions for select using (true);

-- Pedidos: o site (anon) só pode INSERIR. Ler pedidos continua
-- restrito (só service_role/painel do cliente leem).
create policy "site pode criar pedido"
  on public.orders for insert with check (true);

-- ATENÇÃO (produção real): antes de vender ingressos de verdade,
-- restrinja o insert de orders com validação no servidor/Edge
-- Function e nunca confie nos valores vindos do navegador.
-- Veja a seção "Produção real" do INTEGRACAO-BANCO.md.

-- ---------- Dados fictícios de exemplo (os mesmos do modo demo) ----------
insert into public.movies (title, genre, duration_min, rating, synopsis, photo_slug, sort_order) values
  ('Além de Órion','Ficção científica',128,'12','Uma equipe encontra um sinal misterioso na fronteira do universo.','orion',1),
  ('A Última Aurora','Aventura',112,'10','Dois exploradores atravessam montanhas em busca de uma cidade esquecida.','aurora',2),
  ('O Código da Meia-Noite','Suspense',115,'14','Uma investigadora tenta decifrar uma mensagem que chega todas as noites.','meia_noite',3),
  ('Pequenos Gigantes','Animação',92,'Livre','Amigos diminutos embarcam em uma aventura em um jardim gigantesco.','gigantes',4),
  ('Cartas para o Amanhã','Romance',104,'12','Duas pessoas descobrem uma conexão por meio de cartas antigas.','cartas',5),
  ('Rota 77','Ação',119,'14','Um piloto precisa atravessar o deserto para entregar uma encomenda decisiva.','rota',6),
  ('O Jardim das Estrelas','Fantasia',108,'Livre','Uma menina encontra flores capazes de iluminar o céu.','estrelas',7),
  ('Cidade em Silêncio','Suspense',110,'16','Um repórter investiga o desaparecimento de sons em uma cidade.','cidade',8),
  ('Um Verão Inesquecível','Comédia',95,'10','Uma família improvisa férias em uma pequena vila costeira.','verao',9),
  ('Marés de Esperança','Drama',120,'12','Uma comunidade pesqueira se une para reconstruir seu porto.','mares',10)
on conflict do nothing;

insert into public.snacks (name, description, price_cents, sort_order) values
  ('Pipoca clássica','Pipoca média salgada',1800,1),
  ('Combo individual','Pipoca média + refrigerante',2900,2),
  ('Combo duplo','Pipoca grande + 2 refrigerantes',4900,3),
  ('Kit doce','Chocolate + bebida',2200,4)
on conflict do nothing;
