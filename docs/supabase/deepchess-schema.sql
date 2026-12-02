-- =====================================================================
-- DeepChess — banco de dados no Supabase
-- Cole TUDO isto em: Supabase → SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (usa IF NOT EXISTS / OR REPLACE).
-- =====================================================================

-- ---------- perfis (1 por conta) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9._-]{3,20}$'),
  nick text not null check (char_length(nick) between 3 and 16),
  char text,                                   -- personagem escolhido (definitivo)
  rating int not null default 400,             -- rating contra os desafiantes
  puzzle_rating int not null default 800,
  online_rating int not null default 1000,     -- rating das partidas entre jogadores
  online_wins int not null default 0,
  online_losses int not null default 0,
  online_draws int not null default 0,
  stars int not null default 0,                -- estrelas dos desafiantes (0–21)
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "perfis visíveis para quem está logado" on public.profiles;
create policy "perfis visíveis para quem está logado" on public.profiles for select to authenticated using (true);
drop policy if exists "cria o próprio perfil" on public.profiles;
create policy "cria o próprio perfil" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "edita o próprio perfil" on public.profiles;
create policy "edita o próprio perfil" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- o personagem não pode ser trocado depois de escolhido
create or replace function public.lock_char() returns trigger language plpgsql as $$
begin
  if old.char is not null and new.char is distinct from old.char then
    raise exception 'O personagem já foi escolhido e não pode ser trocado.';
  end if;
  return new;
end $$;
drop trigger if exists profiles_lock_char on public.profiles;
create trigger profiles_lock_char before update on public.profiles for each row execute function public.lock_char();

-- ---------- progresso salvo na nuvem (aulas, desafios, preferências, histórico) ----------
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
drop policy if exists "progresso só do dono" on public.progress;
create policy "progresso só do dono" on public.progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- amizades ----------
create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
alter table public.friendships enable row level security;
drop policy if exists "vê as próprias amizades" on public.friendships;
create policy "vê as próprias amizades" on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));
drop policy if exists "envia pedido de amizade" on public.friendships;
create policy "envia pedido de amizade" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending');
drop policy if exists "aceita pedido recebido" on public.friendships;
create policy "aceita pedido recebido" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid());
drop policy if exists "desfaz amizade" on public.friendships;
create policy "desfaz amizade" on public.friendships for delete to authenticated using (auth.uid() in (requester, addressee));

create or replace function public.are_friends(a uuid, b uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from friendships f where f.status = 'accepted'
    and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a)));
$$;

-- ---------- partidas entre jogadores ----------
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  white uuid references public.profiles(id) on delete set null,
  black uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  invited uuid references public.profiles(id) on delete cascade,   -- convite para um amigo
  status text not null default 'waiting' check (status in ('waiting','active','finished','declined')),
  fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  moves text[] not null default '{}',
  result text check (result in ('1-0','0-1','1/2-1/2')),
  reason text,
  clock_ms int,                                -- null = sem relógio
  white_ms int, black_ms int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists games_players on public.games (white, black, status);
alter table public.games enable row level security;
-- quem joga vê a partida; amigos de quem joga também (para assistir)
drop policy if exists "jogadores e amigos veem a partida" on public.games;
create policy "jogadores e amigos veem a partida" on public.games for select to authenticated using (
  auth.uid() in (white, black, created_by, invited)
  or public.are_friends(auth.uid(), white) or public.are_friends(auth.uid(), black)
);
drop policy if exists "cria partida" on public.games;
create policy "cria partida" on public.games for insert to authenticated with check (created_by = auth.uid() and auth.uid() in (white, black));
-- lances e resultado só pelas funções abaixo (que conferem a vez)

create or replace function public.accept_game(g uuid) returns public.games language plpgsql security definer set search_path = public as $$
declare r games;
begin
  select * into r from games where id = g for update;
  if r.id is null or r.status <> 'waiting' or r.invited <> auth.uid() then raise exception 'Convite inválido.'; end if;
  update games set white = coalesce(white, auth.uid()), black = coalesce(black, auth.uid()), status = 'active', updated_at = now() where id = g returning * into r;
  return r;
end $$;

create or replace function public.decline_game(g uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update games set status = 'declined', updated_at = now() where id = g and status = 'waiting' and auth.uid() in (invited, created_by);
end $$;

-- registra um lance: confere se é a vez de quem chama (a legalidade é conferida no aplicativo dos dois lados)
create or replace function public.play_move(g uuid, uci text, new_fen text, ply int, w_ms int default null, b_ms int default null)
returns public.games language plpgsql security definer set search_path = public as $$
declare r games; turn text;
begin
  select * into r from games where id = g for update;
  if r.id is null or r.status <> 'active' then raise exception 'Partida não está em andamento.'; end if;
  if coalesce(array_length(r.moves, 1), 0) <> ply then raise exception 'Lance fora de ordem.'; end if;
  turn := split_part(r.fen, ' ', 2);
  if (turn = 'w' and auth.uid() <> r.white) or (turn = 'b' and auth.uid() <> r.black) then raise exception 'Não é a sua vez.'; end if;
  update games set moves = array_append(moves, uci), fen = new_fen, white_ms = coalesce(w_ms, white_ms), black_ms = coalesce(b_ms, black_ms), updated_at = now()
    where id = g returning * into r;
  return r;
end $$;

-- encerra a partida e atualiza o rating online (Elo, K = 32)
create or replace function public.finish_game(g uuid, res text, why text) returns public.games language plpgsql security definer set search_path = public as $$
declare r games; rw int; rb int; ew float; sw float; k int := 32;
begin
  select * into r from games where id = g for update;
  if r.id is null or r.status <> 'active' or auth.uid() not in (r.white, r.black) then raise exception 'Não é possível encerrar.'; end if;
  if res not in ('1-0','0-1','1/2-1/2') then raise exception 'Resultado inválido.'; end if;
  -- desistência só vale contra quem desiste
  if why = 'desistência' and ((res = '1-0' and auth.uid() <> r.black) or (res = '0-1' and auth.uid() <> r.white)) then raise exception 'Só dá para desistir da própria partida.'; end if;
  update games set status = 'finished', result = res, reason = why, updated_at = now() where id = g returning * into r;
  select online_rating into rw from profiles where id = r.white;
  select online_rating into rb from profiles where id = r.black;
  ew := 1 / (1 + power(10, (rb - rw) / 400.0));
  sw := case res when '1-0' then 1 when '0-1' then 0 else 0.5 end;
  update profiles set online_rating = rw + round(k * (sw - ew)),
    online_wins = online_wins + (sw = 1)::int, online_losses = online_losses + (sw = 0)::int, online_draws = online_draws + (sw = 0.5)::int
    where id = r.white;
  update profiles set online_rating = rb + round(k * ((1 - sw) - (1 - ew))),
    online_wins = online_wins + (sw = 0)::int, online_losses = online_losses + (sw = 1)::int, online_draws = online_draws + (sw = 0.5)::int
    where id = r.black;
  return r;
end $$;

grant execute on function public.accept_game(uuid), public.decline_game(uuid), public.play_move(uuid, text, text, int, int, int), public.finish_game(uuid, text, text), public.are_friends(uuid, uuid) to authenticated;

-- ---------- tempo real (partidas ao vivo, convites e amizades) ----------
do $$ begin
  begin alter publication supabase_realtime add table public.games; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.friendships; exception when duplicate_object then null; end;
end $$;
