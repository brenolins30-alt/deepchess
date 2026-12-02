-- =====================================================================
-- DeepChess — atualização 2: área Online (jogadores online + procurar partida)
-- Rodar DEPOIS do deepchess-schema.sql. Pode rodar mais de uma vez.
-- =====================================================================

-- tipo da partida: 'invite' (desafio direto) ou 'match' (procurar partida)
alter table public.games add column if not exists kind text not null default 'invite';

-- fila de quem está procurando partida
create table if not exists public.match_queue (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  clock_ms int,                               -- null = sem relógio
  rating int not null default 1000,
  updated_at timestamptz not null default now()
);
alter table public.match_queue enable row level security;
-- sem políticas: ninguém mexe direto na fila, só pelas funções abaixo

-- procurar partida: junta com quem está na fila (mesmo tempo, rating mais próximo).
-- Se não tiver ninguém, entra/continua na fila e devolve vazio. O site chama a cada 3 s.
create or replace function public.find_match(clock_min int) returns public.games
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  ms int := case when clock_min > 0 then clock_min * 60000 else null end;
  my_r int; opp record; g games; w uuid; b uuid;
begin
  if me is null then raise exception 'Faça login.'; end if;
  -- alguém já me encontrou enquanto eu esperava? devolve essa partida
  select * into g from games
    where kind = 'match' and status = 'active' and me in (white, black)
      and created_at > now() - interval '2 minutes' and coalesce(array_length(moves, 1), 0) = 0
    order by created_at desc limit 1;
  if g.id is not null then delete from match_queue where user_id = me; return g; end if;

  select online_rating into my_r from profiles where id = me;
  select q.* into opp from match_queue q
    where q.user_id <> me and q.clock_ms is not distinct from ms and q.updated_at > now() - interval '20 seconds'
    order by abs(q.rating - coalesce(my_r, 1000)), q.updated_at
    limit 1 for update skip locked;

  if opp.user_id is null then
    insert into match_queue (user_id, clock_ms, rating, updated_at) values (me, ms, coalesce(my_r, 1000), now())
      on conflict (user_id) do update set clock_ms = excluded.clock_ms, rating = excluded.rating, updated_at = now();
    return null;
  end if;

  delete from match_queue where user_id in (me, opp.user_id);
  if random() < 0.5 then w := me; b := opp.user_id; else w := opp.user_id; b := me; end if;
  insert into games (white, black, created_by, invited, status, kind, clock_ms, white_ms, black_ms)
    values (w, b, opp.user_id, me, 'active', 'match', ms, ms, ms)
    returning * into g;
  return g;
end $$;

create or replace function public.leave_queue() returns void
language sql security definer set search_path = public as $$
  delete from match_queue where user_id = auth.uid();
$$;

-- jogadores online agora (visto nos últimos 2 minutos), com "jogando" e "procurando partida"
create or replace function public.online_players()
returns table (id uuid, username text, nick text, "char" text, online_rating int, rating int, puzzle_rating int,
               online_wins int, online_losses int, online_draws int, stars int, created_at timestamptz, last_seen timestamptz,
               playing boolean, searching boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.nick, p."char", p.online_rating, p.rating, p.puzzle_rating,
         p.online_wins, p.online_losses, p.online_draws, p.stars, p.created_at, p.last_seen,
         exists (select 1 from games g where g.status = 'active' and p.id in (g.white, g.black) and g.updated_at > now() - interval '15 minutes'),
         exists (select 1 from match_queue q where q.user_id = p.id and q.updated_at > now() - interval '20 seconds')
  from profiles p
  where p.last_seen > now() - interval '2 minutes' and p."char" is not null
  order by p.online_rating desc
  limit 100;
$$;

grant execute on function public.find_match(int), public.leave_queue(), public.online_players() to authenticated;

-- conferência (deve vir tudo true)
select 'coluna kind' as item, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'games' and column_name = 'kind') as ok
union all select 'fila', exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'match_queue')
union all select 'funções novas', (select count(*) = 3 from pg_proc where pronamespace = 'public'::regnamespace and proname in ('find_match', 'leave_queue', 'online_players'));
