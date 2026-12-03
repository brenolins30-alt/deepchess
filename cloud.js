/* ==========================================================================
   DeepChess — contas na nuvem (Supabase)
   - Login com usuário e senha em qualquer aparelho. Por baixo, o Supabase usa
     um e-mail interno (<usuario>@users.deepchess.app); ninguém recebe e-mail.
   - Guarda o progresso (rating, aulas, desafios, estrelas, preferências e
     histórico) na tabela "progress" e o perfil público na "profiles".
   - Amizades, ranking, partidas ao vivo e espectadores (tabelas friendships e
     games + tempo real).
   - Se o servidor não responder (ex.: versão de teste dentro do Claude, que
     bloqueia sites externos), DCCloud.on fica false e o site segue no modo local.
   window.DCCloud expõe tudo isso para profile.js e online.js.
   ========================================================================== */
(function () {
  'use strict';
  const SUPABASE_URL = 'https://cbtbygiuhefwfmamaglk.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNidGJ5Z2l1aGVmd2ZtYW1hZ2xrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMzg3MjEsImV4cCI6MjExMTgxNDcyMX0.rhGfxvIJWleOuQfquNdFgeTEYPpgcRVqS39KNv9vPZE';
  const MAIL = u => `${u}@users.deepchess.app`;
  const OWNER = 'xr_cloud_owner';            // de qual conta é o progresso salvo neste aparelho
  const SYNC_KEYS = ['xr1', 'xadrezpro_features_v1', 'xr_bots', 'xr_story', 'xr_tutorial_done', 'dc-news-seen'];
  const PROFILE_COLS = 'id,username,nick,char,rating,puzzle_rating,online_rating,online_wins,online_losses,online_draws,stars,created_at,last_seen';

  const ls = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) {} } };
  const listeners = new Set();
  const emit = () => listeners.forEach(f => { try { f(api); } catch (_) {} });

  let sb = null, me = null, session = null;

  // a versão de teste do Claude bloqueia servidores externos: detecta isso rápido
  async function reachable() {
    if (window.__dcCloudOff) return false;
    if (window.__dcFakeSupabase) return true;
    if (!window.supabase || !window.supabase.createClient) return false;
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000);
    try { const r = await fetch(SUPABASE_URL + '/auth/v1/health', { headers: { apikey: SUPABASE_ANON_KEY }, signal: ctl.signal }); return r.status < 500; }
    catch (_) { return false; } finally { clearTimeout(t); }
  }

  const err = (e, fallback) => {
    const m = (e && (e.message || e.error_description || e.msg)) || '';
    if (/already registered|already exists|duplicate key.*username/i.test(m)) return 'Esse usuário já existe. Escolha outro ou entre com ele.';
    if (/invalid login|invalid credentials/i.test(m)) return 'Usuário ou senha não conferem.';
    if (/password.*(6|short|least)/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas seguidas. Espere um minuto e tente de novo.';
    if (/fetch|network|failed to/i.test(m)) return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
    if (/confirm/i.test(m)) return 'A conta precisa ser confirmada: no Supabase, desligue "Confirm email" (Authentication → Email).';
    return fallback || m || 'Algo deu errado. Tente de novo.';
  };
  const must = ({ data, error }) => { if (error) throw error; return data; };

  /* ---------- progresso ---------- */
  const localSnapshot = () => { const o = {}; SYNC_KEYS.forEach(k => { const v = ls.get(k); if (v != null) o[k] = v; }); return o; };
  const snapKey = o => JSON.stringify(SYNC_KEYS.map(k => o[k] || null));
  let lastPushed = '';
  function statsFromLocal() {
    const j = k => { try { return JSON.parse(ls.get(k) || 'null'); } catch (_) { return null; } };
    const P = j('xr1') || {}, F = j('xadrezpro_features_v1') || {}, B = j('xr_bots') || {};
    const stars = Array.isArray(B.best) ? B.best.reduce((a, b) => a + (+b || 0), 0) : 0;
    return { rating: +P.rating || 400, puzzle_rating: Math.round(+(F.puzzles && F.puzzles.rating) || 800), stars };
  }
  async function pushProgress(force) {
    if (!api.on || !me) return;
    const snap = localSnapshot(), key = snapKey(snap);
    if (!force && key === lastPushed) return;
    lastPushed = key;
    try {
      must(await sb.from('progress').upsert({ user_id: me.id, data: snap, updated_at: new Date().toISOString() }));
      const st = statsFromLocal();
      const row = must(await sb.from('profiles').update({ ...st, last_seen: new Date().toISOString() }).eq('id', me.id).select(PROFILE_COLS).maybeSingle());
      if (row) { me = row; emit(); }
    } catch (_) { lastPushed = ''; }
  }
  // traz o progresso da conta. Se este aparelho tinha progresso de OUTRA conta, ele é trocado (e a página recarrega).
  async function pullProgress(fresh) {
    const owner = ls.get(OWNER);
    if (owner === me.id && !fresh) return false;
    const row = must(await sb.from('progress').select('data,updated_at').eq('user_id', me.id).maybeSingle());
    const data = row && row.data && typeof row.data === 'object' ? row.data : null;
    if (!data || !Object.keys(data).length) {
      // conta nova: se o aparelho tinha progresso de outra conta, começa do zero; se era progresso sem dono (antes da nuvem), ele vem junto
      if (owner && owner !== me.id) { SYNC_KEYS.forEach(k => { if (k !== 'xr_tutorial_done') ls.set(k, null); }); ls.set(OWNER, me.id); return true; }
      ls.set(OWNER, me.id); await pushProgress(true); return false;
    }
    SYNC_KEYS.forEach(k => ls.set(k, data[k] == null ? null : String(data[k])));
    ls.set(OWNER, me.id); lastPushed = snapKey(localSnapshot());
    return true;
  }

  /* ---------- cache local do perfil (usado pelo resto do jogo) ---------- */
  function cacheProfile() {
    if (!me) return;
    let p = null; try { p = JSON.parse(ls.get('xr_profile') || 'null'); } catch (_) {}
    const next = { ...(p && p.cloud === me.id ? p : {}), v: 3, cloud: me.id, nick: me.nick, user: me.username, char: me.char || null, createdAt: me.created_at };
    ls.set('xr_profile', JSON.stringify(next)); ls.set('xr_session', '1');
  }
  async function loadMe(meta) {
    const uid = session && session.user && session.user.id; if (!uid) { me = null; return null; }
    me = must(await sb.from('profiles').select(PROFILE_COLS).eq('id', uid).maybeSingle());
    if (!me) {
      const md = (session.user.user_metadata) || {};
      // entrou com o Google e ainda não escolheu nickname e usuário: o profile.js mostra o formulário
      if (!md.username) { api.needsProfile = { name: md.full_name || md.name || '', email: session.user.email || '' }; return null; }
      // a conta existe mas o perfil não foi criado (ex.: caiu a internet no cadastro): cria agora
      const username = md.username || String(session.user.email || '').split('@')[0];
      me = must(await sb.from('profiles').insert({ id: uid, username, nick: (meta && meta.nick) || md.nick || username, ...statsFromLocal() }).select(PROFILE_COLS).single());
    }
    cacheProfile();
    return me;
  }

  /* ---------- API ---------- */
  const api = {
    on: false, ready: null,
    get me() { return me; }, get client() { return sb; },
    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
    errText: err,
    // recarrega para aplicar o progresso da conta, sem repetir a abertura e ficando na mesma tela
    reload() { try { sessionStorage.setItem('dc-skip-intro', '1'); } catch (_) {} location.reload(); },

    async signUp(username, pass, nick) {
      const u = String(username).trim().toLowerCase();
      try {
        const taken = await api.nameTaken(nick, u);
        if (taken === 'user') return { error: 'Esse usuário já existe. Escolha outro ou entre com ele.' };
        if (taken === 'nick') return { error: 'Esse nickname já está sendo usado. Escolha outro.' };
        const d = must(await sb.auth.signUp({ email: MAIL(u), password: pass, options: { data: { username: u, nick } } }));
        session = d.session;
        if (!session) { const s = await sb.auth.signInWithPassword({ email: MAIL(u), password: pass }); if (s.error) return { error: err(s.error) }; session = s.data.session; }
        me = must(await sb.from('profiles').upsert({ id: session.user.id, username: u, nick, ...statsFromLocal() }).select(PROFILE_COLS).single());
        cacheProfile();
        const reload = await pullProgress(true);
        startSync(); emit();
        return { me, reload };
      } catch (e) { return { error: err(e) }; }
    },
    async signIn(username, pass) {
      const u = String(username).trim().toLowerCase();
      try {
        const d = await sb.auth.signInWithPassword({ email: MAIL(u), password: pass });
        if (d.error) return { error: err(d.error) };
        session = d.data.session;
        await loadMe();
        const reload = await pullProgress(true);
        startSync(); emit();
        return { me, reload };
      } catch (e) { return { error: err(e) }; }
    },
    // login com o Google (configurado no Supabase em Authentication → Providers → Google)
    google: false,
    needsProfile: null,
    async signInGoogle() {
      try { sessionStorage.setItem('dc-skip-intro', '1'); } catch (_) {}
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) { try { sessionStorage.removeItem('dc-skip-intro'); } catch (_) {} return { error: err(error, 'Não deu para entrar com o Google agora.') }; }
      return {};
    },
    // conta do Google: escolhe nickname e usuário e cria o perfil
    async finishProfile(username, nick) {
      const u = String(username).trim().toLowerCase();
      try {
        const taken = await api.nameTaken(nick, u);
        if (taken === 'user') return { error: 'Esse usuário já existe. Escolha outro.' };
        if (taken === 'nick') return { error: 'Esse nickname já está sendo usado. Escolha outro.' };
        me = must(await sb.from('profiles').insert({ id: session.user.id, username: u, nick, ...statsFromLocal() }).select(PROFILE_COLS).single());
        api.needsProfile = null; cacheProfile();
        const reload = await pullProgress(true);
        startSync(); emit();
        return { me, reload };
      } catch (e) { return { error: err(e) }; }
    },
    async signOut() {
      try { await pushProgress(true); } catch (_) {}
      try { await sb.auth.signOut(); } catch (_) {}
      me = null; session = null; api.needsProfile = null; ls.set('xr_session', null); stopSync(); emit();
    },
    // o nome que aparece no perfil: 3 a 16 caracteres e ninguém mais pode estar usando
    // usa a função check_names do servidor (atualização 4); sem ela, confere direto na tabela
    async nameTaken(nick, user) {
      const r = await sb.rpc('check_names', { n: nick || null, u: user || null });
      if (!r.error) return r.data || null;
      if (user && must(await sb.from('profiles').select('id').eq('username', String(user).toLowerCase()).maybeSingle())) return 'user';
      if (nick) { const q = String(nick).replace(/[\\%_]/g, m => '\\' + m); const rows = must(await sb.from('profiles').select('id').ilike('nick', q).limit(5)) || []; if (rows.some(x => !me || x.id !== me.id)) return 'nick'; }
      return null;
    },
    async nickTaken(nick) { return (await api.nameTaken(nick, null)) === 'nick'; },
    async changeNick(nick) {
      nick = String(nick || '').replace(/\s+/g, ' ').trim();
      if (nick.length < 3 || nick.length > 16) return { error: 'O nome precisa ter de 3 a 16 caracteres.' };
      if (me && nick === me.nick) return { me };
      try {
        if (await api.nickTaken(nick)) return { error: 'Esse nome já está sendo usado. Escolha outro.' };
        me = must(await sb.from('profiles').update({ nick }).eq('id', me.id).select(PROFILE_COLS).single());
        cacheProfile(); emit(); return { me };
      } catch (e) { return { error: err(e) }; }
    },
    async setChar(c) {
      try { me = must(await sb.from('profiles').update({ char: c }).eq('id', me.id).select(PROFILE_COLS).single()); cacheProfile(); emit(); return { me }; }
      catch (e) { return { error: err(e) }; }
    },
    pushProgress,

    /* perfis */
    async profile(username) { return must(await sb.from('profiles').select(PROFILE_COLS).eq('username', String(username).toLowerCase()).maybeSingle()); },
    async profilesById(ids) { ids = [...new Set(ids.filter(Boolean))]; if (!ids.length) return []; return must(await sb.from('profiles').select(PROFILE_COLS).in('id', ids)); },
    async search(q) {
      q = String(q || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, ''); if (q.length < 2) return [];
      return must(await sb.from('profiles').select(PROFILE_COLS).ilike('username', q + '%').order('username').limit(10));
    },

    /* amizades: { friends:[{...perfil, fid}], incoming:[...], outgoing:[...] } */
    async friendships() {
      const rows = must(await sb.from('friendships').select('id,requester,addressee,status,created_at'));
      const profs = await api.profilesById(rows.map(r => r.requester === me.id ? r.addressee : r.requester));
      const byId = Object.fromEntries(profs.map(p => [p.id, p]));
      const out = { friends: [], incoming: [], outgoing: [] };
      rows.forEach(r => { const other = byId[r.requester === me.id ? r.addressee : r.requester]; if (!other) return; const x = { ...other, fid: r.id };
        if (r.status === 'accepted') out.friends.push(x); else if (r.addressee === me.id) out.incoming.push(x); else out.outgoing.push(x); });
      return out;
    },
    async requestFriend(id) {
      // se a outra pessoa já tinha pedido, aceita direto
      const rows = must(await sb.from('friendships').select('id,requester,addressee,status'));
      const ex = rows.find(r => r.requester === id || r.addressee === id);
      if (ex) { if (ex.status === 'pending' && ex.addressee === me.id) return api.acceptFriend(ex.id); return ex; }
      return must(await sb.from('friendships').insert({ requester: me.id, addressee: id }).select().single());
    },
    async acceptFriend(fid) { return must(await sb.from('friendships').update({ status: 'accepted' }).eq('id', fid).select().single()); },
    async removeFriend(fid) { must(await sb.from('friendships').delete().eq('id', fid)); },

    /* partidas */
    async invite(friendId, color, clockMin) {
      const c = color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : color;
      const ms = clockMin ? clockMin * 60000 : null;
      return must(await sb.from('games').insert({ created_by: me.id, invited: friendId, white: c === 'w' ? me.id : null, black: c === 'b' ? me.id : null, clock_ms: ms, white_ms: ms, black_ms: ms }).select().single());
    },
    async acceptInvite(gid) { return must(await sb.rpc('accept_game', { g: gid })); },
    async declineInvite(gid) { must(await sb.rpc('decline_game', { g: gid })); },
    async game(gid) { return must(await sb.from('games').select('*').eq('id', gid).maybeSingle()); },
    async pending() { return must(await sb.from('games').select('*').eq('status', 'waiting').order('created_at', { ascending: false }).limit(20)); },
    async live() { return must(await sb.from('games').select('*').eq('status', 'active').order('updated_at', { ascending: false }).limit(30)); },
    async recent(uid) { return must(await sb.from('games').select('*').eq('status', 'finished').or(`white.eq.${uid},black.eq.${uid}`).order('updated_at', { ascending: false }).limit(10)); },
    async move(gid, uci, fen, ply, wms, bms) { return must(await sb.rpc('play_move', { g: gid, uci, new_fen: fen, ply, w_ms: wms, b_ms: bms })); },
    async finish(gid, res, why) { return must(await sb.rpc('finish_game', { g: gid, res, why })); },

    /* área online: quem está online e procurar partida */
    async onlinePlayers() { return must(await sb.rpc('online_players')) || []; },
    async findMatch(clockMin) { const r = must(await sb.rpc('find_match', { clock_min: clockMin || 0 })); return r && r.id ? r : null; },
    async leaveQueue() { try { must(await sb.rpc('leave_queue')); } catch (_) {} },
    heartbeat,

    /* tempo real */
    watchGame(gid, onRow, onMsg) {
      const ch = sb.channel('game-' + gid, { config: { broadcast: { self: false } } })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'games', filter: 'id=eq.' + gid }, p => onRow(p.new))
        .on('broadcast', { event: 'msg' }, p => onMsg && onMsg(p.payload))
        .subscribe();
      return { send: payload => ch.send({ type: 'broadcast', event: 'msg', payload }), close: () => sb.removeChannel(ch) };
    },
    // avisa de convites, convites aceitos e pedidos de amizade
    watchMine(cb) {
      const ch = sb.channel('mine-' + me.id)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: 'invited=eq.' + me.id }, p => cb('game', p.new, p.eventType))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: 'created_by=eq.' + me.id }, p => cb('game', p.new, p.eventType))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships', filter: 'addressee=eq.' + me.id }, p => cb('friend', p.new, p.eventType))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships', filter: 'requester=eq.' + me.id }, p => cb('friend', p.new, p.eventType))
        .subscribe();
      return () => sb.removeChannel(ch);
    }
  };

  /* ---------- sincronização periódica ---------- */
  let syncTimer = 0;
  function startSync() {
    stopSync();
    let n = 0;
    heartbeat();
    syncTimer = setInterval(() => {
      // a cada 40 s avisa que está online (aparece na área Online)
      if (++n % 2 === 0 && document.visibilityState === 'visible') heartbeat();
      pushProgress(false);
    }, 20000);
  }
  function heartbeat() {
    if (!api.on || !me) return Promise.resolve();
    return sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', me.id).select(PROFILE_COLS).maybeSingle()
      .then(({ data }) => { if (data) { me = data; emit(); } }, () => {});
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') heartbeat(); });
  function stopSync() { clearInterval(syncTimer); syncTimer = 0; }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pushProgress(false); });
  addEventListener('pagehide', () => pushProgress(false));

  api.ready = (async () => {
    try {
      if (!(await reachable())) return api;
      sb = window.__dcFakeSupabase ? window.__dcFakeSupabase() : window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'dc-auth' } });
      api.on = true;
      // o botão do Google só aparece quando o provedor está ligado no Supabase
      if (window.__dcFakeSupabase) api.google = !!window.__dcFakeGoogle;
      else { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000); try { const j = await (await fetch(SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: SUPABASE_ANON_KEY }, signal: ctl.signal })).json(); api.google = !!(j && j.external && j.external.google); } catch (_) {} clearTimeout(t); }
      const s = await sb.auth.getSession();
      session = s && s.data && s.data.session;
      if (session) {
        try { await loadMe(); } catch (_) { /* sem rede agora: usa o perfil guardado */ }
        if (me) {
          if (ls.get(OWNER) !== me.id) { try { if (await pullProgress(true)) { api.reload(); return new Promise(() => {}); } } catch (_) {} }
          startSync(); pushProgress(false);
        }
      }
    } catch (_) { api.on = false; }
    emit();
    return api;
  })();
  window.DCCloud = api;
})();
