/* ==========================================================================
   DeepChess · Modo História: cenas de diálogo e aberturas dos capítulos
   - Na primeira entrada em cada região toca o vídeo do capítulo (com título
     em HTML por cima, traduzível) e depois entra no diálogo do desafiante.
   - Diálogo: saudação → desafio → "Iniciar partida" abre a partida real.
   - Quando a partida termina (resultado oficial), volta à mesma cena com a
     reação do desafiante (do ponto de vista do jogador).
   - O progresso continua sendo gravado só pelo index (STORY / xr_story).
   ========================================================================== */
(function () {
  'use strict';
  const D = window.DC_HISTORIA;
  if (!D) return;
  const S = () => window.DCStory;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const regOf = id => D.regioes.find(r => r.ids.includes(id)) || D.regioes[0];
  const pic = (id, ex) => `assets/historia/retratos/${id}/${ex}.webp`;
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
  const muted = () => { try { return !!(JSON.parse(localStorage.getItem('xadrezpro_features_v1') || '{}').preferences || {}).muteAll; } catch (_) { return false; } };
  const html = document.documentElement;

  let root, el = {}, tok = 0, st = null, vidCleanup = null;

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'dc-scene';
    root.hidden = true;
    root.innerHTML = `<div class="scn-stage" role="dialog" aria-modal="true" aria-label="Modo História">
      <img class="scn-bg" alt="">
      <div class="scn-shade"></div>
      <div class="scn-loc"><span class="scn-chap"></span><span class="scn-place"></span></div>
      <button class="scn-close" type="button" data-s="exit">✕ Sair</button>
      <div class="scn-pw"><img class="scn-portrait" alt=""></div>
      <section class="scn-box" aria-label="Diálogo">
        <div class="scn-speaker"><span class="scn-mark" aria-hidden="true"></span><strong class="scn-name"></strong><small class="scn-rating"></small></div>
        <p class="scn-line" aria-live="polite"></p>
        <div class="scn-foot"><span class="scn-step"></span><div class="scn-btns"></div></div>
      </section>
      <section class="scn-champ" hidden>
        <img src="assets/cagnus/aprovando.webp" alt="" width="200" height="200">
        <p class="scn-champ-k">🏆 Campeão Mundial</p>
        <h2 class="scn-champ-n"></h2>
        <p>Do parque do bairro ao Coliseu: você venceu os 22 desafiantes e o Cagnus Marlsen. O título é seu.</p>
        <p>Todos os desafiantes estão liberados em Encontre um desafiante.</p>
        <div class="scn-btns"><button type="button" data-s="exit">Início</button><button type="button" class="scn-main" data-s="play">Encontre um desafiante ▶</button></div>
      </section>
      <video class="scn-intro" playsinline webkit-playsinline preload="auto" hidden></video>
      <button class="scn-unmute" type="button" hidden>🔊 Ativar som</button>
      <section class="scn-letter" aria-hidden="true"><p class="scn-lab"></p><h2 class="scn-tit"></h2></section>
      <button class="scn-skip" type="button" hidden>Pular abertura ▸▸</button>
      <button class="scn-tap" type="button" hidden>▶ Tocar abertura</button>
    </div>`;
    document.body.appendChild(root);
    const q = s => root.querySelector(s);
    el = { stage: q('.scn-stage'), bg: q('.scn-bg'), chap: q('.scn-chap'), place: q('.scn-place'), pw: q('.scn-pw'), por: q('.scn-portrait'), box: q('.scn-box'),
      name: q('.scn-name'), rating: q('.scn-rating'), line: q('.scn-line'), step: q('.scn-step'), btns: q('.scn-box .scn-btns'), champ: q('.scn-champ'), champN: q('.scn-champ-n'),
      vid: q('.scn-intro'), letter: q('.scn-letter'), lab: q('.scn-lab'), tit: q('.scn-tit'), skip: q('.scn-skip'), tap: q('.scn-tap'), unmute: q('.scn-unmute'), close: q('.scn-close') };
    root.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) act(b.dataset.s); });
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); if (!el.vid.hidden) el.skip.click(); else act('exit'); }
      else if (e.key === 'Tab') trap(e);
    });
  }
  // mantém o foco dentro da cena
  function trap(e) {
    const f = [...root.querySelectorAll('button:not([hidden]):not([disabled])')].filter(b => b.offsetParent !== null && !b.closest('[inert]'));
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }

  function show() {
    build();
    root.hidden = false;
    html.classList.add('dc-scene-open');
  }
  function hide() {
    tok++;
    stopVideo();
    if (root) root.hidden = true;
    html.classList.remove('dc-scene-open');
    st = null;
  }
  function setRegion(reg) {
    root.style.setProperty('--acc', reg.cor);
    if (el.bg.getAttribute('src') !== reg.fundo) el.bg.src = reg.fundo;
    el.chap.textContent = reg.num;
    el.place.textContent = reg.n;
  }

  /* ---------------- abertura do capítulo ---------------- */
  function stopVideo() { if (vidCleanup) { const f = vidCleanup; vidCleanup = null; f(); } }
  function intro(reg, after) {
    stopVideo();
    const my = tok;
    let done = false;
    const v = el.vid;
    setRegion(reg);
    el.box.hidden = true; el.box.setAttribute('inert', ''); el.pw.hidden = true; el.champ.hidden = true;
    el.lab.textContent = 'Capítulo ' + reg.num;
    el.tit.textContent = reg.cap;
    el.letter.classList.remove('on');
    v.hidden = false; el.skip.hidden = false; el.tap.hidden = true;
    html.classList.add('deepchess-video-active');
    v.muted = muted();
    v.src = reg.video;
    const sync = () => { const t = v.currentTime || 0; el.letter.classList.toggle('on', t >= reg.ini && t < reg.fim); };
    const finish = () => {
      if (done) return; done = true;
      stopVideo();
      if (my !== tok) return;
      try { S() && S().markSeen(reg.id); } catch (_) {}
      after && after();
    };
    const onErr = () => finish();
    v.addEventListener('timeupdate', sync); v.addEventListener('seeked', sync); v.addEventListener('ended', finish); v.addEventListener('error', onErr);
    el.skip.onclick = finish;
    el.tap.onclick = () => { el.tap.hidden = true; v.play().catch(finish); };
    vidCleanup = () => {
      v.removeEventListener('timeupdate', sync); v.removeEventListener('seeked', sync); v.removeEventListener('ended', finish); v.removeEventListener('error', onErr);
      try { v.pause(); } catch (_) {}
      v.removeAttribute('src'); try { v.load(); } catch (_) {}
      v.hidden = true; el.skip.hidden = true; el.tap.hidden = true; el.unmute.hidden = true; el.letter.classList.remove('on');
      el.box.hidden = false; el.box.removeAttribute('inert');
      html.classList.remove('deepchess-video-active');
    };
    // tenta tocar com som; se o navegador bloquear, toca sem som e oferece "Ativar som";
    // se nem assim tocar, mostra o botão para tocar com um toque (ou pular direto)
    const blocked = () => { if (my !== tok || done) return; el.tap.hidden = false; el.tap.focus(); };
    const tryPlay = () => { try { const p = v.play(); return p && p.then ? p : Promise.resolve(); } catch (e) { return Promise.reject(e); } };
    tryPlay().catch(() => {
      if (my !== tok || done) return;
      if (v.muted) return blocked();
      v.muted = true;
      tryPlay().then(() => { if (my !== tok || done) return; el.unmute.hidden = false; }).catch(blocked);
    });
    el.unmute.onclick = () => { v.muted = false; el.unmute.hidden = true; v.play().catch(() => {}); };
    // se travar carregando, depois de alguns segundos oferece tocar de novo
    setTimeout(() => { if (my === tok && !done && v.paused && (v.currentTime || 0) < 0.1) blocked(); }, 4000);
    setTimeout(() => { if (my === tok && !done) el.skip.focus({ preventScroll: true }); }, 30);
  }

  /* ---------------- diálogo ---------------- */
  // Cagnus apresenta o Modo História (sem contar quem vem pela frente)
  const CAG = 'cagnus-marlsen';
  const HOME_NEW = [
    ['saudacao', 'Ah, você chegou. Eu sou Cagnus Marlsen, o melhor jogador de xadrez do mundo. Atual campeão. Invicto. E bonito, se você reparou.'],
    ['confianca', 'E você? Você é só um jogador com um sonho: virar o melhor do mundo. Ser campeão. Tirar o meu título. Que fofo.'],
    ['provocacao', 'Então é assim: você vai se aventurar pelo mundo atrás desse sonho. Em cada lugar tem gente esperando pra jogar contra você, e cada vitória abre o caminho pro próximo.'],
    ['pensando', 'Quem você vai enfrentar? Onde? Surpresa. Vai descobrindo no caminho. E quem você vencer fica liberado pra revanche em Encontre um desafiante.'],
    ['desafio', 'Se chegar até o fim… eu vou estar lá. Esperando. De óculos escuros.']];
  const HOME_BACK = [['provocacao', 'Voltou? Achei que tinha desistido do sonho. A jornada continua de onde você parou. Ou quer começar tudo de novo?']];
  const HOME_DONE = [['respeito', 'Campeão Mundial… é, você conseguiu. Não vou repetir isso. Quer fazer a jornada toda de novo?']];
  const CONFIRM = [['surpresa', 'Começar do zero? Isso apaga o seu progresso no Modo História, e quem você liberou em Encontre um desafiante volta a ficar trancado. Tem certeza?']];
  const STEP = { entrada: 'Antes da partida', jogador_venceu: 'Você venceu', jogador_perdeu: 'O desafiante venceu', empate: 'Empate' };
  function homeScene(kind, arrive) {
    const cnt = S().count, done = S().done;
    const beats = kind === 'confirm' ? CONFIRM : done ? HOME_DONE : cnt > 0 ? HOME_BACK : HOME_NEW;
    st = { i: -1, id: CAG, kind, k: 0, beats };
    const reg = D.regioes[D.regioes.length - 1];
    root.style.setProperty('--acc', reg.cor);
    if (el.bg.getAttribute('src') !== reg.fundo) el.bg.src = reg.fundo;
    el.chap.textContent = '♞'; el.place.textContent = 'Modo História';
    el.champ.hidden = true; el.box.hidden = false; el.pw.hidden = false;
    el.name.textContent = 'Cagnus Marlsen'; el.rating.textContent = 'Campeão Mundial';
    el.por.classList.remove('arrive', 'leave');
    if (arrive && !reduced()) { void el.por.offsetWidth; el.por.classList.add('arrive'); }
    beat();
  }
  // começa (ou continua) a jornada: toca a abertura da área atual e entra no desafiante pendente
  function begin() {
    const i = S().next(); if (i < 0) return homeScene('home');
    tok++;
    const reg = regOf(S().slugs[i]);
    el.por.removeAttribute('src');
    intro(reg, () => enter(i, 'entrada', true));
  }
  function enter(i, kind, arrive) {
    const id = S().slugs[i], npc = D.npc[id], reg = regOf(id);
    if (!npc) return;
    st = { i, id, kind, k: 0, beats: (npc.d[kind] || npc.d.entrada) };
    setRegion(reg);
    el.champ.hidden = true; el.box.hidden = false; el.pw.hidden = false;
    el.name.textContent = npc.n;
    el.rating.textContent = npc.boss ? 'Força máxima' : 'Rating ' + npc.r;
    el.por.classList.remove('arrive', 'leave');
    if (arrive && !reduced()) { void el.por.offsetWidth; el.por.classList.add('arrive'); }
    beat();
  }
  function setPortrait(id, ex) {
    const src = pic(id, ex), my = tok, im = new Image();
    im.onload = () => { if (my === tok) el.por.src = src; };
    im.onerror = () => { if (my === tok) el.por.src = pic(id, 'saudacao'); };
    im.src = src;
    if (!el.por.getAttribute('src')) el.por.src = src;
  }
  function preload(list) { list.forEach(([id, ex]) => { const im = new Image(); im.src = pic(id, ex); }); }
  function beat() {
    const s = st, b = s.beats[s.k], last = s.k === s.beats.length - 1;
    setPortrait(s.id, b[0]);
    el.line.textContent = b[1];
    el.step.textContent = STEP[s.kind] || '';
    if (!reduced()) { el.line.classList.remove('fade'); void el.line.offsetWidth; el.line.classList.add('fade'); }
    // pré-carrega as próximas expressões (e o próximo desafiante, se for o caso)
    const nx = s.beats.slice(s.k + 1).map(x => [s.id, x[0]]);
    if (s.kind === 'jogador_venceu') { const n = S().slugs[s.i + 1]; if (n) nx.push([n, 'saudacao']); }
    preload(nx);
    let h = '';
    const hasSave = S().count > 0, done = S().done;
    if (s.kind === 'home' && last) h = done ? `<button type="button" class="scn-main" data-s="new">Nova jornada <span aria-hidden="true">▸</span></button>`
      : hasSave ? `<button type="button" data-s="new">Iniciar história</button><button type="button" class="scn-main" data-s="cont">Continuar história <span aria-hidden="true">▸</span></button>`
      : `<button type="button" class="scn-main" data-s="cont">Iniciar história <span aria-hidden="true">▸</span></button>`;
    else if (s.kind === 'confirm') h = `<button type="button" data-s="home">Cancelar</button><button type="button" class="scn-main" data-s="reset">Sim, recomeçar</button>`;
    else if (!last) h = `<button type="button" class="scn-main" data-s="next">Continuar <span aria-hidden="true">▸</span></button>`;
    else if (s.kind === 'entrada') h = `<span class="scn-col"><button type="button" class="scn-alt" data-s="start-w" aria-label="Jogar de brancas" title="Jogar de brancas">♔</button><button type="button" class="scn-alt" data-s="start-b" aria-label="Jogar de pretas" title="Jogar de pretas">♚</button></span><button type="button" class="scn-main" data-s="start-r">Iniciar partida <span aria-hidden="true">▸</span></button>`;
    else if (s.kind === 'jogador_venceu') h = `<button type="button" class="scn-main" data-s="after-win">Continuar <span aria-hidden="true">▸</span></button>`;
    else h = `<button type="button" data-s="board">Ver partida</button><button type="button" data-s="exit">Sair da história</button><button type="button" class="scn-main" data-s="again">Jogar novamente <span aria-hidden="true">▸</span></button>`;
    el.btns.innerHTML = h;
    const main = el.btns.querySelector('.scn-main');
    if (main) setTimeout(() => main.focus({ preventScroll: true }), 20);
  }
  function leaveThen(fn) {
    const my = tok;
    if (reduced()) return fn();
    el.por.classList.remove('arrive'); void el.por.offsetWidth; el.por.classList.add('leave');
    setTimeout(() => { if (my === tok) fn(); }, 260);
  }
  function champion() {
    el.box.hidden = true; el.pw.hidden = true; el.champ.hidden = false;
    let nm = '';
    try { const p = window.DeepchessProfile && DeepchessProfile.read(); nm = (p && p.nick) || ''; } catch (_) {}
    el.champN.textContent = nm || 'Campeão Mundial';
    try { window.DCCloud && DCCloud.pushProgress && DCCloud.pushProgress(); } catch (_) {}
    setTimeout(() => { const b = el.champ.querySelector('.scn-main'); b && b.focus(); }, 30);
  }
  function act(a) {
    const s = st;
    if (a === 'exit' || a === 'map') { hide(); try { window.dcOvClose && window.dcOvClose(); window.XadrezFeature.go('home'); } catch (_) {} return; }
    if (a === 'story') { tok++; homeScene('home', true); return; }
    if (a === 'play') { hide(); try { window.dcOvClose && window.dcOvClose(); window.XadrezFeature.go('play'); } catch (_) {} return; }
    if (a === 'board') { hide(); return; }
    if (!s) return;
    if (a === 'cont') { begin(); return; }
    if (a === 'new') { if (S().count > 0) { tok++; homeScene('confirm', false); } else begin(); return; }
    if (a === 'home') { tok++; homeScene('home', false); return; }
    if (a === 'reset') { S().reset(); begin(); return; }
    if (a === 'next') { s.k = Math.min(s.k + 1, s.beats.length - 1); beat(); return; }
    if (a.startsWith('start-')) { const i = s.i, c = a.slice(6); hide(); window.DCStoryStart && window.DCStoryStart(i, c); return; }
    if (a === 'again') { tok++; enter(s.i, 'entrada', true); return; }
    if (a === 'after-win') {
      const last = s.i >= S().slugs.length - 1;
      if (last) { leaveThen(champion); return; }
      const n = s.i + 1, rNow = regOf(s.id), rNext = regOf(S().slugs[n]);
      tok++;
      if (rNext.id !== rNow.id && !S().seen(rNext.id)) intro(rNext, () => enter(n, 'entrada', true));
      else leaveThen(() => enter(n, 'entrada', true));
    }
  }

  /* ---------------- API ---------------- */
  window.DCScene = {
    // tela inicial do Modo História: o Cagnus explica a jornada
    home() { show(); tok++; stopVideo(); el.por.removeAttribute('src'); homeScene('home', true); },
    // abre a cena do desafiante i (entrada). Se a região ainda não foi vista, toca a abertura antes.
    open(i) {
      const id = S().slugs[i]; if (!id || !D.npc[id]) return;
      show(); tok++;
      const reg = regOf(id);
      el.por.removeAttribute('src');
      if (!S().seen(reg.id)) intro(reg, () => enter(i, 'entrada', true));
      else enter(i, 'entrada', true);
    },
    // resultado oficial da partida da história (perspectiva do jogador)
    result(i, outcome) {
      const id = S().slugs[i]; if (!id || !D.npc[id]) return;
      show(); tok++; stopVideo();
      enter(i, outcome, false);
    },
    // rever a abertura de uma região (pelo mapa)
    replay(k) { const reg = D.regioes[k]; if (!reg) return; show(); tok++; el.por.removeAttribute('src'); intro(reg, () => homeScene('home', true)); },
    close: hide,
    get open_() { return !!root && !root.hidden; }
  };
})();
