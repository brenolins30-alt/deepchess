/* ==========================================================================
   DeepChess — Amigos, perfis, ranking e partidas online
   Tela "Amigos" (features.js chama DCOnline.mount). Usa window.DCCloud.
   - Central: meu cartão, convites, partidas ao vivo, ranking entre amigos e busca.
   - Perfil de cada jogador: estatísticas, amizade, desafiar, assistir.
   - Partida online em tempo real (com espectadores), relógio opcional,
     desistir, empate combinado, revanche e revisão no fim.
   ========================================================================== */
(function () {
  'use strict';
  const C = () => window.DCCloud;
  const cast = () => window.DeepchessCast;
  const FX = () => window.XadrezFeature;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const sound = k => { try { snd(k); } catch (_) {} };
  const click = k => { try { window.dcClickSound && window.dcClickSound(k); } catch (_) {} };
  const toast = m => { try { FX().toast(m); } catch (_) {} };
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const PRI = ['vitoria', 'derrota', 'empate', 'executou_tatica', 'perdeu_peca_importante', 'deu_xeque', 'recebeu_xeque', 'capturou_peca', 'perdeu_peca', 'inicio_partida'];
  const CLOCKS = [[0, 'Sem relógio'], [10, '10 min'], [5, '5 min'], [3, '3 min']];
  const FL = 'abcdefgh';
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  let root = null;
  let view = { name: 'hub' };
  const data = { fs: { friends: [], incoming: [], outgoing: [] }, games: [], people: {}, online: [], q: '', results: null, rankBy: 'online_rating', loaded: false, busy: false };
  // procurar partida (fila do servidor)
  const search = { on: false, clock: 10, since: 0, timer: 0, tick: 0, busy: false };
  let game = null;          // partida aberta (jogando ou assistindo)
  let dialog = null;        // { kind:'challenge', friend } | { kind:'confirm', ... }
  let unwatchMine = null;

  const meId = () => C() && C().me && C().me.id;
  const onScreen = () => !!(root && root.isConnected && FX() && FX().screen === 'friends');
  const face = (p, expr, cls = '') => p && p.char && cast() && cast().CAST[p.char]
    ? `<span class="face-sheet ol-face ${cls}" style="${cast().faceStyle(p.char, expr || 'risada')}" aria-hidden="true"></span>`
    : `<span class="ol-face ol-face-none ${cls}" aria-hidden="true">${esc((p && p.nick || '?').slice(0, 1).toUpperCase())}</span>`;
  const charName = p => p && p.char && cast() && cast().CAST[p.char] ? cast().CAST[p.char].nome : '';
  const isOnline = p => p && p.last_seen && Date.now() - new Date(p.last_seen).getTime() < 3 * 60000;
  const remember = list => (list || []).forEach(p => { if (p && p.id) data.people[p.id] = p; });
  const who = id => data.people[id] || (id === meId() ? C().me : null);

  /* ------------------------------------------------------------------ dados */
  async function refresh() {
    const c = C(); if (!c || !c.on || !c.me) return;
    try {
      const [fs, waiting, live, online] = await Promise.all([c.friendships(), c.pending(), c.live(), c.onlinePlayers().catch(() => data.online)]);
      data.online = (online || []).filter(p => p && p.id); remember(data.online);
      data.fs = fs; remember([c.me, ...fs.friends, ...fs.incoming, ...fs.outgoing]);
      data.games = [...waiting, ...live];
      const missing = data.games.flatMap(g => [g.white, g.black, g.created_by, g.invited]).filter(id => id && !data.people[id]);
      if (missing.length) remember(await c.profilesById(missing));
      data.loaded = true;
    } catch (e) { console.warn('DeepChess online:', e); data.err = c.errText(e); }
    badge(); header(); paintArena();
    if (onScreen() && view.name !== 'game') paint();
  }
  const myInvites = () => data.games.filter(g => g.status === 'waiting' && g.invited === meId());
  const mySent = () => data.games.filter(g => g.status === 'waiting' && g.created_by === meId());
  const liveGames = () => data.games.filter(g => g.status === 'active');
  const friendOf = id => data.fs.friends.find(f => f.id === id);

  function badge() {
    const n = data.fs.incoming.length + myInvites().length;
    document.querySelectorAll('#appnav [data-nav="friends"]').forEach(b => {
      let s = b.querySelector('.ol-badge');
      if (!n) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('span'); s.className = 'ol-badge'; b.appendChild(s); }
      s.textContent = n > 9 ? '9+' : n;
    });
  }

  /* ------------------------------------------------------------------ telas */
  function paint() {
    if (!root) return;
    const c = C();
    let html;
    if (!c || !c.on) html = offlineHtml();
    else if (!c.me) html = `<div class="ol-head"><h1>Online</h1><p>Entre na sua conta para jogar online.</p></div>`;
    else if (view.name === 'game' && game) return paintGame(true);
    else if (view.name === 'profile') html = profileHtml();
    else html = hubHtml();
    // repintar sem atrapalhar quem está digitando
    const ae = document.activeElement, keep = ae && root.contains(ae) && ae.id ? { id: ae.id, v: ae.value, a: ae.selectionStart, b: ae.selectionEnd } : null;
    root.innerHTML = html + dialogHtml();
    if (keep) { const el = document.getElementById(keep.id); if (el) { if (keep.v != null) el.value = keep.v; el.focus({ preventScroll: true }); try { el.setSelectionRange(keep.a, keep.b); } catch (_) {} } }
    const inp = root.querySelector('#ol-q'); if (inp && view.focusSearch) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); view.focusSearch = false; }
  }
  const offlineHtml = () => `<div class="ol-head"><h1>Online</h1></div><section class="feature-section ol-off"><img src="assets/cagnus/explicando.webp" alt="" width="160" height="160"><div><h2>Modo local</h2><p>Jogadores online, amigos, ranking e partidas online precisam do servidor de contas, e ele não respondeu aqui.</p><p>Na página de teste dentro do Claude isso é esperado: ela não pode acessar servidores externos. No site oficial (playdeepchess.com) tudo funciona. Se você está nele, confira a internet e tente de novo.</p><button class="pri" data-ol="retry">Tentar de novo</button></div></section>`;

  function statChips(p) {
    const games = (p.online_wins || 0) + (p.online_losses || 0) + (p.online_draws || 0);
    return `<div class="ol-stats">
      <div><small>Online</small><b>${esc(p.online_rating)}</b><em>${games ? `${p.online_wins}V ${p.online_draws}E ${p.online_losses}D` : 'sem partidas'}</em></div>
      <div><small>Desafiantes</small><b>${esc(p.rating)}</b><em>★ ${esc(p.stars || 0)}/21</em></div>
      <div><small>Desafios</small><b>${esc(p.puzzle_rating)}</b><em>problemas</em></div></div>`;
  }
  function personRow(p, actions, extra = '') {
    return `<div class="ol-row${p.id === meId() ? ' me' : ''}">${extra}<button class="ol-who" data-ol="profile" data-u="${esc(p.username)}">${face(p, 'piscadinha')}<span><b>${esc(p.nick)}${isOnline(p) && p.id !== meId() ? ' <i class="ol-dot" title="Online agora"></i>' : ''}</b><small>@${esc(p.username)}${charName(p) ? ' · ' + esc(charName(p)) : ''}</small></span></button><span class="ol-act">${actions}</span></div>`;
  }
  function hubHtml() {
    const c = C(), me = c.me, fs = data.fs;
    const inv = myInvites(), sent = mySent(), live = liveGames();
    const mine = live.find(g => g.white === meId() || g.black === meId());
    const rankKey = data.rankBy, rank = [me, ...fs.friends].sort((a, b) => (b[rankKey] || 0) - (a[rankKey] || 0));
    const rankTabs = [['online_rating', 'Online'], ['rating', 'Desafiantes'], ['puzzle_rating', 'Desafios']];
    const playingIds = new Set(live.flatMap(g => [g.white, g.black]));
    const gameLine = g => { const w = who(g.white), b = who(g.black); return `<b>${esc(w ? w.nick : '?')}</b> <span class="ol-vs">vs</span> <b>${esc(b ? b.nick : '?')}</b> <small>· lance ${Math.ceil((g.moves || []).length / 2) || 1}${g.clock_ms ? ' · ' + (g.clock_ms / 60000) + ' min' : ''}</small>`; };
    const notices = [
      ...inv.map(g => { const p = who(g.created_by); return `<div class="ol-row ol-invite">${face(p, 'travessura')}<span class="ol-txt"><b>${esc(p ? p.nick : 'Alguém')}</b> te desafiou para uma partida <small>${g.clock_ms ? g.clock_ms / 60000 + ' min' : 'sem relógio'} · você joga de ${g.white ? 'pretas' : 'brancas'}</small></span><span class="ol-act"><button class="pri" data-ol="accept-game" data-g="${g.id}">Aceitar</button><button data-ol="decline-game" data-g="${g.id}">Recusar</button></span></div>`; }),
      ...fs.incoming.map(p => personRow(p, `<button class="pri" data-ol="accept-friend" data-f="${p.fid}">Aceitar</button><button data-ol="remove-friend" data-f="${p.fid}">Recusar</button>`, '<span class="ol-tag">Pedido de amizade</span>')),
      ...sent.map(g => { const p = who(g.invited); return `<div class="ol-row">${face(p, 'nervosismo')}<span class="ol-txt">Aguardando <b>${esc(p ? p.nick : '?')}</b> aceitar o desafio…</span><span class="ol-act"><button data-ol="decline-game" data-g="${g.id}">Cancelar</button></span></div>`; })
    ].join('');
    return `<div class="ol-head"><p class="eyebrow">Arena DeepChess</p><h1>Online</h1><p>Procure uma partida, desafie quem estiver online, jogue com os amigos e assista às partidas ao vivo.</p></div>
      ${mine ? `<button class="ol-resume" data-ol="open-game" data-g="${mine.id}">♟ Você tem uma partida em andamento: ${gameLine(mine)} <span>Voltar à partida ▶</span></button>` : ''}
      <div class="ol-top">${matchHtml()}${onlineHtml(playingIds)}</div>
      <div class="ol-grid">
        <section class="feature-section ol-me"><div class="ol-me-top"><img src="${cast() ? cast().avatarUrl(me.char) : ''}" alt="" width="96" height="96"><div><h2>${esc(me.nick)}</h2><small>@${esc(me.username)} · ${esc(charName(me))}</small><button class="feature-link" data-ol="profile" data-u="${esc(me.username)}">Ver meu perfil</button></div></div>${statChips(me)}</section>
        ${notices ? `<section class="feature-section ol-notices"><div class="section-heading"><h2>Convites</h2></div>${notices}</section>` : ''}
        <section class="feature-section ol-rank"><div class="section-heading"><h2>Ranking entre amigos</h2><div class="ol-tabs" role="tablist">${rankTabs.map(([k, l]) => `<button role="tab" aria-selected="${k === rankKey}" class="${k === rankKey ? 'on' : ''}" data-ol="rank" data-k="${k}">${l}</button>`).join('')}</div></div>
          ${fs.friends.length ? rank.map((p, i) => personRow(p, p.id === meId() ? '<span class="ol-you">você</span>' : (playingIds.has(p.id) ? `<button data-ol="watch" data-u="${p.id}">Assistir</button>` : `<button class="pri" data-ol="challenge" data-u="${p.id}">Desafiar</button>`), `<span class="ol-pos">${i + 1}º</span><span class="ol-val">${esc(p[rankKey])}</span>`)).join('') : `<div class="subtle-box">Você ainda não tem amigos aqui. Procure pelo usuário de alguém logo abaixo e mande um pedido de amizade.</div>`}
        </section>
        ${live.filter(g => g !== mine).length ? `<section class="feature-section"><div class="section-heading"><h2>Ao vivo agora</h2></div>${live.filter(g => g !== mine).map(g => `<div class="ol-row"><span class="ol-live">AO VIVO</span><span class="ol-txt">${gameLine(g)}</span><span class="ol-act"><button class="pri" data-ol="open-game" data-g="${g.id}">Assistir</button></span></div>`).join('')}</section>` : ''}
        <section class="feature-section ol-find"><div class="section-heading"><h2>Adicionar amigo</h2></div>
          <form class="ol-search" data-ol-form="search"><input id="ol-q" name="q" value="${esc(data.q)}" placeholder="Usuário do amigo (ex.: breno)" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="pri" type="submit">Buscar</button></form>
          ${data.results ? (data.results.length ? data.results.map(p => personRow(p, relationButtons(p))).join('') : '<div class="subtle-box">Ninguém encontrado com esse usuário.</div>') : ''}
          ${fs.outgoing.length ? `<div class="lbl">Pedidos enviados</div>${fs.outgoing.map(p => personRow(p, `<span class="ol-tag">aguardando</span><button data-ol="remove-friend" data-f="${p.fid}">Cancelar</button>`)).join('')}` : ''}
        </section>
      </div>`;
  }
  function matchHtml() {
    const others = data.online.filter(p => p.id !== meId());
    const searching = others.filter(p => p.searching).length;
    if (search.on) {
      const secs = Math.floor((Date.now() - search.since) / 1000), lonely = secs >= 15;
      return `<section class="feature-section ol-match on" aria-live="polite"><div class="ol-radar" aria-hidden="true"><i></i><i></i>${face(C().me, 'nervosismo')}</div>
        <h2>Procurando adversário…</h2><p class="mu"><span class="ol-timer">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</span> · ${search.clock ? search.clock + ' min' : 'sem relógio'}${searching ? ` · ${searching} ${searching > 1 ? 'pessoas procurando' : 'pessoa procurando'}` : ''}</p>
        ${lonely ? `<div class="subtle-box ol-lonely">${others.length ? 'Ninguém procurando partida com esse tempo agora. Enquanto isso, desafie alguém que está online aqui do lado!' : 'Só você está online agora. Chame os amigos pelo link do site!'}</div>` : ''}
        <button data-ol="match-cancel">Cancelar busca</button></section>`;
    }
    return `<section class="feature-section ol-match"><h2>⚔ Procurar partida</h2><p class="mu">O DeepChess encontra alguém que também está procurando, com rating parecido.${searching ? ` <b>${searching} ${searching > 1 ? 'pessoas procurando' : 'pessoa procurando'} agora.</b>` : ''}</p>
      <div class="lbl">Tempo de cada jogador</div><div class="ol-choice">${CLOCKS.map(([m, l]) => `<button class="${search.clock === m ? 'on' : ''}" aria-pressed="${search.clock === m}" data-ol="match-clock" data-k="${m}">${l}</button>`).join('')}</div>
      <button class="pri big ol-go" data-ol="match-go">Procurar partida</button></section>`;
  }
  function onlineHtml(playingIds) {
    const others = data.online.filter(p => p.id !== meId());
    const rows = others.map(p => {
      const busy = p.playing || playingIds.has(p.id), friendGame = relation(p) === 'friend' && liveGames().find(g => g.white === p.id || g.black === p.id);
      const tag = busy ? '<span class="ol-state play">em partida</span>' : p.searching ? '<span class="ol-state seek">procurando</span>' : '<span class="ol-state free">livre</span>';
      const act = friendGame ? `<button data-ol="open-game" data-g="${friendGame.id}">Assistir</button>` : busy ? '' : `<button class="pri" data-ol="challenge" data-u="${p.id}">Desafiar</button>`;
      return personRow(p, act, '').replace('<span class="ol-act">', `<span class="ol-val">${esc(p.online_rating)}</span>${tag}<span class="ol-act">`);
    }).join('');
    return `<section class="feature-section ol-online"><div class="section-heading"><h2>Jogadores online <span class="ol-count">${others.length}</span></h2><button class="feature-link" data-ol="reload">Atualizar</button></div>
      ${rows || '<div class="subtle-box">Ninguém online agora além de você. Mande o link do DeepChess para os amigos!</div>'}</section>`;
  }
  async function startSearch() {
    const c = C(); if (search.on || !c || !c.me) return;
    if (game && game.color && game.row.status === 'active') { toast('Termine a partida atual antes de procurar outra.'); return; }
    search.on = true; search.since = Date.now(); click('special');
    const poll = async () => {
      if (!search.on || search.busy) return; search.busy = true;
      try { const g = await c.findMatch(search.clock); if (g && search.on) { stopSearch(true); toast('Partida encontrada!'); click('special'); await openGame(g.id); } }
      catch (e) { stopSearch(); toast(c.errText(e)); }
      finally { search.busy = false; }
    };
    poll(); search.timer = setInterval(poll, 3000);
    search.tick = setInterval(() => { if (!search.on) return; const t = root && root.querySelector('.ol-timer'); if (t) { const s2 = Math.floor((Date.now() - search.since) / 1000); t.textContent = Math.floor(s2 / 60) + ':' + String(s2 % 60).padStart(2, '0'); if (s2 === 15 && onScreen() && view.name === 'hub') paint(); } }, 1000);
    if (onScreen() && view.name === 'hub') paint();
  }
  function stopSearch(found) {
    if (!search.on) return;
    search.on = false; clearInterval(search.timer); clearInterval(search.tick);
    if (!found) { const c = C(); if (c) c.leaveQueue(); }
    if (onScreen() && view.name === 'hub') paint();
  }
  addEventListener('pagehide', () => { if (search.on) stopSearch(); });

  /* ------------------------------------------------------------------ chamada no início */
  function arenaHtml() {
    const c = C(); if (!c || !c.on || !c.me) return '';
    const others = data.online.filter(p => p.id !== meId()), me = who(meId()) || c.me;
    const faces = others.slice(0, 5).map(p => `<span class="arena-face" title="${esc(p.nick)}">${face(p, 'piscadinha')}</span>`).join('');
    const n = others.length;
    return `<section class="home-arena" id="home-arena"><div class="arena-copy"><p class="eyebrow">⚔ Arena online</p><h2>Jogue contra pessoas de verdade</h2>
      <p class="arena-live"><span class="ol-live">AO VIVO</span> <span class="arena-count">${n ? `<b>${n}</b> ${n > 1 ? 'jogadores online agora' : 'jogador online agora'}` : 'Seja o primeiro a entrar na arena agora'}</span> · <span>seu rating online <b>${esc(me.online_rating)}</b></span></p>
      <div class="row arena-actions"><button class="pri big" data-ol-home="search">⚔ Procurar partida</button><button data-ol-home="hub">Ver quem está online</button></div></div>
      <div class="arena-side" aria-hidden="true">${faces ? `<div class="arena-faces">${faces}</div>` : ''}<img class="arena-cagnus" src="assets/cagnus/apontando.webp" alt="" width="150" height="150"></div></section>`;
  }
  function paintArena() {
    const html = arenaHtml(); if (!html) return;
    const el = document.getElementById('home-arena');
    // o início pode ter sido desenhado antes da conta carregar: coloca a chamada no topo
    if (!el) { if (FX() && FX().screen === 'home') { const fv = document.getElementById('feature-view'), hero = fv && fv.querySelector('.home-hero'); if (hero) hero.insertAdjacentHTML('afterend', html); else if (fv && fv.firstElementChild) fv.insertAdjacentHTML('afterbegin', html); } return; }
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const fresh = tmp.firstElementChild; if (fresh && fresh.innerHTML !== el.innerHTML) el.innerHTML = fresh.innerHTML;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ol-home]'); if (!b) return;
    e.preventDefault();
    if (b.dataset.olHome === 'search') window.DCOnline.search(); else { view = { name: 'hub' }; FX().go('friends'); }
  });

  function relation(p) {
    if (!p) return 'none';
    if (p.id === meId()) return 'me';
    const fs = data.fs;
    if (fs.friends.some(f => f.id === p.id)) return 'friend';
    if (fs.incoming.some(f => f.id === p.id)) return 'incoming';
    if (fs.outgoing.some(f => f.id === p.id)) return 'outgoing';
    return 'none';
  }
  const fidOf = p => { const all = [...data.fs.friends, ...data.fs.incoming, ...data.fs.outgoing]; const f = all.find(x => x.id === p.id); return f && f.fid; };
  function relationButtons(p, big) {
    const r = relation(p), playing = liveGames().find(g => g.white === p.id || g.black === p.id);
    if (r === 'me') return '<span class="ol-you">você</span>';
    if (r === 'friend') return (playing ? `<button ${big ? 'class="pri"' : ''} data-ol="open-game" data-g="${playing.id}">Assistir partida</button>` : `<button class="pri" data-ol="challenge" data-u="${p.id}">Desafiar</button>`) + (big ? `<button data-ol="unfriend" data-f="${fidOf(p)}">Desfazer amizade</button>` : '');
    if (r === 'incoming') return `<button class="pri" data-ol="accept-friend" data-f="${fidOf(p)}">Aceitar pedido</button>`;
    if (r === 'outgoing') return `<span class="ol-tag">pedido enviado</span>`;
    return `<button class="pri" data-ol="add-friend" data-u="${p.id}">Adicionar amigo</button>`;
  }
  function profileHtml() {
    const p = view.p;
    if (view.loading) return `<div class="ol-head"><button class="feature-link" data-ol="hub">◀ Online</button><h1>Perfil</h1></div><div class="subtle-box">Carregando…</div>`;
    if (!p) return `<div class="ol-head"><button class="feature-link" data-ol="hub">◀ Online</button><h1>Perfil</h1></div><div class="subtle-box">Jogador não encontrado.</div>`;
    const since = p.created_at ? new Date(p.created_at).toLocaleDateString(({ en: 'en-US', es: 'es' })[window.DCI18N && DCI18N.lang] || 'pt-BR', { month: 'long', year: 'numeric' }) : '';
    const r = relation(p);
    const games = view.games || [];
    const gameRow = g => {
      const mine = g.white === p.id ? 'w' : 'b', opp = who(mine === 'w' ? g.black : g.white);
      const res = g.result === '1/2-1/2' ? 'draw' : (g.result === '1-0') === (mine === 'w') ? 'win' : 'loss';
      const [lab, cls] = { win: ['Vitória', 'win'], loss: ['Derrota', 'loss'], draw: ['Empate', 'draw'] }[res];
      return `<div class="history-row"><div class="history-main"><div class="history-title">vs ${esc(opp ? opp.nick : '?')} · ${mine === 'w' ? 'de brancas' : 'de pretas'}</div><div class="history-meta">${esc(new Date(g.updated_at).toLocaleDateString(({ en: 'en-US', es: 'es' })[window.DCI18N && DCI18N.lang] || 'pt-BR', { day: '2-digit', month: 'short' }))} · ${Math.ceil((g.moves || []).length / 2)} lances · ${esc(g.reason || '')}</div></div><div class="history-side"><span class="history-result ${cls}">${lab}</span><button class="feature-link" data-ol="review" data-g="${g.id}">Revisar</button></div></div>`;
    };
    return `<div class="ol-head"><button class="feature-link" data-ol="hub">◀ Online</button></div>
      <section class="feature-section ol-profile">
        <div class="ol-prof-top"><img class="ol-prof-av" src="${cast() && p.char ? cast().avatarUrl(p.char) : ''}" alt="" width="180" height="180">
          <div class="ol-prof-id"><p class="eyebrow">${r === 'me' ? 'Seu perfil' : r === 'friend' ? 'Amigo' : 'Jogador'}${isOnline(p) && r !== 'me' ? ' · <span class="ol-on">online agora</span>' : ''}</p>${r === 'me' && view.editNick ? `<form class="ol-nick-form" data-ol-form="nick"><input id="ol-nick" name="nick" maxlength="16" value="${esc(view.nickDraft != null ? view.nickDraft : p.nick)}" aria-label="Novo nome" autocomplete="nickname"><button class="pri" type="submit" ${view.nickBusy ? 'disabled' : ''}>${view.nickBusy ? 'Salvando…' : 'Salvar'}</button><button type="button" data-ol="nick-cancel">Cancelar</button><p class="gate-err" role="alert">${esc(view.nickErr || '')}</p></form>` : `<h1>${esc(p.nick)}${r === 'me' ? ' <button class="ol-edit" data-ol="edit-nick" title="Mudar nome" aria-label="Mudar nome">✏️</button>' : ''}</h1>`}<p class="mu">@${esc(p.username)}${charName(p) ? ' · joga como <b>' + esc(charName(p)) + '</b>' : ''}${since ? ' · no DeepChess desde ' + esc(since) : ''}</p>
          <div class="ol-faces">${p.char ? ['risada', 'oculos-escuros', 'travessura', 'carinho'].map(x => face(p, x)).join('') : ''}</div>
          <div class="row ol-prof-act">${relationButtons(p, true)}</div></div></div>
        ${statChips(p)}
      </section>
      <section class="feature-section"><div class="section-heading"><h2>Partidas online recentes</h2></div>${r === 'friend' || r === 'me' ? (games.length ? games.map(gameRow).join('') : '<div class="subtle-box">Nenhuma partida online terminada ainda.</div>') : '<div class="subtle-box">As partidas aparecem quando vocês forem amigos.</div>'}</section>`;
  }
  function dialogHtml() {
    if (!dialog) return '';
    if (dialog.kind === 'challenge') {
      const p = dialog.friend, d = dialog;
      return `<div class="ol-modal" data-ol="close-bg"><div class="ol-dlg card" role="dialog" aria-modal="true" aria-label="Desafiar ${esc(p.nick)}">${face(p, 'travessura', 'big')}<h2>Desafiar ${esc(p.nick)}</h2>
        <div class="lbl">Você joga de</div><div class="ol-choice">${[['w', 'Brancas'], ['b', 'Pretas'], ['r', 'Sorteio']].map(([k, l]) => `<button class="${d.color === k ? 'on' : ''}" aria-pressed="${d.color === k}" data-ol="dlg-color" data-k="${k}">${k === 'r' ? '🎲' : `<i class="pc ${k}k"></i>`}${l}</button>`).join('')}</div>
        <div class="lbl">Tempo de cada jogador</div><div class="ol-choice">${CLOCKS.map(([m, l]) => `<button class="${d.clock === m ? 'on' : ''}" aria-pressed="${d.clock === m}" data-ol="dlg-clock" data-k="${m}">${l}</button>`).join('')}</div>
        <p class="gate-err" role="alert">${esc(d.err || '')}</p>
        <div class="row"><button data-ol="close">Cancelar</button><button class="pri" data-ol="send-challenge" ${d.sending ? 'disabled' : ''}>${d.sending ? 'Enviando…' : 'Enviar desafio'}</button></div></div></div>`;
    }
    return '';
  }

  /* ------------------------------------------------------------------ partida */
  function parseUci(u) { return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }; }
  async function openGame(gid) {
    const c = C();
    const row = await c.game(gid);
    if (!row) { toast('Essa partida não está mais disponível.'); return; }
    if (game && game.id !== gid) closeGame();
    if (!game) {
      const ch = new Chess();
      (row.moves || []).forEach(u => ch.move(parseUci(u)));
      const color = row.white === meId() ? 'w' : row.black === meId() ? 'b' : null;
      game = { id: gid, row, chess: ch, color, flip: color === 'b', sel: null, legal: [], last: [], clock: { w: row.white_ms, b: row.black_ms, at: Date.now() }, offer: null, faces: { w: 'inicio_partida', b: 'inicio_partida' }, say: {}, recorded: false, sending: false };
      const lm = ch.history({ verbose: true }).slice(-1)[0]; if (lm) game.last = [lm.from, lm.to];
      remember(await c.profilesById([row.white, row.black]));
      game.watch = c.watchGame(gid, r => applyRow(r), msg => onMsg(msg));
      game.poll = setInterval(() => { if (game && game.id === gid && game.row.status !== 'finished') c.game(gid).then(r => r && applyRow(r)).catch(() => {}); }, 4000);
      game.tick = setInterval(tick, 250);
      game.chat = [];
    }
    view = { name: 'game' };
    if (FX().screen !== 'friends') FX().go('friends'); else paint();
    FX().refreshMusic();
    if (row.status === 'finished') endGame(row, true);
  }
  function closeGame() {
    if (!game) return;
    try { game.watch.close(); } catch (_) {}
    clearInterval(game.poll); clearInterval(game.tick);
    game = null;
    try { FX().refreshMusic(); } catch (_) {}
  }
  function applyRow(r) {
    if (!game || r.id !== game.id) return;
    const g = game, had = g.chess.history().length, moves = r.moves || [];
    if (moves.length < had) { // o servidor recusou um lance nosso: volta para a posição oficial
      g.chess = new Chess(); moves.forEach(u => g.chess.move(parseUci(u)));
    }
    for (let i = g.chess.history().length; i < moves.length; i++) {
      const mv = g.chess.move(parseUci(moves[i]));
      if (!mv) break;
      afterMove(mv, false);
    }
    const changed = r.updated_at !== g.row.updated_at || r.status !== g.row.status;
    g.row = r;
    if (changed) g.clock = { w: r.white_ms, b: r.black_ms, at: Date.now() };
    if (r.status === 'finished') return endGame(r);
    if (r.status === 'declined') { toast('A partida foi cancelada.'); closeGame(); view = { name: 'hub' }; refresh(); return paint(); }
    paintGame();
  }
  function afterMove(mv, mine) {
    const g = game; g.last = [mv.from, mv.to]; g.sel = null; g.legal = [];
    sound(g.chess.in_check() ? 'chk' : mv.captured ? 'cap' : 'move');
    const mover = mv.color, other = mover === 'w' ? 'b' : 'w', prev = g.chess.history({ verbose: true }).slice(-2)[0];
    const a = [], b = [];
    if (g.chess.in_check()) { a.push('deu_xeque'); b.push('recebeu_xeque'); }
    if (mv.captured) { a.push('capturou_peca'); if (VAL[mv.captured] >= 5 && !(prev && prev !== mv && prev.captured && VAL[prev.captured] >= VAL[mv.captured])) a.push('executou_tatica');
      if (mv.captured === 'q') b.push('perdeu_peca_importante'); else if (VAL[mv.captured] >= 3) b.push('perdeu_peca'); }
    react(mover, a); setTimeout(() => react(other, b), 350);
    if (g.offer === 'out' && !mine) g.offer = null;
  }
  function react(col, evs, force) {
    const g = game; if (!g) return;
    const e = PRI.find(x => evs.includes(x)); if (!e) return;
    // no online os personagens só mudam de expressão; quem fala são os jogadores (chat)
    g.faces[col] = e;
    paintGame();
  }
  /* ---------- chat e figurinhas ---------- */
  const EXPR_PT = { 'risada': 'Risada', 'confusao': 'Confuso', 'choro': 'Choro', 'oculos-escuros': 'Estiloso', 'desanimo': 'Desanimado', 'travessura': 'Travesso', 'piscadinha': 'Piscadinha', 'carinho': 'Carinho', 'irritacao': 'Irritado', 'susto': 'Susto', 'raiva': 'Raiva', 'nervosismo': 'Nervoso' };
  const exprList = () => (cast() && cast().EXPR) || Object.keys(EXPR_PT);
  function bubble(col, m) {
    const g = game; if (!g) return;
    g.say[col] = { ...m, n: (g.say[col] ? g.say[col].n : 0) + 1 };
    clearTimeout(g['sayT' + col]);
    g['sayT' + col] = setTimeout(() => { if (game === g) { delete g.say[col]; paintGame(); } }, m.sticker ? 4500 : Math.min(9000, 3500 + (m.text || '').length * 60));
  }
  function addChat(col, m, mine) {
    const g = game; if (!g || !col || (col !== 'w' && col !== 'b')) return;
    if (m.sticker && !exprList().includes(m.sticker)) return;
    const text = m.text ? String(m.text).replace(/\s+/g, ' ').trim().slice(0, 140) : '';
    if (!text && !m.sticker) return;
    const msg = text ? { text } : { sticker: m.sticker };
    g.chat.push({ col, ...msg, at: Date.now() }); if (g.chat.length > 80) g.chat.shift();
    if (msg.sticker) g.faces[col] = { expr: msg.sticker };
    bubble(col, msg);
    if (!mine) { g.unread = (g.unread || 0) + 1; click(); }
    paintGame(); paintChat();
  }
  let lastSent = 0;
  function sendChat(msg) {
    const g = game; if (!g || !g.color) return false;
    if (Date.now() - lastSent < 600) return false; lastSent = Date.now();
    addChat(g.color, msg, true);
    try { g.watch.send({ t: 'chat', col: g.color, ...msg }); } catch (_) {}
    return true;
  }
  function chatHtml() {
    const g = game;
    const line = m => { const p = who(m.col === 'w' ? g.row.white : g.row.black); return `<div class="ol-msg${m.col === g.color ? ' mine' : ''}"><b>${esc(p ? p.nick : '')}</b>${m.sticker ? face(p, m.sticker, 'stk') : `<span>${esc(m.text)}</span>`}</div>`; };
    return g.chat.length ? g.chat.map(line).join('') : `<small translate="yes">${g.color ? 'Mande uma mensagem ou uma figurinha: ela aparece no balão do seu personagem.' : 'As mensagens dos jogadores aparecem aqui.'}</small>`;
  }
  function paintChat() {
    if (!game || !root) return;
    const log = root.querySelector('.ol-chat-log'); if (!log) return;
    log.innerHTML = chatHtml(); log.scrollTop = log.scrollHeight;
    const pk = root.querySelector('.ol-stickers');
    if (pk) { const me = who(meId()); pk.hidden = !game.picker; if (game.picker && !pk.childElementCount) pk.innerHTML = exprList().map(x => `<button type="button" data-ol="sticker" data-e="${x}" title="${EXPR_PT[x] || x}" aria-label="Figurinha: ${EXPR_PT[x] || x}">${face(me, x, 'stk')}</button>`).join(''); }
  }
  const exprOf = (p, ev) => { if (ev && ev.expr) return ev.expr; const C0 = p && p.char && cast() && cast().CAST[p.char]; return (C0 && C0.reacoes && C0.reacoes[ev]) || 'risada'; };
  function clockLeft(col) {
    const g = game; if (!g || !g.row.clock_ms) return null;
    let v = g.clock[col]; if (v == null) return null;
    if (g.row.status === 'active' && g.chess.turn() === col && g.chess.history().length >= 1) v -= Date.now() - g.clock.at;
    return Math.max(0, v);
  }
  const fmt = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
  let flagging = false;
  function tick() {
    const g = game; if (!g || g.row.status !== 'active') return;
    ['w', 'b'].forEach(col => { const el = root && root.querySelector(`.ol-ck[data-c="${col}"]`); const v = clockLeft(col); if (el && v != null) { el.textContent = fmt(v); el.classList.toggle('low', v < 20000); } });
    const t = g.chess.turn(), v = clockLeft(t);
    if (v === 0 && g.color && !flagging) { flagging = true; C().finish(g.id, t === 'w' ? '0-1' : '1-0', 'tempo').then(applyRow).catch(() => {}).finally(() => { flagging = false; }); }
  }
  async function myMove(from, to) {
    const g = game; if (!g || g.sending || g.row.status !== 'active' || g.chess.turn() !== g.color) return;
    const before = clockLeft(g.color);
    const mv = g.chess.move({ from, to, promotion: 'q' });
    if (!mv) return;
    const ply = g.chess.history().length - 1;
    const uci = mv.from + mv.to + (mv.promotion || '');
    // o relógio só começa a contar depois do primeiro lance das brancas
    const wms = g.row.clock_ms ? (g.color === 'w' ? (ply === 0 ? g.clock.w : before) : g.clock.w) : null;
    const bms = g.row.clock_ms ? (g.color === 'b' ? before : g.clock.b) : null;
    afterMove(mv, true);
    g.sending = true; paintGame();
    try {
      const r = await C().move(g.id, uci, g.chess.fen(), ply, wms, bms);
      g.sending = false; if (r) applyRow(r);
      if (g.chess.game_over() && game === g) {
        const mt = g.chess.in_checkmate(), res = mt ? (g.chess.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2';
        const why = mt ? 'xeque-mate' : g.chess.in_stalemate() ? 'afogamento' : g.chess.insufficient_material() ? 'material insuficiente' : g.chess.in_threefold_repetition() ? 'repetição' : 'regra dos 50 lances';
        try { applyRow(await C().finish(g.id, res, why)); } catch (_) { C().game(g.id).then(r2 => r2 && applyRow(r2)); }
      }
    } catch (e) {
      g.sending = false; toast('Não deu para enviar o lance: ' + C().errText(e));
      C().game(g.id).then(r => r && applyRow(r)).catch(() => {});
    }
    paintGame();
  }
  function onMsg(m) {
    const g = game; if (!g || !m) return;
    if (m.t === 'draw' && g.color) { g.offer = 'in'; click(); paintGame(); }
    else if (m.t === 'chat') { const col = m.col; if (col !== g.color) addChat(col, { text: m.text, sticker: m.sticker }); }
    else if (m.t === 'draw-no') { g.offer = null; toast('O empate foi recusado.'); paintGame(); }
    else if (m.t === 'rematch' && m.gid) { g.rematch = m.gid; paintGame(); }
  }
  function endGame(r, silent) {
    const g = game; if (!g) return;
    g.row = r;
    if (!g.ended) {
      g.ended = true;
      if (!silent) { sound('end'); }
      if (g.color) {
        const s = r.result === '1/2-1/2' ? .5 : (r.result === '1-0') === (g.color === 'w') ? 1 : 0;
        const other = g.color === 'w' ? 'b' : 'w';
        if (!silent) { react(g.color, [s === 1 ? 'vitoria' : s === 0 ? 'derrota' : 'empate'], true); setTimeout(() => react(other, [s === 0 ? 'vitoria' : s === 1 ? 'derrota' : 'empate'], true), 500); }
        const before = C().me ? C().me.online_rating : null;
        // busca o rating novo dos dois
        C().profilesById([r.white, r.black]).then(ps => { remember(ps); header(); const m = ps.find(p => p.id === meId()); if (m && before != null) { g.delta = m.online_rating - before; } paintGame(); recordGame(s, before, m ? m.online_rating : before); }).catch(() => recordGame(s, before, before));
      }
      FX().refreshMusic();
    }
    paintGame();
  }
  function pgnOf(r) {
    const ch = new Chess(); (r.moves || []).forEach(u => ch.move(parseUci(u)));
    const w = who(r.white), b = who(r.black), d = new Date(r.created_at || Date.now()), pad = n => String(n).padStart(2, '0');
    ch.header('Event', 'Partida online entre amigos', 'Site', 'DeepChess', 'Date', `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, 'White', w ? w.nick : 'Brancas', 'Black', b ? b.nick : 'Pretas', 'Result', r.result || '*');
    return ch.pgn();
  }
  function recordGame(s, before, after) {
    const g = game; if (!g || g.recorded || !g.color) return;
    g.recorded = true;
    const opp = who(g.color === 'w' ? g.row.black : g.row.white);
    try {
      FX().addHistory({ id: 'ol-' + g.id, date: new Date().toISOString(), opponent: (opp ? opp.nick : 'Amigo') + ' (online)', level: 'online', color: g.color, result: s === 1 ? 'win' : s === 0 ? 'loss' : 'draw', reason: g.row.reason || '', ratingBefore: before, ratingAfter: after, ratingDelta: (after || 0) - (before || 0), moves: Math.ceil(g.chess.history().length / 2), time: g.row.clock_ms ? g.row.clock_ms / 60000 + ' min' : '', pgn: pgnOf(g.row) });
    } catch (_) {}
    try { C().me && Object.assign(C().me, who(meId()) || {}); } catch (_) {}
  }
  function reviewRow(r) {
    const id = 'ol-' + r.id;
    const st = FX().state;
    if (!st.history.some(h => h.id === id)) {
      // espectador ou partida antiga: revisa sem guardar no histórico
      FX().go('review');
      const input = document.getElementById('rpgn'); if (input) input.value = pgnOf(r);
      const b = document.querySelector('[data-a="rvl"]'); if (b) b.click();
      return;
    }
    FX().reviewGame(id);
  }

  function boardHtml() {
    const g = game, ch = g.chess, bd = ch.board(), fl = g.flip;
    let ks = null;
    if (ch.in_check()) { for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = bd[r][f]; if (p && p.type === 'k' && p.color === ch.turn()) ks = FL[f] + (8 - r); } }
    let h = '';
    for (let i = 0; i < 64; i++) {
      const r = fl ? 7 - (i >> 3) : i >> 3, f = fl ? 7 - (i & 7) : i & 7, s = FL[f] + (8 - r), p = bd[r][f];
      let c = 'sq ' + ((r + f) % 2 ? 'dk' : 'lt');
      if (g.last.includes(s)) c += ' last'; if (s === ks) c += ' chk'; if (s === g.sel) c += ' sel';
      if (g.legal.some(m => m.to === s)) c += p ? ' cap' : ' tgt';
      h += `<div class="${c}" data-s="${s}" role="gridcell" aria-label="${p ? (p.color === 'w' ? 'peça branca' : 'peça preta') : 'casa vazia'}, casa ${s}"${i > 55 ? ` data-f="${FL[f]}"` : ''}${i % 8 === 0 ? ` data-r="${8 - r}"` : ''}>${p ? `<i class="pc ${p.color}${p.type}"></i>` : ''}</div>`;
    }
    return h;
  }
  function barHtml(col) {
    const g = game, p = who(col === 'w' ? g.row.white : g.row.black), t = g.chess.turn() === col && g.row.status === 'active';
    const v = clockLeft(col), say = g.say[col];
    const caps = capturedBy(col);
    return `<div class="ol-bar${t ? ' turn' : ''}">${face(p, exprOf(p, g.faces[col]), 'bar')}<div class="ol-bar-id"><b>${esc(p ? p.nick : '…')}</b> <small>${p ? esc(p.online_rating) : ''}</small><div class="ol-caps">${caps}</div></div>
      ${say ? (say.sticker ? `<div class="ol-say-stk" data-n="${say.n}">${face(p, say.sticker, 'stk-big')}</div>` : `<div class="pb-say ol-say" data-n="${say.n}" translate="no"><b>${esc(p ? p.nick : '')}</b><span>${esc(say.text)}</span></div>`) : ''}
      ${v != null ? `<div class="ck ol-ck${t ? ' act' : ''}${v < 20000 ? ' low' : ''}" data-c="${col}">${fmt(v)}</div>` : ''}</div>`;
  }
  function capturedBy(col) {
    const g = game, all = { p: 8, n: 2, b: 2, r: 2, q: 1 }, left = { p: 0, n: 0, b: 0, r: 0, q: 0 }, opp = col === 'w' ? 'b' : 'w';
    g.chess.board().flat().forEach(p => { if (p && p.color === opp && left[p.type] != null) left[p.type]++; });
    return ['q', 'r', 'b', 'n', 'p'].map(k => `<i class="pc ${opp}${k}"></i>`.repeat(Math.max(0, all[k] - left[k]))).join('');
  }
  function statusText() {
    const g = game, r = g.row, ch = g.chess;
    const wN = (who(r.white) || {}).nick || 'Brancas', bN = (who(r.black) || {}).nick || 'Pretas';
    if (r.status === 'waiting') return 'Aguardando o convite ser aceito…';
    if (r.status === 'finished') {
      const res = r.result === '1-0' ? wN + ' venceu' : r.result === '0-1' ? bN + ' venceu' : 'Empate';
      return res + (r.reason ? ' (' + r.reason + ')' : '');
    }
    const turnN = ch.turn() === 'w' ? wN : bN;
    if (!g.color) return 'Assistindo ao vivo · vez de ' + turnN + (ch.in_check() ? ' (xeque!)' : '');
    return (ch.turn() === g.color ? 'Sua vez' : 'Vez de ' + turnN) + (ch.in_check() ? ' — xeque!' : '') + (g.sending ? ' · enviando…' : '');
  }
  function movesHtml() {
    const h = game.chess.history(); let s = '';
    for (let i = 0; i < h.length; i += 2) s += `<div class="mr"><span class="mn">${i / 2 + 1}.</span><span>${esc(h[i])}</span><span>${esc(h[i + 1] || '')}</span></div>`;
    return s || '<small>Nenhum lance ainda.</small>';
  }
  function endHtml() {
    const g = game, r = g.row; if (r.status !== 'finished') return '';
    let title = 'Fim de jogo', cls = 'draw';
    if (g.color) { const s = r.result === '1/2-1/2' ? .5 : (r.result === '1-0') === (g.color === 'w') ? 1 : 0; title = s === 1 ? 'Você venceu!' : s === 0 ? 'Você perdeu' : 'Empate'; cls = s === 1 ? 'win' : s === 0 ? 'loss' : 'draw'; }
    const delta = g.delta != null ? `<p class="ol-delta">Rating online: <b>${esc((who(meId()) || {}).online_rating)}</b> (${g.delta >= 0 ? '+' : ''}${g.delta})</p>` : '';
    return `<div class="ol-end ${cls}"><div class="ovc"><div class="ovt">${title}</div><div class="ovs">${esc(statusText())}</div>${delta}
      <div class="row">${g.rematch ? `<button class="pri" data-ol="accept-game" data-g="${g.rematch}">Aceitar revanche</button>` : g.color ? `<button class="pri" data-ol="rematch" ${g.rematchSent ? 'disabled' : ''}>${g.rematchSent ? 'Revanche enviada…' : 'Revanche'}</button>` : ''}<button data-ol="review" data-g="${r.id}">Revisar partida</button><button data-ol="leave">Voltar aos amigos</button></div></div></div>`;
  }
  function paintGame(full) {
    if (!game || !onScreen() || view.name !== 'game') return;
    const g = game, top = g.flip ? 'w' : 'b', bot = g.flip ? 'b' : 'w', active = g.row.status === 'active';
    if (full || !root.querySelector('.ol-game')) {
      root.innerHTML = `<div class="ol-game"><div class="ol-col"><div class="ol-bar-wrap" data-side="top"></div><div class="ol-bx"><div class="ol-board" id="ol-bd" role="grid" aria-label="Tabuleiro da partida online"></div><div class="ol-end-wrap"></div></div><div class="ol-bar-wrap" data-side="bot"></div></div>
        <aside class="ol-side"><div class="ol-status" id="ol-st" aria-live="polite"></div><div class="ol-offer"></div><div class="card ol-chat"><div class="lbl">Conversa</div><div class="ol-chat-log" aria-live="polite" translate="no"></div>${g.color ? `<form class="ol-chat-form" data-ol-form="chat"><button type="button" class="ol-stk-btn" data-ol="picker" aria-label="Figurinhas" title="Figurinhas">${face(who(meId()), 'piscadinha', 'stk')}</button><input name="msg" maxlength="140" autocomplete="off" placeholder="Escreva para o seu adversário…" aria-label="Mensagem"><button class="pri" type="submit">Enviar</button></form><div class="ol-stickers" hidden></div>` : ''}</div><div class="card ol-moves"><div class="lbl">Lances</div><div class="ol-mv"></div></div><div class="ol-ctl row"></div></aside></div>` + dialogHtml();
      const keep = g.draft; if (keep) { const i = root.querySelector('.ol-chat-form input'); if (i) i.value = keep; }
      paintChat();
    }
    root.querySelector('#ol-bd').innerHTML = boardHtml();
    root.querySelector('[data-side="top"]').innerHTML = barHtml(top);
    root.querySelector('[data-side="bot"]').innerHTML = barHtml(bot);
    root.querySelector('#ol-st').textContent = statusText();
    const mvEl = root.querySelector('.ol-mv'); mvEl.innerHTML = movesHtml(); mvEl.scrollTop = mvEl.scrollHeight;
    root.querySelector('.ol-offer').innerHTML = g.offer === 'in' && active ? `<div class="ol-row ol-invite"><span class="ol-txt">Seu adversário ofereceu <b>empate</b>.</span><span class="ol-act"><button class="pri" data-ol="draw-yes">Aceitar</button><button data-ol="draw-no">Recusar</button></span></div>` : '';
    root.querySelector('.ol-ctl').innerHTML = (g.color && active
      ? `<button data-ol="resign">${g.confirmResign ? 'Confirmar desistência?' : '🏳 Desistir'}</button><button data-ol="draw" ${g.offer === 'out' ? 'disabled' : ''}>${g.offer === 'out' ? 'Empate oferecido…' : '½ Oferecer empate'}</button>`
      : '') + `<button data-ol="flip">⇅ Virar</button>${!g.color || !active ? '<button data-ol="leave">Voltar aos amigos</button>' : ''}`;
    root.querySelector('.ol-end-wrap').innerHTML = endHtml();
  }

  /* ------------------------------------------------------------------ eventos */
  async function act(a, b) {
    const c = C();
    try {
      switch (a) {
        case 'retry': location.reload(); return;
        case 'hub': view = { name: 'hub' }; paint(); return refresh();
        case 'rank': data.rankBy = b.dataset.k; return paint();
        case 'match-clock': search.clock = +b.dataset.k; return paint();
        case 'match-go': return startSearch();
        case 'match-cancel': return stopSearch();
        case 'reload': b.disabled = true; return refresh();
        case 'profile': return openProfile(b.dataset.u);
        case 'add-friend': b.disabled = true; await c.requestFriend(b.dataset.u); toast('Pedido de amizade enviado!'); await refresh(); return view.name === 'profile' ? paint() : null;
        case 'accept-friend': b.disabled = true; await c.acceptFriend(+b.dataset.f); toast('Agora vocês são amigos!'); await refresh(); return paint();
        case 'remove-friend': b.disabled = true; await c.removeFriend(+b.dataset.f); await refresh(); return paint();
        case 'edit-nick': view.editNick = true; view.nickErr = ''; view.nickDraft = null; paint(); { const i = root.querySelector('#ol-nick'); if (i) { i.focus(); i.select(); } } return;
        case 'nick-cancel': view.editNick = false; return paint();
        case 'unfriend':
          if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tem certeza? Toque de novo'; return; }
          await c.removeFriend(+b.dataset.f); toast('Amizade desfeita.'); await refresh(); return paint();
        case 'challenge': { const p = who(b.dataset.u) || data.fs.friends.find(f => f.id === b.dataset.u); dialog = { kind: 'challenge', friend: p, color: 'r', clock: 0 }; return paint(); }
        case 'dlg-color': dialog.color = b.dataset.k; return repaintDialog();
        case 'dlg-clock': dialog.clock = +b.dataset.k; return repaintDialog();
        case 'close': dialog = null; return repaintDialog();
        case 'send-challenge': {
          const d = dialog; d.sending = true; repaintDialog();
          try { stopSearch(); await c.invite(d.friend.id, d.color, d.clock); dialog = null; toast('Desafio enviado para ' + d.friend.nick + '!'); await refresh(); return paint(); }
          catch (e) { d.sending = false; d.err = c.errText(e); return repaintDialog(); }
        }
        case 'accept-game': b.disabled = true; stopSearch(); { const r = await c.acceptInvite(b.dataset.g); hideNotice(); return openGame(r.id || b.dataset.g); }
        case 'decline-game': b.disabled = true; await c.declineInvite(b.dataset.g); hideNotice(); await refresh(); return paint();
        case 'open-game': return openGame(b.dataset.g);
        case 'watch': { const g = liveGames().find(x => x.white === b.dataset.u || x.black === b.dataset.u); if (g) return openGame(g.id); return; }
        case 'flip': game.flip = !game.flip; return paintGame(true);
        case 'leave': closeGame(); view = { name: 'hub' }; paint(); return refresh();
        case 'resign':
          if (!game.confirmResign) { game.confirmResign = true; paintGame(); setTimeout(() => { if (game) { game.confirmResign = false; paintGame(); } }, 4000); return; }
          game.confirmResign = false; applyRow(await c.finish(game.id, game.color === 'w' ? '0-1' : '1-0', 'desistência')); return;
        case 'draw': game.offer = 'out'; game.watch.send({ t: 'draw' }); toast('Empate oferecido.'); return paintGame();
        case 'draw-yes': game.offer = null; applyRow(await c.finish(game.id, '1/2-1/2', 'empate combinado')); return;
        case 'draw-no': game.offer = null; game.watch.send({ t: 'draw-no' }); return paintGame();
        case 'rematch': {
          const g = game, opp = g.color === 'w' ? g.row.black : g.row.white;
          const r = await c.invite(opp, g.color === 'w' ? 'b' : 'w', g.row.clock_ms ? g.row.clock_ms / 60000 : 0);
          g.rematchSent = r.id; g.watch.send({ t: 'rematch', gid: r.id }); toast('Revanche enviada!'); return paintGame();
        }
        case 'review': { const r = game && game.id === b.dataset.g ? game.row : await c.game(b.dataset.g); if (r) { remember(await c.profilesById([r.white, r.black])); reviewRow(r); } return; }
        case 'close-bg': dialog = null; return repaintDialog();
        case 'picker': game.picker = !game.picker; return paintChat();
        case 'sticker': if (sendChat({ sticker: b.dataset.e })) { game.picker = false; paintChat(); } return;
      }
    } catch (e) { console.warn(e); toast(c ? c.errText(e) : 'Algo deu errado.'); if (b) b.disabled = false; }
  }
  function repaintDialog() {
    if (!root) return;
    const old = root.querySelector('.ol-modal'); if (old) old.remove();
    if (dialog) root.insertAdjacentHTML('beforeend', dialogHtml());
    const f = root.querySelector('.ol-dlg .pri'); if (f && dialog && !dialog.sending) f.focus({ preventScroll: true });
  }
  async function openProfile(username) {
    view = { name: 'profile', loading: true }; paint(); window.scrollTo(0, 0);
    const c = C();
    try {
      const p = await c.profile(username);
      if (p) remember([p]);
      let games = [];
      if (p && (relation(p) === 'friend' || relation(p) === 'me')) { games = await c.recent(p.id); remember(await c.profilesById(games.flatMap(g => [g.white, g.black]))); }
      view = { name: 'profile', p, games };
    } catch (e) { view = { name: 'profile', p: null }; toast(c.errText(e)); }
    paint();
  }

  document.addEventListener('click', e => {
    const t = e.target;
    if (!t.closest) return;
    const n = t.closest('#ol-notice [data-ol]');
    if (n) { e.preventDefault(); return act(n.dataset.ol, n); }
    if (!root || !root.contains(t)) return;
    if (t.classList && t.classList.contains('ol-modal')) { dialog = null; return repaintDialog(); }
    const b = t.closest('[data-ol]');
    if (b && b.dataset.ol !== 'close-bg') { e.preventDefault(); return act(b.dataset.ol, b); }
    const sq = t.closest('#ol-bd .sq');
    if (sq && !dragged) tapSquare(sq.dataset.s);
  });
  document.addEventListener('submit', async e => {
    const f = e.target; if (!f.matches || !f.matches('[data-ol-form="nick"]')) return;
    e.preventDefault();
    const nick = String(new FormData(f).get('nick') || '').trim();
    view.nickDraft = nick; view.nickBusy = true; view.nickErr = ''; paint();
    const r = await C().changeNick(nick);
    view.nickBusy = false;
    if (r.error) { view.nickErr = r.error; paint(); const i = root.querySelector('#ol-nick'); if (i) i.focus(); return; }
    toast('Nome alterado!'); remember([r.me]); view.p = r.me; view.editNick = false; paint(); header();
    try { window.DeepchessProfile && window.DeepchessProfile.refresh && window.DeepchessProfile.refresh(); } catch (_) {}
  });
  document.addEventListener('input', e => { if (game && e.target.closest && e.target.closest('.ol-chat-form')) game.draft = e.target.value; });
  document.addEventListener('submit', async e => {
    const f = e.target;
    if (f.matches && f.matches('[data-ol-form="chat"]')) {
      e.preventDefault(); const i = f.querySelector('input'), v = i.value.trim(); if (!v) return;
      if (sendChat({ text: v })) { i.value = ''; if (game) game.draft = ''; i.focus(); }
      return;
    }
    if (!f.matches || !f.matches('[data-ol-form="search"]')) return;
    e.preventDefault();
    data.q = String(new FormData(f).get('q') || '');
    try { const r = await C().search(data.q); remember(r); data.results = r; } catch (err) { data.results = []; toast(C().errText(err)); }
    view.focusSearch = true; paint();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && dialog) { dialog = null; repaintDialog(); } });

  function canMove() { const g = game; return g && g.color && g.row.status === 'active' && g.chess.turn() === g.color && !g.sending; }
  function tapSquare(s) {
    const g = game; if (!canMove()) return;
    if (g.sel) { const m = g.legal.find(x => x.to === s); if (m) return myMove(m.from, m.to); }
    const p = g.chess.get(s);
    if (p && p.color === g.color) { g.sel = s; g.legal = g.chess.moves({ square: s, verbose: true }); } else { g.sel = null; g.legal = []; }
    paintGame();
  }
  // arrastar peças
  let drag = null, dragged = false;
  document.addEventListener('pointerdown', e => {
    const sq = e.target.closest && e.target.closest('#ol-bd .sq'); dragged = false;
    if (!sq || !canMove() || e.button > 0) return;
    const p = game.chess.get(sq.dataset.s); if (!p || p.color !== game.color) return;
    const pc = sq.querySelector('.pc'); if (!pc) return;
    const r = sq.getBoundingClientRect();
    drag = { from: sq.dataset.s, pc, x: e.clientX, y: e.clientY, w: r.width, ghost: null };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      tapSquare(drag.from); if (game.sel !== drag.from) tapSquare(drag.from);
      const gh = drag.pc.cloneNode(true); gh.className += ' ol-ghost'; gh.style.width = gh.style.height = drag.w + 'px'; document.body.appendChild(gh); drag.ghost = gh;
      const live = root.querySelector(`#ol-bd .sq[data-s="${drag.from}"] .pc`); if (live) live.style.opacity = '.25';
    }
    drag.ghost.style.transform = `translate(${e.clientX - drag.w / 2}px,${e.clientY - drag.w / 2}px)`;
  });
  document.addEventListener('pointerup', e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.ghost) return;
    d.ghost.remove(); dragged = true; setTimeout(() => { dragged = false; }, 0);
    const el = document.elementFromPoint(e.clientX, e.clientY), sq = el && el.closest && el.closest('#ol-bd .sq');
    if (sq && game && game.legal.some(m => m.to === sq.dataset.s)) return myMove(d.from, sq.dataset.s);
    paintGame();
  });

  /* ------------------------------------------------------------------ avisos em qualquer tela */
  function notice(html) {
    let n = document.getElementById('ol-notice');
    if (!n) { n = document.createElement('div'); n.id = 'ol-notice'; n.className = 'card'; n.setAttribute('role', 'alert'); document.body.appendChild(n); }
    n.innerHTML = html + '<button class="ol-x" data-ol="notice-x" aria-label="Fechar">×</button>'; n.hidden = false;
    n.querySelector('.ol-x').onclick = hideNotice;
  }
  function hideNotice() { const n = document.getElementById('ol-notice'); if (n) n.hidden = true; }
  async function onMine(kind, row, ev) {
    if (!row) return;
    if (kind === 'game') {
      if (ev === 'INSERT' && row.invited === meId() && row.status === 'waiting') {
        if (!data.people[row.created_by]) remember(await C().profilesById([row.created_by]));
        const p = who(row.created_by);
        if (!(game && game.rematch === row.id && onScreen())) {
          click('special');
          notice(`${face(p, 'travessura')}<div><b>${esc(p ? p.nick : 'Um amigo')}</b> te desafiou! <small>${row.clock_ms ? row.clock_ms / 60000 + ' min' : 'Sem relógio'}</small><div class="row"><button class="pri" data-ol="accept-game" data-g="${row.id}">Aceitar</button><button data-ol="decline-game" data-g="${row.id}">Recusar</button></div></div>`);
        }
      }
      if (row.kind === 'match' && row.status === 'active' && (!game || game.id !== row.id) && row.moves && !row.moves.length && [row.white, row.black].includes(meId())) {
        stopSearch(true); toast('Partida encontrada!'); click('special'); openGame(row.id);
      } else if (row.created_by === meId() && row.status === 'active' && (!game || game.id !== row.id) && row.moves && !row.moves.length) {
        const p = who(row.invited); toast((p ? p.nick : 'Seu amigo') + ' aceitou o desafio!'); click('special');
        if (!game || game.row.status === 'finished') openGame(row.id);
      }
      if (row.created_by === meId() && row.status === 'declined') { const p = who(row.invited); if (!game || game.id !== row.id) toast((p ? p.nick : 'Seu amigo') + ' recusou o desafio.'); }
      if (row.invited === meId() && row.status === 'declined') hideNotice();
    }
    if (kind === 'friend' && ev === 'INSERT' && row.addressee === meId()) {
      remember(await C().profilesById([row.requester])); const p = who(row.requester);
      toast((p ? p.nick : 'Alguém') + ' quer ser seu amigo!');
    }
    if (kind === 'friend' && ev === 'UPDATE' && row.requester === meId() && row.status === 'accepted') {
      remember(await C().profilesById([row.addressee])); const p = who(row.addressee); toast((p ? p.nick : 'Alguém') + ' aceitou sua amizade!');
    }
    refresh();
  }
  function startWatching() {
    const c = C();
    if (unwatchMine) { unwatchMine(); unwatchMine = null; }
    if (!c || !c.on || !c.me) return;
    unwatchMine = c.watchMine(onMine);
    refresh();
  }
  let lastUser = null;
  // a tela Online pode ter sido aberta antes deste arquivo ou da conta carregarem: monta/repinta
  function remount() {
    const el = document.getElementById('ol-root');
    if (el && FX() && FX().screen === 'friends' && (root !== el || !el.firstElementChild)) window.DCOnline.mount(el);
  }
  function onCloud() {
    try { remount(); } catch (_) {}
    header(); try { paintArena(); } catch (_) {}
    const id = meId();
    if (id === lastUser) return; lastUser = id;
    data.fs = { friends: [], incoming: [], outgoing: [] }; data.games = []; data.results = null;
    if (!id) { stopSearch(); closeGame(); if (unwatchMine) { unwatchMine(); unwatchMine = null; } badge(); return; }
    startWatching();
  }
  let ticks = 0;
  setInterval(() => { ticks++; try { remount(); } catch (_) {} if (!meId() || document.visibilityState !== 'visible') return; if ((onScreen() && view.name === 'hub') || (FX() && FX().screen === 'home') || ticks % 3 === 0) refresh(); }, 8000);

  /* ------------------------------------------------------------------ cabeçalho: rating online em destaque */
  function header() {
    const el = document.getElementById('rt'); if (!el) return;
    const c = C(), me = c && c.on && c.me ? (who(c.me.id) || c.me) : null;
    const P0 = (typeof P !== 'undefined' && P) || { rating: 400 };
    let pz = 800; try { pz = Math.round(FX().state.puzzles.rating) || 800; } catch (_) {}
    const html = me
      ? `<span class="rt-l">Rating online: </span><small class="rt-m">online</small><b>${esc(me.online_rating)}</b><br><small class="rt-g">Desafiantes ${esc(P0.rating)} · Desafios ${esc(pz)}</small>`
      : `<span class="rt-l">Rating desafiantes: </span><small class="rt-m">rating</small><b>${esc(P0.rating)}</b><br><small class="rt-g">Desafios ${esc(pz)}</small>`;
    if (el.innerHTML !== html) el.innerHTML = html;
    el.title = me ? `Rating online ${me.online_rating} · contra desafiantes ${P0.rating} · desafios ${pz}` : '';
  }

  window.DCOnline = {
    mount(el) {
      root = el;
      if (view.name === 'game' && !game) view = { name: 'hub' };
      paint();
      if (C() && C().on && C().me) refresh();
    },
    playing: () => !!(game && game.color && game.row.status === 'active'),
    arenaHtml,
    search: clock => { if (clock != null) search.clock = clock; view = { name: 'hub' }; if (FX().screen !== 'friends') FX().go('friends'); startSearch(); },
    header,
    openGame, openProfile: u => { FX().go('friends'); return openProfile(u); },
    editName: () => { const c = C(); if (!c || !c.me) return; FX().go('friends'); openProfile(c.me.username).then(() => { view.editNick = true; paint(); const i = root && root.querySelector('#ol-nick'); if (i) { i.focus(); i.select(); } }); },
    get game() { return game; }
  };
  function boot() {
    const c = C(); if (!c) return;
    c.subscribe(onCloud);
    c.ready.then(onCloud);
    let n = 0; const t = setInterval(() => { try { remount(); } catch (_) {} if (++n > 20) clearInterval(t); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
