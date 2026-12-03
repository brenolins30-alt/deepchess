-- =====================================================================
-- DeepChess — atualização 4: nomes únicos
-- check_names(nick, usuario) diz se o nickname ou o usuário já estão em uso,
-- inclusive para quem ainda está se cadastrando (antes de ter conta).
-- Rodar depois das atualizações anteriores. Pode rodar mais de uma vez.
-- =====================================================================
create or replace function public.check_names(n text default null, u text default null) returns text
language sql stable security definer set search_path = public as $$
  select case
    when u is not null and exists (select 1 from profiles where username = lower(trim(u)) and (auth.uid() is null or id <> auth.uid())) then 'user'
    when n is not null and exists (select 1 from profiles where lower(nick) = lower(trim(n)) and (auth.uid() is null or id <> auth.uid())) then 'nick'
    else null end;
$$;
grant execute on function public.check_names(text, text) to anon, authenticated;

-- conferência (deve vir true)
select 'check_names' as item, exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = 'check_names') as ok;
