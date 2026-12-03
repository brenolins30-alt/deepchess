-- =====================================================================
-- DeepChess — atualização 5: trocar de personagem
-- Libera a troca do personagem quantas vezes o jogador quiser
-- (remove a trava criada no schema inicial). Pode rodar mais de uma vez.
-- =====================================================================
drop trigger if exists profiles_lock_char on public.profiles;
drop function if exists public.lock_char();

-- conferência: deve voltar true (a trava não existe mais)
select not exists (
  select 1 from pg_trigger where tgname = 'profiles_lock_char' and tgrelid = 'public.profiles'::regclass
) as troca_liberada;
