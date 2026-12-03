/* ==========================================================================
   DeepChess — tutorial de boas-vindas com o Cagnus Marlsen
   Aparece na primeira visita (localStorage "xr_tutorial_done"), percorre as
   abas e as configurações destacando cada área. Pode avançar, voltar e pular.
   Para rever: Configurações → "Rever tutorial do Cagnus".
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'xr_tutorial_done';
  const POSE = p => `assets/cagnus/${p}.webp`;
  const POSES = ['boas-vindas', 'explicando', 'apontando', 'preste-atencao', 'pensando', 'dica', 'alerta', 'corrigindo', 'surpreso', 'aprovando', 'demonstrando', 'encerrando'];
  const mob = () => innerWidth < 760;
  const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const q = sel => [...document.querySelectorAll(sel)].find(visible) || null;
  const nav = id => () => q(`#appnav [data-nav="${id}"]`) || q(`#appnav [data-fx="nav-${id}"]`) || q(`.hdr-btn[data-nav="${id}"]`);
  const block = title => () => { const tt = (window.DCI18N && DCI18N.t) ? DCI18N.t(title) : title; return [...document.querySelectorAll('.settings-block')].find(b => { const h = ((b.querySelector('h2') || {}).textContent || '').trim(); return visible(b) && (h === title || h === tt); }) || null; };

  /* ---------- roteiro ---------- */
  const STEPS = [
    { go: 'home', pose: 'boas-vindas', text: 'Ora, ora… um novo desafiante! Bem-vindo ao <b>DeepChess</b>. Eu sou <b>Cagnus Marlsen</b>, campeão invicto (segundo eu mesmo) e guia oficial deste lugar. E olha que eu não elogio qualquer site, mas este aqui… este aqui é digno de mim.' },
    { go: 'home', pose: 'explicando', target: () => q('#appnav'), text: 'Este é o menu. Daqui você chega em tudo. Vou te mostrar aba por aba: sem pressa, mas sem enrolação, porque meu tempo vale ouro. Literalmente, repara no terno.' },
    { go: 'home', pose: 'apontando', target: nav('friends'), text: '<b>Online:</b> aqui você joga contra pessoas de verdade. Procure uma partida do seu nível, desafie quem estiver online, adicione amigos, veja o ranking e mande figurinhas no chat. O rating online é o principal. O meu é altíssimo, nem pergunte.' },
    { go: 'home', pose: 'apontando', target: () => q('.feature-stats'), text: 'No <b>Início</b> ficam os seus números: rating das batalhas, rating dos desafios, vitórias, sequências… Números que um dia vão chegar perto dos meus. Um dia.' },
    { go: 'home', pose: 'pensando', target: () => q('.home-columns') || q('.game-history'), text: 'Aqui embaixo aparecem as suas partidas recentes e o próximo passo sugerido. Toque numa partida para revisar. Eu nunca reviso as minhas: já nascem perfeitas.' },
    { go: 'story', pose: 'apontando', target: nav('story'), text: '<b>Modo História!</b> Uma jornada em quatro áreas: Parque do Bairro, Biblioteca, Torneio Universitário e o Campeonato do Coliseu. São 22 desafiantes, do Pingo até… adivinha quem. Eu, claro, na final.' },
    { go: 'story', pose: 'explicando', target: () => q('.st-go') || q('.st-area'), text: 'Vença um desafiante e o próximo da história abre. Perdeu? Tenta de novo, sem drama. E quem você vence aqui fica liberado em <b>Encontre um desafiante</b> pra revanche quando quiser.' },
    { go: 'lessons', pose: 'apontando', target: nav('lessons'), text: '<b>Aulas!</b> Aqui EU ensino as aberturas e defesas mais importantes do xadrez. Aulas particulares com o Cagnus. De graça. O DeepChess é generoso demais.' },
    { go: 'lessons', pose: 'demonstrando', target: () => q('.lesson-grid .lesson-card') || q('.lesson-grid'), text: 'Escolha uma abertura, jogue os lances no tabuleiro e eu explico a ideia de cada um. Errou? Eu corrijo com toda a paciência que eu… tento ter.' },
    { go: 'lessons', pose: 'dica', target: () => q('.lesson-controls') || q('.chips'), text: 'Dá pra estudar de brancas ou de pretas e filtrar por aberturas e defesas. Dica de campeão: aprenda os dois lados. Eu aprendi antes de aprender a andar.' },
    { go: 'challenges', pose: 'preste-atencao', target: nav('challenges'), text: '<b>Desafios:</b> 600 mil problemas táticos reais, do iniciante ao nível mestre. Em cada um tem um lance brilhante escondido. Ache antes que eu ache. Spoiler: eu já achei.' },
    { go: 'challenges', pose: 'explicando', target: () => q('.puzzle-cta') || q('.feature-stats'), text: 'Os desafios têm um rating só deles. Acertou de primeira, sobe. Pediu dica ou viu a solução, não sobe. Simples. Justo. Como eu.' },
    { go: 'challenges', pose: 'dica', target: () => q('.filter-row'), text: 'Filtre por nível e por tema: mate em 1, garfo, cravada, sacrifício… Escolha o seu veneno.' },
    { go: 'play', pose: 'apontando', target: nav('play'), text: '<b>Encontre um desafiante</b>: partidas avulsas, sem relógio, contra quem você já venceu no Modo História. Bom pra treinar aquela revanche.' },
    { go: 'play', pose: 'explicando', target: () => q('.bot-card'), text: 'No começo os 22 estão trancados com cadeado. Cada vitória no Modo História libera um aqui. O último da fila? Eu. Boa sorte. Vai precisar.' },
    { go: 'play', pose: 'aprovando', target: () => q('.bots-prog'), text: 'Cada vitória vale até <b>3 estrelas</b>: 3 sem dica e sem voltar lance, 2 se voltou lance, 1 se pediu dica. Eu sempre levo 3. Só comentando.' },
    { go: 'play', pose: 'alerta', text: 'Atenção: durante a partida o desafiante reage a cada lance, com carinha e tudo. Se um dia você me vir com cara de raiva… foi o reflexo da tela. Eu nunca fico com raiva.' },
    { go: 'review', pose: 'pensando', target: nav('review'), text: '<b>Revisão:</b> cole o PGN de qualquer partida, até das que você jogou em outros sites, e o Stockfish analisa lance por lance. Precisão, brilhantes… e até lance <b>capivarada</b>. Fiquei orgulhoso dessa.' },
    { go: 'analyze', pose: 'demonstrando', target: nav('analyze'), text: '<b>Analisar posição:</b> monte qualquer posição, importe PGN, FEN ou um print do tabuleiro, e veja a barra de avaliação e a dica do nível que você escolher. É um laboratório. Use com moderação.' },
    { go: 'settings', pose: 'explicando', target: nav('settings'), text: 'Por último, as <b>Configurações</b>: aqui você deixa o DeepChess com a sua cara. Eu deixaria com a minha, mas aí ninguém aguentaria tanta beleza.' },
    { go: 'settings', pose: 'aprovando', target: block('Personagem'), text: 'Enjoou do seu personagem? Aqui você troca quantas vezes quiser. Seu rating e seu progresso continuam iguais. Tem até um personagem secreto por aí… mas isso eu não conto.' },
    { go: 'settings', pose: 'apontando', target: block('Cores do tabuleiro'), text: 'Cores do tabuleiro: azul-marinho, madeira, rosa, noite… ou monte a sua com as cores que quiser. A pré-visualização mostra na hora.' },
    { go: 'settings', pose: 'surpreso', target: block('Modelo das peças'), text: '<b>Vinte e dois</b> kits de peças! Clube Clássico, gatos, capivaras, corujas, mecha, frevo de Recife… Até eu fiquei surpreso, e eu nunca fico surpreso.' },
    { go: 'settings', pose: 'dica', target: block('Aparência do site'), text: 'Tema claro, escuro ou seguindo o seu aparelho. De noite o céu fica estrelado. Fui eu que pedi. Mentira. Mas combinou comigo.' },
    { go: 'settings', pose: 'preste-atencao', target: () => q('#fx-music'), text: 'Som e música: volume da trilha, volume dos efeitos, troca de faixa, som das peças e o botão de silenciar tudo. A trilha é ótima, mas eu entendo se você precisar de silêncio pra se concentrar contra mim.' },
    { go: 'settings', pose: 'alerta', target: block('Dados deste dispositivo'), text: 'Com a sua conta, o progresso vai junto pra qualquer aparelho. Mesmo assim, aqui dá pra fazer um <b>backup</b>. Perder o progresso é pior do que perder pra mim. Quase.' },
    { go: 'home', pose: 'encerrando', text: 'Pronto. Agora você conhece o melhor site de xadrez que já existiu, e o melhor jogador também. Comece pelo <b>Modo História</b>: o Pingo já está te esperando no parque. Eu te espero no Coliseu. 😎', last: true }
  ];

  /* ---------- estrutura ---------- */
  let root, spot, charImg, bubble, txt, cnt, i = 0, open = false, typing = null, typingNodes = [], pendingStep = 0;
  function build() {
    root = document.createElement('div');
    root.id = 'tut'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Tutorial do DeepChess');
    root.innerHTML = `<div class="tut-block"></div><div class="tut-spot"></div>
      <div class="tut-char"><img alt="Cagnus Marlsen" src="${POSE('boas-vindas')}"></div>
      <div class="tut-bubble"><div class="tut-name">Cagnus Marlsen</div><div class="tut-text" aria-live="polite"></div>
        <div class="tut-ctl"><button class="tut-skip" data-tut="skip">Pular tutorial</button><span class="tut-count"></span>
        <button data-tut="prev" aria-label="Voltar">◀</button><button class="pri" data-tut="next">Próximo ▶</button></div></div>`;
    document.body.appendChild(root);
    spot = root.querySelector('.tut-spot'); charImg = root.querySelector('.tut-char img'); bubble = root.querySelector('.tut-bubble');
    txt = root.querySelector('.tut-text'); cnt = root.querySelector('.tut-count');
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-tut]');
      if (!b) { if (typing) finishTyping(); return; }
      const a = b.dataset.tut;
      if (a === 'next') next(); else if (a === 'prev') prev(); else if (a === 'skip') close(true);
    });
    POSES.forEach(p => { const im = new Image(); im.src = POSE(p); });
  }
  const goTo = name => { try { if (window.XadrezFeature && XadrezFeature.screen !== name) XadrezFeature.go(name); } catch (_) {} };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function findTarget(fn) { if (!fn) return null; for (let k = 0; k < 25; k++) { const el = fn(); if (el) return el; await wait(80); } return null; }

  function typeText(html) {
    finishTyping(true);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    txt.innerHTML = html;
    if (reduce) return;
    // revela o texto aos poucos, mantendo as tags (<b>) intactas
    const nodes = []; const walk = n => n.childNodes.forEach(c => c.nodeType === 3 ? nodes.push([c, c.textContent]) : walk(c)); walk(txt);
    nodes.forEach(([n]) => { n.textContent = ''; });
    let ni = 0, ci = 0;
    typing = setInterval(() => {
      for (let s = 0; s < 2; s++) {
        if (ni >= nodes.length) { finishTyping(); return; }
        const [n, full] = nodes[ni]; n.textContent = full.slice(0, ++ci);
        if (ci >= full.length) { ni++; ci = 0; }
      }
    }, 16);
    typingNodes = nodes;
  }
  function finishTyping(silent) {
    if (!typing) return;
    clearInterval(typing); typingNodes.forEach(([n, full]) => { n.textContent = full; }); typingNodes = []; typing = null;
  }

  const rectOf = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

  async function show(n) {
    const my = ++pendingStep;
    i = Math.max(0, Math.min(STEPS.length - 1, n)); const st = STEPS[i];
    root.classList.add('busy');
    if (st.go) { goTo(st.go); await wait(260); }
    if (my !== pendingStep) return;
    const el = await findTarget(st.target);
    if (my !== pendingStep) return;
    const vw = innerWidth, vh = innerHeight, m = mob();
    const navH = m ? ((document.getElementById('appnav') || {}).offsetHeight || 0) : 0;
    // rola a área destacada para o alto da tela, longe do Cagnus e do balão
    if (el && !(m && el.closest('#appnav')) && getComputedStyle(el).position !== 'fixed') {
      const r = el.getBoundingClientRect(); const top = m ? 70 : 96;
      window.scrollTo({ top: Math.max(0, r.top + scrollY - top), behavior: 'instant' });
    } else if (!el) window.scrollTo({ top: 0, behavior: 'instant' });
    await wait(40);
    if (my !== pendingStep) return;
    // balão
    bubble.classList.toggle('mob', m);
    const bh = bubble.offsetHeight || 180;
    const bottomBase = m ? (navH + 10) : 18;
    // destaque (áreas muito altas são recortadas no topo para sobrar espaço ao Cagnus e ao balão)
    let tr = null;
    if (el) {
      const r = rectOf(el), pad = 8;
      const inNav = !!el.closest('#appnav');
      const maxB = inNav ? vh : (m ? vh - bottomBase - bh - 130 : vh * 0.6);
      tr = { l: r.l - pad, t: r.t - pad, r: r.r + pad, b: Math.min(r.b + pad, Math.max(r.t + 60, maxB)) };
      Object.assign(spot.style, { left: tr.l + 'px', top: tr.t + 'px', width: (tr.r - tr.l) + 'px', height: (tr.b - tr.t) + 'px', opacity: 1 });
      root.classList.remove('nospot');
    } else { root.classList.add('nospot'); spot.style.opacity = 0; }

    // personagem: lado e tamanho sem cobrir a área destacada
    let side = 'right', h = m ? Math.min(240, vh * 0.3) : Math.max(260, Math.min(460, vh * 0.52));
    const charBox = (sd, hh) => { const w = hh * 0.9375; const b = m ? bottomBase + bh - 26 : 0; return sd === 'right' ? { l: vw - w, r: vw, t: vh - b - hh, b: vh - b } : { l: 0, r: w, t: vh - b - hh, b: vh - b }; };
    if (tr && hit(charBox('right', h), tr)) {
      if (!m && !hit(charBox('left', h), tr)) side = 'left';
      else { const room = (m ? vh - bottomBase - bh + 26 : vh) - tr.b - 6; h = Math.max(0, Math.min(h, room)); }
    }
    root.dataset.side = side;
    const char = root.querySelector('.tut-char');
    char.style.height = h + 'px'; char.style.bottom = (m ? bottomBase + bh - 26 : 0) + 'px';
    char.classList.toggle('hidden', h < 110);
    if (!m) { const w = h * 0.9375; bubble.style.left = side === 'right' ? '' : Math.max(16, w - 30) + 'px'; bubble.style.right = side === 'right' ? Math.max(16, w - 30) + 'px' : ''; bubble.style.bottom = bottomBase + 'px'; }
    else { bubble.style.left = ''; bubble.style.right = ''; bubble.style.bottom = bottomBase + 'px'; }
    // se o balão (desktop) cobriria o destaque, sobe para o topo
    if (!m && tr) { const br = rectOf(bubble); if (hit(br, tr)) bubble.style.bottom = Math.max(18, vh - tr.t + 12) + 'px'; }
    // pose e texto
    if (!charImg.src.endsWith(POSE(st.pose))) { char.classList.remove('pop'); void char.offsetWidth; charImg.src = POSE(st.pose); char.classList.add('pop'); }
    typeText(st.text);
    cnt.textContent = `${i + 1}/${STEPS.length}`;
    root.querySelector('[data-tut="prev"]').disabled = i === 0;
    const nb = root.querySelector('[data-tut="next"]'); nb.textContent = st.last ? 'Bora jogar! ✔' : 'Próximo ▶';
    root.querySelector('.tut-skip').hidden = !!st.last;
    root.classList.remove('busy');
    nb.focus({ preventScroll: true });
  }
  function next() { if (typing) { finishTyping(); return; } if (STEPS[i].last) return close(true); show(i + 1); }
  function prev() { if (i > 0) show(i - 1); }
  function onKey(e) {
    if (!open) return;
    if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
  }
  let resizeT = 0;
  const onResize = () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (open) show(i); }, 150); };
  function start() {
    if (open) return;
    if (!root) build();
    open = true; root.hidden = false; document.documentElement.classList.add('tut-open');
    addEventListener('keydown', onKey, true); addEventListener('resize', onResize);
    show(0);
  }
  function close(done) {
    open = false; pendingStep++; finishTyping(); if (root) root.hidden = true;
    document.documentElement.classList.remove('tut-open');
    removeEventListener('keydown', onKey, true); removeEventListener('resize', onResize);
    if (done) { try { localStorage.setItem(KEY, '1'); } catch (_) {} }
    goTo('home'); window.scrollTo({ top: 0, behavior: 'instant' });
    try { if (window.DeepchessProfile) DeepchessProfile.after(); } catch (_) {}
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fx="tutorial"]'); if (b) { e.preventDefault(); e.stopPropagation(); start(); } }, true);
  window.DeepchessTutorial = { start, close, get step() { return i; }, get open() { return open; }, STEPS };
  // espera a abertura animada terminar antes de começar
  const introOn = () => /deepchess-(intro-active|intro-pending|video-active)/.test(document.documentElement.className);
  const boot = () => { let seen = null; try { seen = localStorage.getItem(KEY); } catch (_) { seen = '1'; } if (seen) return; const go = () => introOn() ? setTimeout(go, 150) : setTimeout(start, 350); go(); };
  if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
})();
