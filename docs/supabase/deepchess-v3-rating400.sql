-- =====================================================================
-- DeepChess — atualização 3: rating online começa em 400 (e nunca fica abaixo de 100)
-- Rodar depois das atualizações 1 e 2. Pode rodar mais de uma vez.
-- =====================================================================

alter table public.profiles alter column online_rating set default 400;
alter table public.match_queue alter column rating set default 400;

-- quem ainda não jogou nenhuma partida online passa de 1000 para 400
update public.profiles set online_rating = 400
  where online_rating = 1000 and online_wins = 0 and online_losses = 0 and online_draws = 0;

-- encerrar partida: mesmo cálculo (Elo, K = 32), com piso de 100
create or replace function public.finish_game(g uuid, res text, why text) returns public.games language plpgsql security definer set search_path = public as $$
declare r games; rw int; rb int; ew float; sw float; k int := 32;
begin
  select * into r from games where id = g for update;
  if r.id is null or r.status <> 'active' or auth.uid() not in (r.white, r.black) then raise exception 'Não é possível encerrar.'; end if;
  if res not in ('1-0','0-1','1/2-1/2') then raise exception 'Resultado inválido.'; end if;
  if why = 'desistência' and ((res = '1-0' and auth.uid() <> r.black) or (res = '0-1' and auth.uid() <> r.white)) then raise exception 'Só dá para desistir da própria partida.'; end if;
  update games set status = 'finished', result = res, reason = why, updated_at = now() where id = g returning * into r;
  select online_rating into rw from profiles where id = r.white;
  select online_rating into rb from profiles where id = r.black;
  ew := 1 / (1 + power(10, (rb - rw) / 400.0));
  sw := case res when '1-0' then 1 when '0-1' then 0 else 0.5 end;
  update profiles set online_rating = greatest(100, rw + round(k * (sw - ew))),
    online_wins = online_wins + (sw = 1)::int, online_losses = online_losses + (sw = 0)::int, online_draws = online_draws + (sw = 0.5)::int
    where id = r.white;
  update profiles set online_rating = greatest(100, rb + round(k * ((1 - sw) - (1 - ew)))),
    online_wins = online_wins + (sw = 0)::int, online_losses = online_losses + (sw = 1)::int, online_draws = online_draws + (sw = 0.5)::int
    where id = r.black;
  return r;
end $$;

-- procurar partida: quem não tem rating conta como 400
create or replace function public.find_match(clock_min int) returns public.games
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  ms int := case when clock_min > 0 then clock_min * 60000 else null end;
  my_r int; opp record; g games; w uuid; b uuid;
begin
  if me is null then raise exception 'Faça login.'; end if;
  select * into g from games
    where kind = 'match' and status = 'active' and me in (white, black)
      and created_at > now() - interval '2 minutes' and coalesce(array_length(moves, 1), 0) = 0
    order by created_at desc limit 1;
  if g.id is not null then delete from match_queue where user_id = me; return g; end if;
  select online_rating into my_r from profiles where id = me;
  select q.* into opp from match_queue q
    where q.user_id <> me and q.clock_ms is not distinct from ms and q.updated_at > now() - interval '20 seconds'
    order by abs(q.rating - coalesce(my_r, 400)), q.updated_at
    limit 1 for update skip locked;
  if opp.user_id is null then
    insert into match_queue (user_id, clock_ms, rating, updated_at) values (me, ms, coalesce(my_r, 400), now())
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

-- conferência (deve vir tudo true)
select 'rating inicial 400' as item, (select column_default like '400%' from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'online_rating') as ok
union all select 'ninguém sem partidas com 1000', not exists (select 1 from public.profiles where online_rating = 1000 and online_wins + online_losses + online_draws = 0);
