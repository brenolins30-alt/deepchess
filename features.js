/* Professor de Xadrez — recursos do site (início, aulas, desafios, configurações, navegação).
   Este arquivo roda depois do script principal (index.html) e usa seus globais: mode, gA, gP, render, play, fin… */
(() => {
  'use strict';
  const main = document.querySelector('main');
  const featureView = document.getElementById('feature-view');
  const STORAGE_KEY = 'xadrezpro_features_v1';
  const LESSONS = window.XADREZ_LESSONS || [];
  const byId = id => document.getElementById(id);

  /* ------------------------------------------------------------------ estado salvo */
  const DEFAULTS = {
    history: [],
    lessons: { completed: 0, moves: 0, completedIds: [], sides: {} },
    puzzles: { solved: 0, attempts: 0, rating: 800, streak: 0, bestStreak: 0, solvedIds: [], rated: [] },
    preferences: { board: 'navy', pieces: 'clube-classico', theme: 'system', sound: true, moveSound: 'wood', muteAll: false, music: true, musicVol: 70, sfxVol: 85, prefsVersion: 5, coords: true, legal: true, customLight: '#eef1f8', customDark: '#3d5199', levels: { a: 6, p: 1 } }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const PIECE_SETS = {
    'clube-classico': ['Clube Clássico', 'Clássico'],
    'bosque-dos-ventos': ['Bosque dos Ventos', 'Fantasia pastoral'],
    'dojo-celeste': ['Dojo Celeste', 'Anime'],
    'magia-lunar': ['Magia Lunar', 'Anime'],
    'mecha-90': ['Mecha 90', 'Anime'],
    'guilda-dos-dados': ['Guilda dos Dados', 'RPG'],
    'bit-arcade': ['Bit Arcade', 'Games'],
    'orbita-zero': ['Órbita Zero', 'Ficção científica'],
    'terminal-neon': ['Terminal Neon', 'Tecnologia'],
    'jazz-da-madrugada': ['Jazz da Madrugada', 'Música'],
    'disco-de-vinil': ['Disco de Vinil', 'Música'],
    'rock-de-garagem': ['Rock de Garagem', 'Música'],
    'cinema-de-bolso': ['Cinema de Bolso', 'Cultura pop'],
    'quadrinhos-pop': ['Quadrinhos Pop', 'Cultura pop'],
    'fantasmas-de-fliperama': ['Fantasmas de Fliperama', 'Cultura pop'],
    'clube-dos-gatos': ['Clube dos Gatos', 'Animais'],
    'capivaras-da-lagoa': ['Capivaras da Lagoa', 'Animais'],
    'corujas-do-bosque': ['Corujas do Bosque', 'Animais'],
    'recife-de-coral': ['Recife de Coral', 'Oceano'],
    'frevo-de-recife': ['Frevo de Recife', 'Cultura brasileira'],
    'cafe-de-tabuleiro': ['Café de Tabuleiro', 'Comida'],
    'horta-encantada': ['Horta Encantada', 'Natureza']
  };
  const readState = () => {
    let stored = {};
    try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { stored = {}; }
    const s = { ...clone(DEFAULTS), ...stored };
    s.history = Array.isArray(stored.history) ? stored.history : [];
    s.lessons = { ...DEFAULTS.lessons, ...(stored.lessons || {}) };
    s.lessons.sides = s.lessons.sides && typeof s.lessons.sides === 'object' ? s.lessons.sides : {};
    s.puzzles = { ...DEFAULTS.puzzles, ...(stored.puzzles || {}) };
    s.puzzles.rated = Array.isArray(s.puzzles.rated) ? s.puzzles.rated : [];
    s.preferences = { ...DEFAULTS.preferences, ...(stored.preferences || {}) };
    s.preferences.levels = { ...DEFAULTS.preferences.levels, ...(s.preferences.levels || {}) };
    // versão 2: o tabuleiro padrão passou a ser azul-marinho (quem nunca trocou o verde antigo recebe o novo)
    if (!(stored.preferences && stored.preferences.prefsVersion >= 2)) { if (s.preferences.board === 'green') s.preferences.board = 'navy'; }
    // versão 3: os conjuntos antigos saíram; quem usava um deles passa para o Clube dos Gatos
    if (!(stored.preferences && stored.preferences.prefsVersion >= 3)) s.preferences.pieces = 'clube-dos-gatos';
    // versão 4: o padrão passou a ser o Clube Clássico (quem estava no padrão anterior, Clube dos Gatos, muda junto)
    if (!(stored.preferences && stored.preferences.prefsVersion >= 4) && s.preferences.pieces === 'clube-dos-gatos') s.preferences.pieces = 'clube-classico';
    if (!PIECE_SETS[s.preferences.pieces]) s.preferences.pieces = 'clube-classico';
    // versão 5: música começava baixa demais; quem estava no padrão antigo sobe para o novo
    if (!(stored.preferences && stored.preferences.prefsVersion >= 5)) { if (s.preferences.musicVol === 45) s.preferences.musicVol = 70; if (s.preferences.sfxVol === 80) s.preferences.sfxVol = 85; s.preferences.muteAll = false; }
    s.preferences.prefsVersion = 5;
    return s;
  };
  const state = readState();
  const persist = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const coreRating = () => (typeof P !== 'undefined' && P) ? P : { rating: 400, games: 0, w: 0, d: 0, l: 0 };
  const curMode = () => (typeof mode === 'string' ? mode : 'a');

  /* ------------------------------------------------------------------ aparência */
  const BOARDS = {
    navy: ['Azul-marinho', '#eef1f8', '#3d5199'],
    green: ['Verde clássico', '#eeeed2', '#769656'],
    blue: ['Azul', '#dee3e6', '#8ca2ad'],
    wood: ['Madeira', '#f0d9b5', '#b58863'],
    brown: ['Nogueira', '#e8d5b5', '#9b6b43'],
    violet: ['Violeta', '#e7e0ef', '#8873a5'],
    rose: ['Rosa', '#f6e4e4', '#c98189'],
    coral: ['Coral', '#fbe4cc', '#df8a5f'],
    teal: ['Água', '#e1f0ec', '#4f9a8f'],
    mono: ['Cinza', '#e8e8e8', '#7a7a7a'],
    night: ['Noite', '#a7afbb', '#4d5665']
  };
  const THEMES = [['system', 'Seguir dispositivo'], ['light', 'Claro'], ['dark', 'Escuro']];
  const MOVE_SOUNDS = [['wood', 'Madeira', 'Peça pousando no tabuleiro'], ['hard', 'Madeira forte', 'Batida mais firme'], ['digital', 'Digital', 'Toque suave de interface']];
  const moveSoundId = () => MOVE_SOUNDS.some(m => m[0] === state.preferences.moveSound) ? state.preferences.moveSound : 'wood';
  /* ------------------------------------------------------------------ música */
  // menu: The Box primeiro e depois as outras em sequência; batalha: 3 faixas em ordem aleatória
  const TRACKS = [
    ['renser-the-box', 'The Box', 'Renser'], ['samurai-royal-f-to-west-4', 'F to West 4', 'Samurai Royal'],
    ['benno-eden-ladin-cookie', 'Cookie', 'Benno Eden Ladin'], ['novembers-come-over', 'Come Over', 'Novembers'],
    ['aves-level-up', 'Level Up', 'Aves'], ['danny-shields-just-landed', 'Just Landed', 'Danny Shields'],
    ['amit-dagan-snailbit', 'Snailbit', 'Amit Dagan'], ['tunki-mr-pixel', 'Mr Pixel', 'Tunki']];
  const BATTLE = [
    ['batalha-bach-minueto-em-sol', 'Minuet in G Major', 'Kashido · J. S. Bach'],
    ['batalha-tchaikovsky-lago-dos-cisnes', 'Swan Lake Theme', 'Kashido · Tchaikovsky'],
    ['batalha-chopin-preludio-op28-n4', 'Prelude Op. 28 No. 4', 'Kashido · Chopin']];
  const shuffled = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const music = { ctx: 'menu', touched: false, started: false,
    menu: { el: null, i: 0, list: TRACKS, fails: 0, order: [], pos: 0 },
    battle: { el: null, i: 0, list: BATTLE, fails: 0, order: [], pos: 0 } };
  const cur = () => music[music.ctx];
  const musicVolume = () => { const p = state.preferences; return p.muteAll || !p.music ? 0 : Math.pow(Math.max(0, Math.min(100, +p.musicVol || 0)) / 100, 1.5); };
  function nextIndex(pl) {
    // menu e batalha: ordem aleatória, sem repetir até tocar todas
    if (++pl.pos >= pl.order.length) { let o = shuffled(pl.list.length); if (o[0] === pl.i && o.length > 1) o.push(o.shift()); pl.order = o; pl.pos = 0; }
    return pl.order[pl.pos];
  }
  function playerEl(pl) {
    if (pl.el) return pl.el;
    const a = new Audio(); a.preload = 'auto';
    a.addEventListener('ended', () => playIn(pl, nextIndex(pl)));
    a.addEventListener('playing', () => { pl.fails = 0; });
    a.addEventListener('error', () => { if (++pl.fails < pl.list.length) setTimeout(() => playIn(pl, nextIndex(pl)), 400); });
    return (pl.el = a);
  }
  function playIn(pl, i) {
    pl.i = i; const a = playerEl(pl);
    a.src = 'music/' + pl.list[i][0] + '.mp3'; a.volume = musicVolume(); a.dataset.loaded = '1';
    music.started = true;
    if (pl === cur() && a.volume > 0) a.play().catch(() => {});
    if (screen === 'settings') renderNowPlaying();
  }
  function setContext(ctx) {
    if (ctx === music.ctx) return;
    const from = cur(); if (from.el) from.el.pause();
    music.ctx = ctx; const pl = cur();
    if (ctx === 'battle') {
      // a primeira faixa da batalha já foi sorteada e baixada antes (prepareBattle): começa na hora
      if (!pl.order.length) pl.order = shuffled(BATTLE.length);
      pl.pos = 0; const first = pl.order[0];
      if (pl.el && pl.el.dataset.ready === String(first)) { pl.i = first; pl.el.currentTime = 0; pl.el.volume = musicVolume(); music.started = true; if (pl.el.volume > 0) pl.el.play().catch(() => {}); }
      else playIn(pl, first);
      pl.el.dataset.ready = '';
      return;
    }
    // volta ao menu de onde parou
    setTimeout(prepareBattle, 1500);
    if (pl.el && pl.el.dataset.loaded) { pl.el.volume = musicVolume(); if (pl.el.volume > 0) pl.el.play().catch(() => {}); }
    else if (music.touched || music.started) playIn(pl, pl.i);
  }
  // sorteia e pré-carrega a primeira faixa da próxima batalha, sem tocar
  function prepareBattle() {
    const pl = music.battle; if (music.ctx === 'battle' || (pl.el && pl.el.dataset.ready)) return;
    pl.order = shuffled(BATTLE.length); const a = playerEl(pl);
    a.preload = 'auto'; a.src = 'music/' + BATTLE[pl.order[0]][0] + '.mp3'; a.dataset.ready = String(pl.order[0]); a.dataset.loaded = '1'; a.load();
  }
  const battleNow = () => { try { return (screen === 'core' && curMode() === 'p' && !!active) || (screen === 'friends' && !!(window.DCOnline && window.DCOnline.playing())); } catch (_) { return false; } };
  function syncMusic() {
    const v = musicVolume(), pl = cur();
    ['menu', 'battle'].forEach(k => { if (music[k].el) music[k].el.volume = v; });
    // durante o vídeo da abertura a música do site fica parada: o vídeo já tem a trilha dele
    const video = document.documentElement.classList.contains('deepchess-video-active');
    if (!pl.el) { if (v > 0 && music.touched && !video) playIn(pl, pl.i); return; }
    if (v === 0 || video) pl.el.pause(); else if (pl.el.paused && music.started) pl.el.play().catch(() => {});
  }
  // tenta tocar assim que o site abre; se o navegador bloquear o autoplay, tenta de novo a cada toque/clique/tecla
  function kickMusic() {
    music.touched = true;
    if (document.documentElement.classList.contains('deepchess-video-active')) return; // o vídeo de abertura tem a própria música
    if (musicVolume() <= 0) return;
    const pl = cur();
    if (!pl.el || !pl.el.dataset.loaded) { playIn(pl, pl === music.menu && !introOn() ? randomMenu() : pl.i); return; }
    if (pl.el.paused) pl.el.play().catch(() => {});
  }
  // som dos botões: "especial" na escolha de personagem, clique comum nos demais
  // (arquivos e volume em deepchess-video-intro.js → window.dcClickSound)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button,[role="button"],.bot-card');
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    if (b.closest('#bd,#dc-video,.deepchess-intro') || b.matches('#bSn,[data-fx="set-move-sound"],[data-fx="music-track"],[data-a="snd"]')) return;
    try { window.dcClickSound && window.dcClickSound(b.matches('[data-c="choose"],[data-c="pick"]') ? 'special' : 'menu'); } catch (_) {}
  }, true);
  // botão "Desligar som" da abertura
  addEventListener('deepchess:mute', e => { state.preferences.muteAll = e && e.detail ? !!e.detail.muted : true; persist(); applyPreferences(); if (screen === 'settings') renderFeature(); });
  const unlockEvents = ['pointerdown', 'mousedown', 'click', 'touchend', 'keydown'];
  const onGesture = () => { kickMusic(); setTimeout(() => { const pl = cur(); if (pl.el && !pl.el.paused) unlockEvents.forEach(ev => removeEventListener(ev, onGesture, true)); }, 300); };
  unlockEvents.forEach(ev => addEventListener(ev, onGesture, { capture: true, passive: true }));
  setTimeout(prepareBattle, 2500);
  // a música do menu já começa durante a abertura
  const introOn = () => /deepchess-intro-(active|pending)/.test(document.documentElement.className);
  const videoOn = () => document.documentElement.classList.contains('deepchess-video-active');
  // menu: na abertura da logo toca The Box (como sempre); quando o jogo começa de fato, as faixas do menu vão em ordem aleatória
  const randomMenu = () => { const pl = music.menu; pl.order = shuffled(TRACKS.length); pl.pos = 0; return pl.order[0]; };
  let introTrack = false;
  const firstMusic = () => { if (videoOn()) return setTimeout(firstMusic, 200); if (battleNow()) music.ctx = 'battle';
    if (musicVolume() > 0) { if (music.ctx === 'battle') playIn(cur(), (music.battle.order = shuffled(BATTLE.length))[0]); else { introTrack = introOn(); playIn(cur(), introTrack ? 0 : randomMenu()); } } };
  new MutationObserver(() => {
    if (!introTrack || introOn() || videoOn()) return;
    introTrack = false;
    const k = randomMenu();
    // se o sorteio cair na mesma faixa que já está tocando, ela continua sem recomeçar
    if (music.ctx === 'menu' && musicVolume() > 0 && k !== music.menu.i) playIn(music.menu, k);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  setTimeout(firstMusic, 0);
  function renderNowPlaying() {
    const box = byId('fx-music'); if (!box) return;
    box.querySelectorAll('[data-fx="music-track"]').forEach(b => { const on = b.dataset.list === music.ctx && +b.dataset.i === cur().i && music.started; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); });
    const t = cur().list[cur().i], now = box.querySelector('.now-playing');
    if (now) now.textContent = `Tocando: ${t[1]} · ${t[2]}`;
  }
  const trackBtn = (list, k, [, title, artist], i, extra = '') => `<button class="swatch track ${music.started && music.ctx === k && cur().i === i ? 'selected' : ''}" data-fx="music-track" data-list="${k}" data-i="${i}" role="listitem"><span class="track-n">${i + 1}</span><span><b>${title}</b><small>${artist}${extra}</small></span></button>`;
  const rangeRow = (key, title, extra = '') => `<label class="range-row"><span><b>${title}</b><output data-out="${key}">${state.preferences[key]}%</output></span><input type="range" min="0" max="100" step="5" value="${state.preferences[key]}" data-fx-range="${key}" ${extra}></label>`;
  function previewMoveSound() { try { const k = msKey; msLoad(k).then(() => { try { snd('move', true); } catch (_) {} }); } catch (_) {} }
  const customBoard = () => ({ light: state.preferences.customLight, dark: state.preferences.customDark });
  const boardColors = () => state.preferences.board === 'custom' ? [customBoard().light, customBoard().dark] : (BOARDS[state.preferences.board] || BOARDS.green).slice(1);

  // alto-falante vintage (contorno grafite, cone turquesa); desligado mostra um X no lugar das ondas
  const speakerIcon = on => `<svg class="spk" viewBox="0 0 64 64" width="26" height="26" aria-hidden="true" fill="none" stroke="#3d4548" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="24" width="12" height="16" rx="4" fill="#fff"/><path d="M23 24 L37 13.5 Q41 11 41 15.5 V48.5 Q41 53 37 50.5 L23 40 Z" fill="#14cfcf"/>${on ? '<path d="M47 27.5a6.5 6.5 0 0 1 0 9"/><path d="M51.5 22.5a13 13 0 0 1 0 19"/><path d="M56 17.5a20 20 0 0 1 0 29"/>' : '<path d="M48 25 L58 39M58 25 L48 39"/>'}</svg>`;
  function applyPreferences() {
    const p = state.preferences, root = document.documentElement, body = document.body;
    const [light, dark] = boardColors();
    root.style.setProperty('--sq-light', light);
    root.style.setProperty('--sq-dark', dark);
    body.dataset.board = p.board;
    body.dataset.pieces = p.pieces;
    body.dataset.coords = p.coords ? '1' : '0';
    body.dataset.legal = p.legal ? '1' : '0';
    if (p.theme === 'system') root.removeAttribute('data-theme'); else root.dataset.theme = p.theme;
    try { snOn = !!p.sound && !p.muteAll; SFXV = Math.max(0, Math.min(1, (+p.sfxVol || 0) / 100)); } catch (_) {}
    try { msKey = moveSoundId(); } catch (_) {}
    const snd = byId('bSn');
    if (snd) { snd.innerHTML = speakerIcon(!p.muteAll); snd.title = p.muteAll ? 'Ligar o som' : 'Silenciar tudo'; snd.setAttribute('aria-pressed', String(!p.muteAll)); }
    try { syncMusic(); } catch (_) {}
  }

  /* ------------------------------------------------------------------ ícones e menu */
  const ico = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    home: ico('<path d="M4 11.5 12 4l8 7.5V20h-5.2v-5.6H9.2V20H4z"/>'),
    lessons: ico('<path d="M12 6.6C10.4 5.2 8 4.6 4 4.6v12.9c4 0 6.4.6 8 2 1.6-1.4 4-2 8-2V4.6c-4 0-6.4.6-8 2z"/><path d="M12 6.6v12.9"/>'),
    challenges: ico('<path d="M13.2 2.5 5 13.5h6l-1 8 8.2-11h-6z"/>'),
    play: ico('<circle cx="12" cy="6.6" r="3"/><path d="M9.2 12.5c-1.7 1.4-2.4 4-2.4 7.2h10.4c0-3.2-.7-5.8-2.4-7.2M6 21h12"/>'),
    review: ico('<path d="M5 20V11M12 20V4M19 20v-6.5"/>'),
    analyze: ico('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.7 4.7"/>'),
    friends: ico('<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.4"/><path d="M3 19.5c0-3.2 2.4-5.5 5.5-5.5s5.5 2.3 5.5 5.5M14.5 14.3c.6-.2 1.3-.3 2-.3 2.6 0 4.5 1.9 4.5 4.6"/>'),
    story: ico('<path d="M5 4.5h9.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9.5M9 8h5M9 11h3"/>'),
    gear: ico('<circle cx="12" cy="12" r="3.1"/><path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3M5.4 5.4l2.1 2.1M16.5 16.5l2.1 2.1M18.6 5.4l-2.1 2.1M7.5 16.5l-2.1 2.1"/>')
  };
  const NAV = [
    ['friends', 'Online', 'Online'],
    ['story', 'Modo História', 'História'],
    ['lessons', 'Aulas', 'Aulas'],
    ['challenges', 'Desafios', 'Desafios'],
    ['play', 'Encontre um desafiante', 'Batalhar'],
    ['review', 'Revisão', 'Revisão'],
    ['analyze', 'Analisar posição', 'Analisar']
  ];
  const ROUTES = { home: 'inicio', lessons: 'aulas', challenges: 'desafios', play: 'jogar', review: 'revisao', analyze: 'analise', settings: 'config', friends: 'online', story: 'historia' };

  function buildChrome() {
    const nav = byId('appnav');
    if (nav) {
      nav.innerHTML = `<button class="nav-home" data-fx="nav-home" data-nav="home">${ICON.home}<span>Início</span></button>
        <div class="nav-modes">${NAV.map(([id, long, short]) => `<button data-fx="nav-${id}" data-nav="${id}"${id === 'friends' ? ' class="nav-online"' : ''}>${ICON[id]}<span class="lbl-long">${long}</span><span class="lbl-short">${short}</span></button>`).join('')}</div>
        <button class="nav-settings" data-fx="nav-settings" data-nav="settings" title="Configurações">${ICON.gear}<span>Configurações</span></button>`;
    }
    const hr = document.querySelector('header .hr');
    if (hr && !hr.querySelector('.hdr-btn')) {
      hr.insertAdjacentHTML('afterbegin', `<button class="hdr-btn" data-fx="nav-home" data-nav="home" aria-label="Início" title="Início">${ICON.home}</button><button class="hdr-btn" data-fx="nav-settings" data-nav="settings" aria-label="Configurações" title="Configurações">${ICON.gear}</button>`);
    }
    const logo = document.querySelector('.logo');
    if (logo) { logo.dataset.fx = 'nav-home'; logo.setAttribute('role', 'link'); logo.tabIndex = 0; logo.style.cursor = 'pointer'; }
  }

  let screen = 'home';
  let lastScreen = 'home';
  const navOf = () => screen === 'core' ? ({ p: 'play', r: 'review', a: 'analyze' }[curMode()] || 'analyze') : screen === 'lesson' ? 'lessons' : screen === 'puzzle' ? 'challenges' : screen;
  function updateNav() {
    const active = navOf();
    document.querySelectorAll('#appnav [data-nav], header .hdr-btn[data-nav]').forEach(b => {
      const on = b.dataset.nav === active;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  function setScreen(name) {
    lastScreen = screen;
    screen = name;
    main.dataset.screen = name;
    main.dataset.mode = curMode();
    updateNav();
    try { setContext(battleNow() ? 'battle' : 'menu'); } catch (_) {}
  }
  const isTraining = () => screen === 'lesson' || screen === 'puzzle';

  /* ------------------------------------------------------------------ avisos rápidos */
  let toastTimer = 0;
  function toast(message) {
    let el = byId('fx-toast');
    if (!el) { el = document.createElement('div'); el.id = 'fx-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ------------------------------------------------------------------ avatar do professor */
  const PHOTO_URL = '/manus-storage/async-images/DDSF3FLgKl5zaURbc8iUQ2/image-1.webp';
  const photoFailed = () => { try { return sessionStorage.getItem('xp_photo_fail') === '1'; } catch (_) { return false; } };
  const teacherSvg = (size = 64) => (typeof avatar === 'function' ? avatar(6, size) : '<span style="font-size:' + size * .6 + 'px">👨‍🏫</span>');
  function teacherAvatar(cls = '') {
    const photo = ''; // o retrato agora vem dos avatares dos professores (assets/bots)
    return `<span class="teacher-avatar ${cls}"><span class="teacher-avatar-fallback" aria-hidden="true">${teacherSvg(96)}</span>${photo}</span>`;
  }
  function setupTeacherPortraits(root = featureView) {
    root.querySelectorAll('.teacher-avatar').forEach(avatarEl => {
      const image = avatarEl.querySelector('img');
      if (!image) return;
      const ok = () => avatarEl.classList.toggle('has-photo', image.naturalWidth > 0);
      const bad = () => { try { sessionStorage.setItem('xp_photo_fail', '1'); } catch (_) {} image.remove(); avatarEl.classList.remove('has-photo'); };
      if (image.complete) { if (image.naturalWidth > 0) ok(); else bad(); }
      else { image.addEventListener('load', ok, { once: true }); image.addEventListener('error', bad, { once: true }); }
    });
  }

  /* ------------------------------------------------------------------ janela de conclusão */
  let completionNotice = null;
  let completionFocusTarget = null;
  function renderCompletionNotice() {
    const n = completionNotice;
    const isPuzzle = n.type === 'puzzle';
    const title = isPuzzle ? 'Desafio concluído!' : 'Lição concluída!';
    let body = '', actions = '';
    if (isPuzzle) {
      body = n.clean
        ? `Muito bem! Você encontrou a combinação${n.delta ? ` e ganhou <b>+${n.delta}</b> de rating` : ''}.`
        : 'Você completou o desafio. Como houve erro ou ajuda, o rating não sobe nesta vez — tente o próximo!';
      actions = '<button class="pri" data-fx="dismiss-completion">Continuar</button><button data-fx="next-completion-puzzle">Próximo desafio</button>';
    } else {
      const lesson = LESSONS.find(l => l.id === n.lessonId);
      body = `Você percorreu a linha da aula <b>${esc(lesson ? lesson.t : '')}</b> de ${n.side === 'w' ? 'brancas' : 'pretas'}${n.errors ? ` com ${n.errors} ${n.errors === 1 ? 'tentativa errada' : 'tentativas erradas'}` : ' sem errar nenhum lance'}.`;
      actions = '<button class="pri" data-fx="dismiss-completion">Continuar</button><button data-fx="lesson-other-side">Praticar do outro lado</button><button data-fx="lesson-next">Próxima aula</button>';
    }
    return `<div class="completion-backdrop" data-completion-backdrop><section class="completion-dialog" role="dialog" aria-modal="true" aria-labelledby="completion-title" aria-describedby="completion-message" tabindex="-1"><span class="completion-mark" aria-hidden="true">✓</span><p class="eyebrow">Treino concluído</p><h2 id="completion-title">${title}</h2><p id="completion-message">${body}</p><div class="completion-actions">${actions}</div></section></div>`;
  }
  function showCompletion(notice) {
    completionFocusTarget = document.activeElement;
    completionNotice = notice;
    paintCompletion();
  }
  function paintCompletion() {
    document.querySelectorAll('.completion-backdrop').forEach(el => el.remove());
    if (!completionNotice) return;
    document.body.insertAdjacentHTML('beforeend', renderCompletionNotice());
    requestAnimationFrame(() => document.querySelector('.completion-dialog [data-fx="dismiss-completion"]')?.focus());
  }
  function dismissCompletion() {
    completionNotice = null;
    document.querySelectorAll('.completion-backdrop').forEach(el => el.remove());
    const target = completionFocusTarget;
    completionFocusTarget = null;
    if (target && target.isConnected) target.focus();
  }

  /* ------------------------------------------------------------------ histórico de partidas */
  function recordGame(score, reason, delta, before) {
    const game = typeof gP !== 'undefined' && gP ? gP : null;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const level = typeof CH !== 'undefined' && CH[lv] ? CH[lv].n : 'Professor';
    const tc = typeof TCS !== 'undefined' && typeof tcg === 'number' && TCS[tcg] ? TCS[tcg][0] : '';
    const mine = typeof me === 'string' ? me : 'w';
    let pgn = '';
    if (game) {
      try {
        const oppElo = typeof LV !== 'undefined' && LV[lv] ? String(LV[lv].r) : '';
        const now = new Date(), pad = n => String(n).padStart(2, '0');
        const result = score >= 1 ? (mine === 'w' ? '1-0' : '0-1') : score <= 0 ? (mine === 'w' ? '0-1' : '1-0') : '1/2-1/2';
        game.header('Event', 'Batalha contra desafiante', 'Site', 'DeepChess', 'Date', `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`,
          'White', mine === 'w' ? 'Você' : level, 'Black', mine === 'w' ? level : 'Você',
          'WhiteElo', mine === 'w' ? String(before) : oppElo, 'BlackElo', mine === 'w' ? oppElo : String(before), 'Result', result);
      } catch (_) {}
      pgn = game.pgn();
    }
    state.history.unshift({
      id, date: new Date().toISOString(), opponent: level, level: typeof LV !== 'undefined' && LV[lv] ? LV[lv].k : '',
      color: mine, result: score >= 1 ? 'win' : score <= 0 ? 'loss' : 'draw',
      reason: reason || '', ratingBefore: before, ratingAfter: coreRating().rating, ratingDelta: delta || 0,
      moves: game ? Math.ceil(game.history().length / 2) : 0, time: tc, pgn
    });
    state.history = state.history.slice(0, 100);
    persist();
  }

  /* ------------------------------------------------------------------ início */
  const RESULT = { win: ['Vitória', 'win'], loss: ['Derrota', 'loss'], draw: ['Empate', 'draw'] };
  function recentGamesHtml(limit = 6, withReview = true) {
    const rows = state.history.slice(0, limit);
    if (!rows.length) return '<div class="subtle-box">Seu histórico começa quando você termina uma batalha contra um desafiante. Ele fica salvo apenas neste navegador.</div>';
    return rows.map(game => {
      const [label, cls] = RESULT[game.result] || RESULT.draw;
      const date = game.date ? new Date(game.date).toLocaleDateString(({ en: 'en-US', es: 'es' })[window.DCI18N && DCI18N.lang] || 'pt-BR', { day: '2-digit', month: 'short' }) : '';
      const delta = Number(game.ratingDelta) || 0;
      return `<div class="history-row"><div class="history-main"><div class="history-title">${esc(game.opponent || 'Desafiante')} · ${game.color === 'w' ? 'de brancas' : 'de pretas'}</div><div class="history-meta">${esc(date)} · ${esc(game.moves || '?')} lances${game.time && game.time !== '∞' ? ' · ' + esc(game.time) : ''} · rating ${esc(game.ratingAfter ?? '')}${delta ? ` (${delta > 0 ? '+' : ''}${delta})` : ''}</div></div><div class="history-side"><span class="history-result ${cls}">${label}</span>${withReview && game.pgn ? `<button class="feature-link" data-fx="review-game" data-game-id="${esc(game.id)}">Revisar</button>` : ''}</div></div>`;
    }).join('');
  }
  function sparkline(values, w = 120, h = 34) {
    if (values.length < 2) return '';
    const min = Math.min(...values), max = Math.max(...values), span = Math.max(1, max - min);
    const pts = values.map((v, i) => [(i * (w - 4)) / (values.length - 1) + 2, h - 4 - ((v - min) / span) * (h - 8)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const last = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="currentColor"/></svg>`;
  }
  const nextLesson = () => { const done = new Set(state.lessons.completedIds || []); return LESSONS.find(l => !done.has(l.id)) || LESSONS[Math.floor(Math.random() * Math.max(1, LESSONS.length))]; };
  const heroBoard = () => {
    const rows = ['r.b.k...', '.pp..p.p', '..n.....', '....p...', '..B.P...', '.....N..', 'PPP..PPP', 'R.BQ.RK.'];
    // diorama 5x4 do canto direito: mostra peças do conjunto escolhido
    const cells = [];
    const view = rows.slice(2, 6).map(r => r.slice(2, 7));
    view.forEach((row, ri) => [...row].forEach((ch, ci) => {
      const dark = (ri + ci) % 2 === 1;
      const piece = ch === '.' ? '' : `<i class="pc ${ch === ch.toUpperCase() ? 'w' : 'b'}${ch.toLowerCase()}"></i>`;
      cells.push(`<div class="sq ${dark ? 'dk' : 'lt'}">${piece}</div>`);
    }));
    return `<div class="hero-board" aria-hidden="true">${cells.join('')}</div>`;
  };
  function renderHome() {
    const p = coreRating();
    const winRate = p.games ? Math.round(100 * p.w / p.games) : 0;
    const ratings = state.history.slice(0, 20).map(g => Number(g.ratingAfter)).filter(Number.isFinite).reverse();
    const lesson = nextLesson();
    const modeCards = [
      ['Aulas', 'lessons', 'Aprenda aberturas e defesas jogando, lance a lance.'],
      ['Desafios', 'challenges', 'Resolva táticas e suba seu rating tático.'],
      ['Encontre um desafiante', 'play', 'Vença cada desafiante para desbloquear o próximo.'],
      ['Revisão', 'review', 'Cole um PGN ou revise suas partidas recentes.'],
      ['Analisar posição', 'analyze', 'Monte uma posição e peça a dica do Stockfish.']
    ];
    // chamada da Arena online no topo do início (desenhada pelo online.js)
    let arena = ''; try { arena = window.DCOnline && window.DCOnline.arenaHtml ? window.DCOnline.arenaHtml() : ''; } catch (_) {}
    return `<section class="feature-page home-hero"><div class="hero-copy"><p class="eyebrow">Seu clube de xadrez</p><h1>Treine. Jogue. Evolua.</h1><p>Pratique táticas, aprenda aberturas jogando e acompanhe suas partidas, no seu ritmo.</p><div class="row hero-actions"><button class="pri" data-fx="nav-lessons">Continuar aprendendo</button><button data-fx="nav-challenges">Resolver um desafio</button></div></div>${heroBoard()}</section>${arena}
      <div class="feature-stats"><div class="feature-stat"><span class="stat-value">${esc(p.games)}</span><span class="stat-label">Partidas jogadas</span></div><div class="feature-stat"><span class="stat-value">${esc(p.w)}–${esc(p.d)}–${esc(p.l)}</span><span class="stat-label">Vitórias · empates · derrotas</span></div><div class="feature-stat"><span class="stat-value">${esc(p.rating)}</span><span class="stat-label">Rating nas batalhas · ${winRate}% vitórias</span>${sparkline(ratings)}</div><div class="feature-stat"><span class="stat-value">${esc(state.puzzles.rating)}</span><span class="stat-label">Rating de desafios · sequência ${esc(state.puzzles.streak || 0)}</span></div></div>
      <div class="home-columns"><section class="feature-section"><div class="section-heading"><h2>Partidas recentes</h2><button class="feature-link" data-fx="nav-play">Jogar agora</button></div><div class="game-history">${recentGamesHtml(6)}</div></section>
      <section class="feature-section"><div class="section-heading"><h2>Escolha seu próximo passo</h2></div>${lesson ? `<button class="next-lesson" data-fx="start-lesson" data-lesson-id="${esc(lesson.id)}" data-side="${esc(lesson.s)}"><span class="mode-icon">${ICON.lessons}</span><span><small>Aula sugerida</small><b>${esc(lesson.t)}</b><em>${esc(lesson.i)}</em></span></button>` : ''}<div class="home-mode-grid">${modeCards.map(([title, id, text]) => `<button class="home-mode" data-fx="nav-${id}"><span class="mode-icon" aria-hidden="true">${ICON[id]}</span><span><b>${title}</b>${text ? `<small>${text}</small>` : ""}</span></button>`).join('')}</div><div class="subtle-box progress-line">Aulas concluídas: <b>${esc(state.lessons.completed)}</b> · Desafios resolvidos: <b>${esc(state.puzzles.solved)}</b></div></section></div>
      ${window.DCCloud && DCCloud.me ? '' : `<p class="privacy-note">Seu histórico, rating, progresso e preferências ficam salvos neste navegador. Eles não são enviados nem sincronizados entre dispositivos — use Configurações → Dados para fazer backup.</p>`}`;
  }

  /* ------------------------------------------------------------------ configurações */
  const previewFen = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R';
  function previewBoardHtml() {
    const cells = [];
    previewFen.split('/').forEach((row, ri) => {
      let ci = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) { for (let k = 0; k < +ch; k++) { cells.push(`<div class="sq ${(ri + ci) % 2 ? 'dk' : 'lt'}"></div>`); ci++; } }
        else { cells.push(`<div class="sq ${(ri + ci) % 2 ? 'dk' : 'lt'}"><i class="pc ${ch === ch.toUpperCase() ? 'w' : 'b'}${ch.toLowerCase()}"></i></div>`); ci++; }
      }
    });
    return `<div class="pv-board" aria-hidden="true">${cells.join('')}</div>`;
  }
  const pieceThumb = id => `<span class="piece-preview" aria-hidden="true"><img src="pieces/${id}/wN.webp" alt="" width="48" height="48"><img src="pieces/${id}/bN.webp" alt="" width="48" height="48"></span>`;
  const toggleRow = (key, title, text) => `<label class="toggle-row"><span><b>${title}</b>${text ? `<small>${text}</small>` : ""}</span><input type="checkbox" role="switch" data-fx-toggle="${key}" ${state.preferences[key] ? 'checked' : ''}></label>`;
  function charBlock() {
    const P = window.DeepchessProfile, C = window.DeepchessCast;
    if (!P || !C || !P.complete()) return '';
    const me = P.read() || {}, c = C.CAST[me.char]; if (!c) return '';
    return `<div class="settings-block char-block"><h2>Personagem</h2><div class="char-row"><img src="${C.avatarUrl(me.char)}" alt="" width="72" height="72"><div><b>${esc(c.nome)}</b><small>${esc(c.tipo)}</small></div><button class="pri" data-fx="change-char">🎭 Trocar personagem</button></div><p class="muted">Pode trocar quantas vezes quiser. Seu rating e seu progresso continuam iguais.</p></div>`;
  }
  /* ------------------------------------------------------------------ Modo História */
  function renderStory() {
    const S = window.DCStory;
    if (!S) return '<section class="feature-page"><p>Carregando…</p></section>';
    const slugs = S.slugs, total = S.total(), cnt = S.count, nx = S.next();
    const idx = id => slugs.indexOf(id);
    const nxt = nx >= 0 ? S.info(nx) : null, nxArea = nx >= 0 ? S.areas.find(a => a.ids.includes(slugs[nx])) : null;
    const areas = S.areas.map((a, k) => {
      const ii = a.ids.map(idx), won = ii.filter(i => S.won(slugs[i])).length, open = S.avail(ii[0]), all = won === ii.length;
      const st = all ? 'won' : open ? 'open' : 'locked', label = all ? 'Vencida' : open ? 'Disponível' : 'Bloqueada';
      const prevArea = k > 0 ? S.areas[k - 1] : null, prevBoss = prevArea ? S.info(idx(prevArea.ids[prevArea.ids.length - 1])).n : '';
      const rows = ii.map(i => {
        const f = S.info(i), w = S.won(f.id), av = S.avail(i), cur = i === nx;
        const cls = w ? 'won' : av ? 'open' : 'locked', tag = w ? 'Vencido' : av ? 'Disponível' : 'Bloqueado';
        const inner = `<span class="st-av"><img src="${esc(f.img)}" alt="" width="64" height="64" loading="lazy">${av || w ? '' : '<i aria-hidden="true">🔒</i>'}</span><span class="st-nm"><b>${esc(f.n)}</b><small>${f.boss ? '≈' : ''}${f.r} · <span class="st-tag">${tag}</span></small></span>`;
        return av || w ? `<button class="st-bot ${cls}${cur ? ' cur' : ''}" data-a="sto" data-i="${i}" aria-label="${esc(f.n)}, ${tag}">${inner}</button>` : `<div class="st-bot ${cls}" aria-label="${esc(f.n)}, ${tag}">${inner}</div>`;
      }).join('');
      return `<section class="st-area ${st}" data-area="${a.id}"><div class="st-ahead"><span class="st-aico" aria-hidden="true">${a.ic}</span><div><p class="eyebrow"><span>Área ${k + 1}</span> · <span>${esc(a.e || '')}</span></p><h2>${esc(a.n)}</h2></div>${open || all ? `<button type="button" class="st-replay" data-a="stoint" data-r="${k}">▶ Ver abertura</button>` : ''}<span class="st-count">${won}/${ii.length}</span><span class="st-state">${label}</span></div>
        <p class="st-desc">${open || all ? esc(a.d) : `🔒 Vença ${esc(prevBoss)} para abrir esta área.`}</p><div class="st-bots">${rows}</div></section>`;
    }).join('');
    const pct = Math.round(cnt / Math.max(1, total) * 100);
    const cta = nxt ? `<button class="pri st-go" data-a="sto" data-i="${nx}"><img src="${esc(nxt.img)}" alt="" width="48" height="48"><span><small>Continuar história · ${esc(nxArea ? nxArea.n : '')}</small><b>${esc(nxt.n)} · ${nxt.boss ? '≈' : ''}${nxt.r}</b></span><span aria-hidden="true">▶</span></button>`
      : `<div class="st-done">🏆 Campanha concluída! Todos os desafiantes estão liberados em Encontre um desafiante. Pode rejogar qualquer partida da história.</div>`;
    return `<section class="feature-page story-page"><div class="st-hero"><div><p class="eyebrow">Modo História</p><h1>Rumo ao Mundial</h1>${S.done ? '<p class="st-champ">🏆 Campeão Mundial</p>' : ''}
      <p>Você sonha em ser o melhor jogador de xadrez do mundo. Do parque do bairro ao Mundial do Coliseu, vença cada desafiante para seguir na história e liberar a revanche em Encontre um desafiante.</p>
      <div class="st-total"><span>Desafiantes vencidos: <b>${cnt}/${total}</b></span><span class="st-bar" aria-hidden="true"><i style="width:${pct}%"></i></span></div></div>${cta}</div>${areas}</section>`;
  }
  function storyEnd() {
    if (document.getElementById('dc-story-end')) return;
    const box = document.createElement('div');
    box.id = 'dc-story-end';
    box.innerHTML = `<div class="dcn-card card" role="dialog" aria-modal="true" aria-labelledby="dse-t"><img class="dcn-cagnus" src="assets/cagnus/aprovando.webp" alt="" width="150" height="150">
      <p class="eyebrow">Modo História</p><h2 id="dse-t">Campanha concluída!</h2>
      <p>Você saiu do parque do bairro, passou pela biblioteca e pelo torneio universitário e venceu o Campeonato do Coliseu. Até o Cagnus Marlsen caiu.</p>
      <p>Agora os 22 desafiantes estão liberados em Encontre um desafiante. Quer revanche? É só escolher.</p>
      <div class="row dcn-act"><button data-se="close">Fechar</button><button class="pri" data-se="play">Encontre um desafiante ▶</button></div></div>`;
    document.body.appendChild(box);
    try { window.DCCloud && window.DCCloud.pushProgress && window.DCCloud.pushProgress(); } catch (_) {}
    box.addEventListener('click', e => { const b = e.target.closest('[data-se]'); if (!b && e.target !== box) return; box.remove(); if (b && b.dataset.se === 'play') go('play'); });
  }
  addEventListener('dc-story-end', storyEnd);

  function renderSettings() {
    const p = state.preferences;
    queueMicrotask(renderNowPlaying);
    const boardButtons = Object.entries(BOARDS).map(([id, [label, light, dark]]) => `<button class="swatch ${p.board === id ? 'selected' : ''}" data-fx="set-board" data-value="${id}" aria-pressed="${p.board === id}"><span class="swatch-pair"><i style="background:${light}"></i><i style="background:${dark}"></i></span>${label}</button>`).join('')
      + `<button class="swatch ${p.board === 'custom' ? 'selected' : ''}" data-fx="set-board" data-value="custom" aria-pressed="${p.board === 'custom'}"><span class="swatch-pair"><i style="background:${esc(p.customLight)}"></i><i style="background:${esc(p.customDark)}"></i></span>Personalizado</button>`;
    const pieceButtons = Object.entries(PIECE_SETS).map(([id, [label]]) => `<button class="swatch piece-swatch ${p.pieces === id ? 'selected' : ''}" data-fx="set-pieces" data-value="${id}" aria-pressed="${p.pieces === id}">${pieceThumb(id)}${label}</button>`).join('');
    return `<section class="feature-page settings-page"><p class="eyebrow">Personalização</p><h1>Configurações</h1><p>As escolhas abaixo ficam salvas neste navegador e valem para o tabuleiro de todos os modos.</p>
      <div class="settings-layout"><div class="settings-main">
        <div class="settings-block"><h2>Cores do tabuleiro</h2><div class="swatch-row">${boardButtons}</div><div class="custom-colors ${p.board === 'custom' ? 'on' : ''}"><label>Casas claras <input type="color" data-fx-color="customLight" value="${esc(p.customLight)}"></label><label>Casas escuras <input type="color" data-fx-color="customDark" value="${esc(p.customDark)}"></label></div></div>
        <div class="settings-block"><h2>Modelo das peças</h2><div class="swatch-row">${pieceButtons}</div></div>
        ${charBlock()}
        <div class="settings-block"><h2>Idioma · Language · Idioma</h2><div class="swatch-row" translate="no">${Object.entries((window.DCI18N && DCI18N.LANGS) || { pt: 'Português' }).map(([id, label]) => `<button class="swatch ${(window.DCI18N ? DCI18N.lang : 'pt') === id ? 'selected' : ''}" data-fx="set-lang" data-value="${id}" aria-pressed="${(window.DCI18N ? DCI18N.lang : 'pt') === id}">${{ pt: '🇧🇷', en: '🇺🇸', es: '🇪🇸' }[id] || ''} ${label}</button>`).join('')}</div></div>
        <div class="settings-block"><h2>Aparência do site</h2><div class="swatch-row">${THEMES.map(([id, label]) => `<button class="swatch ${p.theme === id ? 'selected' : ''}" data-fx="set-theme" data-value="${id}" aria-pressed="${p.theme === id}">${label}</button>`).join('')}</div></div>
        <div class="settings-block" id="fx-music"><h2>Som e música</h2>${toggleRow('muteAll', 'Silenciar tudo', 'Desliga música e efeitos de uma vez (o mesmo do alto-falante no topo).')}
          ${toggleRow('music', 'Música de fundo', '')}${rangeRow('musicVol', 'Volume da música')}
          <p class="track-head">Menu</p><div class="track-list" role="list">${TRACKS.map((t, i) => trackBtn(TRACKS, 'menu', t, i, i === 0 ? ' · principal' : '')).join('')}</div>
          <p class="track-head">Batalhas <small>(ordem aleatória durante as partidas)</small></p><div class="track-list" role="list">${BATTLE.map((t, i) => trackBtn(BATTLE, 'battle', t, i)).join('')}</div>
          <div class="music-ctl"><button data-fx="music-prev" aria-label="Faixa anterior">⏮</button><p class="now-playing"></p><button data-fx="music-next" aria-label="Próxima faixa">⏭</button></div>
          ${toggleRow('sound', 'Efeitos sonoros', 'Som das peças, captura, xeque e fim de partida.')}${rangeRow('sfxVol', 'Volume dos efeitos')}<div class="sound-pick"><div class="sound-pick-head"><b>Som das peças</b><small>Toque numa opção para ouvir e escolher o som dos lances.</small></div><div class="swatch-row">${MOVE_SOUNDS.map(([id, label, text]) => `<button class="swatch sound-swatch ${moveSoundId() === id ? 'selected' : ''}" data-fx="set-move-sound" data-value="${id}" aria-pressed="${moveSoundId() === id}">${ico('<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>')}<span><b>${label}</b><small>${text}</small></span></button>`).join('')}</div></div></div>
        <div class="settings-block"><h2>Tabuleiro</h2>${toggleRow('coords', 'Coordenadas', 'Letras e números nas bordas do tabuleiro.')}${toggleRow('legal', 'Pontos de lances legais', 'Mostra para onde a peça selecionada pode ir.')}</div>
      </div><aside class="settings-side"><div class="settings-block preview-block"><h2>Pré-visualização</h2>${previewBoardHtml()}</div></aside></div>
      <div class="settings-block"><h2>Dados deste dispositivo</h2><p>Rating, histórico, aulas e desafios ficam neste navegador. Faça um backup para levar para outro aparelho.</p><div class="row"><button data-fx="export-data">⬇ Exportar backup</button><button data-fx="import-data">⬆ Importar backup</button><button class="danger" data-fx="erase-data">Apagar meu progresso</button><input type="file" id="fx-import" accept="application/json,.json" hidden></div></div>
      <div class="settings-block credits"><h2>Sobre e créditos</h2><p>DeepChess é um projeto independente, sem vínculo com o Chess.com, a Lichess ou qualquer marca de xadrez. “Cagnus Marlsen” é um personagem fictício, feito de brincadeira: as falas e características são inventadas.</p><ul><li>Motor: <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">Stockfish.js</a> (GPLv3) e <a href="https://github.com/jhlywa/chess.js" target="_blank" rel="noopener">chess.js</a> (BSD-2).</li><li>Desafios: base aberta de problemas da <a href="https://database.lichess.org/#puzzles" target="_blank" rel="noopener">Lichess</a> (CC0), recorte de 600.000 problemas.</li><li>Peças: ${Object.values(PIECE_SETS).filter(x => x[1].includes('·') && !x[1].startsWith('Símbolos')).map(x => esc(x[0] + ' — ' + x[1])).join('; ')}. Conjuntos obtidos do repositório da Lichess.</li></ul></div>
      <div class="row"><button data-fx="nav-home">Voltar ao início</button><button data-fx="reset-prefs">Restaurar aparência padrão</button><button data-fx="tutorial">🎓 Rever tutorial do Cagnus</button></div></section>`;
  }

  function exportData() {
    const data = { app: 'professor-de-xadrez', version: 2, exportedAt: new Date().toISOString(), rating: coreRating(), features: state, bots: (() => { try { return JSON.parse(localStorage.getItem('xr_bots') || 'null'); } catch (_) { return null; } })(), story: (() => { try { return JSON.parse(localStorage.getItem('xr_story') || 'null'); } catch (_) { return null; } })() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `deepchess-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Backup exportado.');
  }
  async function importData(file) {
    try {
      const data = JSON.parse(await file.text());
      if (!data || data.app !== 'professor-de-xadrez' || !data.features) throw new Error('arquivo inválido');
      if (data.rating && Number.isFinite(+data.rating.rating)) localStorage.setItem('xr1', JSON.stringify({ rating: +data.rating.rating, games: +data.rating.games || 0, w: +data.rating.w || 0, d: +data.rating.d || 0, l: +data.rating.l || 0 }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.features));
      if (data.bots && Array.isArray(data.bots.best)) localStorage.setItem('xr_bots', JSON.stringify({ best: data.bots.best, v: data.bots.v }));
      if (data.story && data.story.won) localStorage.setItem('xr_story', JSON.stringify(data.story));
      toast('Backup importado. Recarregando…');
      setTimeout(() => location.reload(), 700);
    } catch (_) { toast('Não consegui ler esse arquivo de backup.'); }
  }
  let eraseArmed = 0;
  function eraseData(button) {
    if (!eraseArmed) {
      eraseArmed = setTimeout(() => { eraseArmed = 0; if (button.isConnected) button.textContent = 'Apagar meu progresso'; }, 5000);
      button.textContent = 'Tem certeza? Toque de novo';
      return;
    }
    clearTimeout(eraseArmed); eraseArmed = 0;
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem('xr1'); localStorage.removeItem('xr_bots'); localStorage.removeItem('xr_story'); localStorage.removeItem('xr_tutorial_done'); } catch (_) {}
    toast('Progresso apagado. Recarregando…');
    setTimeout(() => location.reload(), 600);
  }

  /* ------------------------------------------------------------------ aulas */
  const PIECE_PT = { p: ['peão', 'o'], n: ['cavalo', 'o'], b: ['bispo', 'o'], r: ['torre', 'a'], q: ['dama', 'a'], k: ['rei', 'o'] };
  const SIDE_NAME = { w: 'brancas', b: 'pretas' };
  let lessonRun = null;
  let lessonFilter = 'all';
  let lessonSideChoice = 'auto';
  let lessonSay = '';
  // pose do Cagnus nas aulas, escolhida pelo tipo de fala
  function lessonPose() {
    const t = lessonSay || '';
    if (/^Olá!/.test(t)) return 'boas-vindas';
    if (/^Isso mesmo/.test(t)) return 'aprovando';
    if (/^Boa tentativa/.test(t)) return 'corrigindo';
    if (/^Sem problema/.test(t)) return 'preste-atencao';
    if (/^Linha completa/.test(t)) return 'encerrando';
    if (/^Dica:/.test(t)) return 'dica';
    if (/^A linha pede/.test(t)) return 'apontando';
    const c = lessonRun ? lessonRun.cursor : 0;
    return ['explicando', 'demonstrando', 'pensando', 'apontando'][c % 4];
  }
  const lessonPoseImg = () => `<img class="lesson-pose" src="assets/cagnus/${lessonPose()}.webp" alt="Cagnus Marlsen" width="92" height="98">`;
  let lessonFeedback = null;
  let lessonTimer = 0;

  function describeMove(m) {
    const [name, art] = PIECE_PT[m.piece] || ['peça', 'a'];
    const flags = m.flags || '';
    if (flags.includes('k') || flags.includes('q')) return 'Roque: coloca o rei em segurança e ativa a torre.';
    if (m.san.includes('#')) return 'Xeque-mate!';
    if (m.promotion) return 'O peão chega ao fim do tabuleiro e vira dama.';
    if (m.captured) { const [cn, ca] = PIECE_PT[m.captured]; return `Captura ${ca} ${cn} em ${m.to}${m.san.includes('+') ? ' com xeque' : ''}.`; }
    if (m.san.includes('+')) return 'Dá xeque e obriga o adversário a responder.';
    if ((m.piece === 'n' || m.piece === 'b') && (m.from[1] === '1' || m.from[1] === '8')) return `Desenvolve ${art} ${name} para ${m.to}: tire as peças de casa cedo.`;
    if (m.piece === 'p' && 'cdef'.includes(m.to[0]) && '45'.includes(m.to[1])) return `Avança o peão para ${m.to} e ganha espaço no centro.`;
    if (m.piece === 'p') return `Avança o peão para ${m.to}, preparando o resto da estrutura.`;
    return `Leva ${art} ${name} para ${m.to}, melhorando a posição.`;
  }
  const moveLabel = (ply, san) => `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '...'} ${san}`;
  const lessonOf = id => LESSONS.find(l => l.id === id);
  const chosenSide = lesson => lessonSideChoice === 'auto' ? (lesson.s || 'w') : lessonSideChoice;
  const sideDone = (id, side) => ((state.lessons.sides || {})[id] || []).includes(side);

  function renderLessonList() {
    const done = new Set(state.lessons.completedIds || []);
    const cats = [['all', 'Todas'], ['Abertura', 'Aberturas'], ['Defesa', 'Defesas']];
    const shown = LESSONS.filter(l => lessonFilter === 'all' || l.c === lessonFilter);
    // aulas sugeridas pelo rating (online, se tiver conta na nuvem; senão o dos desafiantes)
    let myR = 400; try { const c = window.DCCloud; myR = c && c.on && c.me ? +c.me.online_rating : +P.rating; } catch (_) {}
    const sugg = myR < 900 ? 'Iniciante' : myR < 1500 ? 'Intermediário' : 'Avançado';
    const card = l => {
      const side = chosenSide(l);
      const marks = ['w', 'b'].map(s => `<span class="mark ${sideDone(l.id, s) ? 'on' : ''}" title="${sideDone(l.id, s) ? 'Concluída' : 'Ainda não'} de ${SIDE_NAME[s]}">${s === 'w' ? '♙' : '♟'}</span>`).join('');
      return `<button class="lesson-card ${done.has(l.id) ? 'done' : ''}${l.lv === sugg ? ' sugg' : ''}" data-fx="start-lesson" data-lesson-id="${esc(l.id)}"><span class="lesson-top"><span class="tag">${esc(l.c)}${l.lv === sugg ? ' · ⭐ sugerida' : ''}</span><span class="marks">${marks}</span></span><strong>${esc(l.t)}</strong><p>${esc(l.i)}</p><span class="lesson-go">Estudar de ${SIDE_NAME[side]} →</span></button>`;
    };
    const LEVELS = [['Iniciante', 'Iniciante', 'Para quem está começando: aberturas clássicas e ideias simples.'], ['Intermediário', 'Intermediário', 'Sistemas mais ricos, com planos de meio-jogo.'], ['Avançado', 'Avançado', 'Linhas afiadas e teoria mais profunda.']];
    const cards = LEVELS.map(([lv, title, sub]) => {
      const list = shown.filter(l => l.lv === lv); if (!list.length) return '';
      const nDone = list.filter(l => done.has(l.id)).length, is = lv === sugg;
      return `<div class="lesson-level${is ? ' sugg' : ''}" id="nivel-${lv === 'Intermediário' ? 'intermediario' : lv === 'Avançado' ? 'avancado' : 'iniciante'}"><div class="section-heading"><h2>${title}${is ? ' <span class="sugg-badge">⭐ Sugerido para você</span>' : ''}</h2><span class="step-chip">${list.length} aulas · ${nDone} concluídas</span></div><p class="lesson-level-sub">${sub}</p><div class="lesson-grid">${list.map(card).join('')}</div></div>`;
    }).join('');
    return `<section class="feature-page lessons-page"><p class="eyebrow">Aulas interativas</p><h1>Aprenda jogando</h1><p>Escolha uma abertura ou defesa. Você joga os lances no tabuleiro; o professor responde e explica a ideia de cada um.</p>
      <div class="teacher-banner">${teacherAvatar()}<div><b>Professor Cagnus</b><small>Professor único · nível máximo. Aqui não há seletor de dificuldade: a linha é sempre a melhor teoria.</small></div></div>
      <div class="lesson-controls"><div class="chips-row" role="group" aria-label="Tipo de aula">${cats.map(([id, label]) => `<button class="chip-btn ${lessonFilter === id ? 'selected' : ''}" data-fx="lesson-filter" data-value="${id}" aria-pressed="${lessonFilter === id}">${label}</button>`).join('')}</div>
      <div class="chips-row" role="group" aria-label="Lado para estudar"><span class="ctl-label">Estudar de</span>${[['auto', 'Lado sugerido'], ['w', '♙ Brancas'], ['b', '♟ Pretas']].map(([id, label]) => `<button class="chip-btn ${lessonSideChoice === id ? 'selected' : ''}" data-fx="lesson-side" data-value="${id}" aria-pressed="${lessonSideChoice === id}">${label}</button>`).join('')}</div></div>
      <div class="sugg-banner">⭐ Com seu rating <b>${esc(myR)}</b>, as aulas sugeridas são as de nível <b>${sugg}</b>. Elas estão destacadas abaixo.</div>
      ${cards}
      <p class="privacy-note">Seu progresso nas aulas fica salvo neste navegador. Cada aula pode ser estudada dos dois lados.</p></section>`;
  }

  function lessonInstruction(run) {
    if (run.done) return '<strong>Linha completa!</strong><p>Você percorreu toda a linha. Repita sem ajuda para fixar, ou escolha outra aula.</p>';
    const next = run.line[run.cursor];
    if (run.busy) return '<strong>O professor está respondendo…</strong>';
    const total = run.line.length;
    const step = `Lance ${Math.floor(run.cursor / 2) + 1} de ${Math.ceil(total / 2)}`;
    if (run.guided || run.reveal) {
      const [name, art] = PIECE_PT[next.piece] || ['peça', 'a'];
      return `<strong>${step} — sua vez</strong><p>Mova ${art} ${name} de <b>${esc(next.from)}</b> para <b>${esc(next.to)}</b> (<b>${esc(next.san)}</b>).</p>`;
    }
    const [name, art] = PIECE_PT[next.piece] || ['peça', 'a'];
    const hint = run.hintLevel >= 1 ? `<p><b>Dica:</b> é um lance ${art === 'a' ? 'da' : 'do'} ${name}.</p>` : '';
    return `<strong>${step} — sua vez</strong><p>Qual é o próximo lance da linha? Pense no plano e jogue no tabuleiro.</p>${hint}`;
  }
  function renderLessonRun() {
    const run = lessonRun, lesson = lessonOf(run.id) || LESSONS[0];
    const total = run.line.length, pct = Math.round(100 * run.cursor / total);
    const paragraphs = String(lessonSay || '').split('\n').filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
    const chips = run.line.map((m, i) => {
      if (i >= run.cursor && !run.guided && !run.done) return '';
      return `<span class="step-chip ${i < run.cursor ? 'played' : i === run.cursor ? 'next' : ''}">${esc(moveLabel(i + 1, m.san))}</span>`;
    }).join('');
    const fb = lessonFeedback ? `<div class="lesson-feedback ${lessonFeedback.kind}" role="status">${esc(lessonFeedback.text)}</div>` : '';
    const plan = (lesson.pl || []).map(t => `<li>${esc(t)}</li>`).join('');
    const head = `<div class="fx-head"><div class="fx-title"><div><p class="eyebrow">Aula · ${esc(lesson.c)} · ${esc(lesson.lv)}</p><h1>${esc(lesson.t)}</h1></div><button data-fx="lesson-list" class="btn-quiet">Trocar aula</button></div>
      <div class="teacher-dialogue">${lessonPoseImg()}<div class="teacher-bubble" role="status" aria-live="polite"><span class="teacher-caption">Professor Cagnus explica</span>${paragraphs || '<p>Vamos começar!</p>'}</div></div>
      <div class="lesson-progress" aria-label="Progresso da aula"><div class="bar"><i style="width:${pct}%"></i></div><span>${pct}% da linha · você de ${SIDE_NAME[run.side]}</span></div></div>`;
    const body = `<div class="fx-body"><div class="instruction-box">${lessonInstruction(run)}</div>${fb}
      <div class="row lesson-actions"><button data-fx="lesson-hint" ${run.done ? 'disabled' : ''}>💡 Dica</button><button class="toggle-btn" data-fx="lesson-guide" role="switch" aria-checked="${run.guided}" aria-pressed="${run.guided}">👁 Mostrar lances <span class="sw ${run.guided ? 'on' : ''}" aria-hidden="true"><i></i></span><span class="sw-l">${run.guided ? 'ligado' : 'desligado'}</span></button><button data-fx="lesson-restart">↺ Recomeçar</button><button data-fx="lesson-other-side">⇄ Outro lado</button></div>
      <div class="lesson-line"><h3>Linha estudada</h3><div>${chips || '<span class="subtle">Os lances aparecem conforme você joga.</span>'}</div></div>
      <div class="lesson-plan"><h3>Plano da abertura</h3><p>${esc(lesson.i)}</p><ul>${plan}</ul></div></div>`;
    return `<section class="feature-page training lesson-run">${head}${body}</section>`;
  }

  /* a análise do usuário é guardada ao entrar num treino e devolvida ao voltar para "Analisar posição" */
  let stash = null;
  function stashAnalysis() { if (!stash) stash = { g: gA, flip: flipA, fut: fut }; }
  function startLesson(id, side, keepGuided) {
    const lesson = lessonOf(id);
    if (!lesson) return;
    clearTimeout(lessonTimer);
    const line = new Chess();
    if (!line.load_pgn(lesson.p, { sloppy: true })) { toast('Não foi possível carregar esta aula.'); return; }
    const s = side || chosenSide(lesson);
    const prevGuided = lessonRun ? lessonRun.guided : undefined;
    const doneBefore = sideDone(id, s);
    lessonRun = { id, side: s, line: line.history({ verbose: true }), cursor: 0, errors: 0, misses: 0, playerMoves: 0, done: false, busy: false, hintLevel: 0, reveal: false, guided: keepGuided && prevGuided !== undefined ? prevGuided : !doneBefore, token: Date.now() };
    lessonFeedback = null;
    lessonSay = s === 'w'
      ? `Olá! Vamos estudar ${lesson.t}. Você joga de brancas: ${lesson.i}`
      : `Olá! Vamos estudar ${lesson.t}. Você joga de pretas e eu começo. ${lesson.i}`;
    stashAnalysis();
    setScreen('lesson');
    gA = new Chess(); mode = 'a'; flipA = s === 'b' ? 1 : 0; editing = 0; fut = [];
    reset();
    main.dataset.training = '1';
    render();
    renderFeature();
    if (s === 'b') teacherPlays(true);
  }
  function teacherPlays(first) {
    const run = lessonRun; if (!run) return;
    run.busy = true; paintLesson();
    const token = run.token;
    lessonTimer = setTimeout(() => {
      if (lessonRun !== run || run.token !== token) return;
      const exp = run.line[run.cursor];
      const played = exp && gA.move({ from: exp.from, to: exp.to, promotion: exp.promotion || 'q' });
      if (!played) { run.busy = false; paintLesson(); return; }
      const lesson = lessonOf(run.id);
      const ply = run.cursor + 1;
      run.cursor++;
      last = [played.from, played.to];
      try { snd(gA.in_check() ? 'chk' : played.captured ? 'cap' : 'move'); } catch (_) {}
      const expl = (lesson.n && lesson.n[ply]) || describeMove(played);
      const lead = first ? `Eu começo com ${moveLabel(ply, played.san)}.` : `Minha resposta: ${moveLabel(ply, played.san)}.`;
      lessonSay = `${lead}\n${expl}`;
      run.busy = false;
      run.reveal = false;
      if (run.cursor >= run.line.length) finishLesson(); 
      render(); renderFeature();
    }, first ? 450 : 650);
  }
  function playLessonMove(move) {
    const run = lessonRun;
    if (!run || run.done || run.busy || gA.turn() !== run.side) return true;
    const exp = run.line[run.cursor];
    if (!exp) return true;
    const lesson = lessonOf(run.id);
    if (!(move.from === exp.from && move.to === exp.to)) {
      run.errors++; run.misses++;
      sel = null; legal = [];
      const [name, art] = PIECE_PT[exp.piece] || ['peça', 'a'];
      if (run.misses === 1) {
        lessonFeedback = { kind: 'bad', text: 'Esse lance não faz parte da linha. Tente outra vez.' };
        lessonSay = `Boa tentativa, mas esse não é o lance da linha. ${lesson.pl && lesson.pl[0] ? 'Lembre do plano: ' + lesson.pl[0] + '.' : ''}\nDica: o lance é feito com ${art} ${name}.`;
        run.hintLevel = 1;
      } else {
        run.reveal = true;
        lessonFeedback = { kind: 'bad', text: `A linha pede ${exp.san}.` };
        lessonSay = `Sem problema! A linha pede ${exp.san}: mova ${art} ${name} de ${exp.from} para ${exp.to}.`;
      }
      render(); renderFeature();
      return true;
    }
    const played = gA.move({ from: exp.from, to: exp.to, promotion: exp.promotion || 'q' });
    if (!played) return true;
    const ply = run.cursor + 1;
    run.cursor++; run.playerMoves++; run.misses = 0; run.reveal = false; run.hintLevel = 0;
    sel = null; legal = []; hint = null; last = [played.from, played.to];
    try { snd(gA.in_check() ? 'chk' : played.captured ? 'cap' : 'move'); } catch (_) {}
    lessonFeedback = { kind: 'ok', text: `${moveLabel(ply, played.san)} — correto!` };
    lessonSay = `Isso mesmo! ${(lesson.n && lesson.n[ply]) || describeMove(played)}`;
    if (run.cursor >= run.line.length) { finishLesson(); render(); renderFeature(); return true; }
    render(); renderFeature();
    teacherPlays(false);
    return true;
  }
  function finishLesson() {
    const run = lessonRun; if (!run || run.done) return;
    run.done = true;
    const lesson = lessonOf(run.id);
    const ids = new Set(state.lessons.completedIds || []); ids.add(run.id);
    state.lessons.completedIds = Array.from(ids);
    state.lessons.completed = state.lessons.completedIds.length;
    state.lessons.moves = (state.lessons.moves || 0) + run.playerMoves;
    const sides = new Set((state.lessons.sides[run.id] || [])); sides.add(run.side);
    state.lessons.sides[run.id] = Array.from(sides);
    persist();
    lessonSay = `Linha completa! ${lesson.i}\nAgora tente de novo sem ajuda ou estude o outro lado.`;
    lessonFeedback = { kind: 'ok', text: 'Aula concluída!' };
    setTimeout(() => { if (lessonRun === run) showCompletion({ type: 'lesson', lessonId: run.id, side: run.side, errors: run.errors }); }, 500);
  }
  function paintLesson() { if (screen === 'lesson' && lessonRun) renderFeature(); }
  function lessonHint() {
    const run = lessonRun; if (!run || run.done || run.busy) return;
    const next = run.line[run.cursor];
    const [name, art] = PIECE_PT[next.piece] || ['peça', 'a'];
    if (run.hintLevel < 1 && !run.guided) { run.hintLevel = 1; lessonSay = `Dica: o próximo lance é feito com ${art} ${name}.`; }
    else { run.reveal = true; lessonSay = `A linha pede ${next.san}: mova ${art} ${name} de ${next.from} para ${next.to}.`; }
    render(); renderFeature();
  }
  function highlightLessonMove() {
    const board = byId('bd');
    if (!board) return;
    board.querySelectorAll('.lesson-from,.lesson-to,.lesson-target-marker').forEach(el => { if (el.classList.contains('lesson-target-marker')) el.remove(); else el.classList.remove('lesson-from', 'lesson-to'); });
    const run = lessonRun;
    if (screen !== 'lesson' || !run || run.done || run.busy || gA.turn() !== run.side || !(run.guided || run.reveal)) return;
    if (typeof view !== 'undefined' && view !== null) return;
    const move = run.line[run.cursor];
    const from = board.querySelector(`.sq[data-s="${move.from}"]`), to = board.querySelector(`.sq[data-s="${move.to}"]`);
    if (!from || !to) return;
    from.classList.add('lesson-from'); to.classList.add('lesson-to');
    const marker = document.createElement('span'); marker.className = 'lesson-target-marker'; marker.setAttribute('aria-hidden', 'true'); to.appendChild(marker);
  }

  /* ------------------------------------------------------------------ desafios (táticas) */
  const THEME_NAMES = {
    advancedPawn: 'Peão avançado', advantage: 'Vantagem', anastasiaMate: 'Mate de Anastasia', arabianMate: 'Mate árabe', attackingF2F7: 'Ataque a f2/f7', attraction: 'Atração', backRankMate: 'Mate do corredor', bishopEndgame: 'Final de bispos', bodenMate: 'Mate de Boden', capturingDefender: 'Capturar o defensor', castling: 'Roque', clearance: 'Liberação', crushing: 'Vantagem esmagadora', defensiveMove: 'Lance defensivo', deflection: 'Desvio', discoveredAttack: 'Ataque descoberto', doubleBishopMate: 'Mate de dois bispos', doubleCheck: 'Xeque duplo', dovetailMate: 'Mate cauda de andorinha', endgame: 'Final', enPassant: 'En passant', equality: 'Igualdade', exposedKing: 'Rei exposto', fork: 'Garfo', hangingPiece: 'Peça sem defesa', hookMate: 'Mate gancho', interference: 'Interferência', intermezzo: 'Lance intermediário', kingsideAttack: 'Ataque no flanco do rei', knightEndgame: 'Final de cavalos', long: 'Longo', master: 'Partida de mestre', masterVsMaster: 'Mestre contra mestre', mate: 'Mate', mateIn1: 'Mate em 1', mateIn2: 'Mate em 2', mateIn3: 'Mate em 3', mateIn4: 'Mate em 4', mateIn5: 'Mate em 5', middlegame: 'Meio-jogo', oneMove: 'Um lance', opening: 'Abertura', pawnEndgame: 'Final de peões', pin: 'Cravada', promotion: 'Promoção', queenEndgame: 'Final de damas', queenRookEndgame: 'Final de dama e torre', queensideAttack: 'Ataque no flanco da dama', quietMove: 'Lance silencioso', rookEndgame: 'Final de torres', sacrifice: 'Sacrifício', short: 'Curto', skewer: 'Espeto', smotheredMate: 'Mate sufocado', superGM: 'Super GM', trappedPiece: 'Peça presa', underPromotion: 'Subpromoção', veryLong: 'Muito longo', xRayAttack: 'Raio X', zugzwang: 'Zugzwang'
  };
  const THEME_FILTER = ['mateIn1', 'mateIn2', 'mateIn3', 'fork', 'pin', 'skewer', 'discoveredAttack', 'doubleCheck', 'hangingPiece', 'backRankMate', 'sacrifice', 'deflection', 'attraction', 'trappedPiece', 'smotheredMate', 'quietMove', 'zugzwang', 'endgame', 'promotion', 'advancedPawn'];
  const BANDS = { all: 'Todas as dificuldades', under1000: 'Até 999', '1000-1299': '1000–1299', '1300-1599': '1300–1599', '1600-1899': '1600–1899', '1900-2199': '1900–2199', '2200-2499': '2200–2499', '2500plus': '2500+' };
  const prettyTheme = t => THEME_NAMES[t] || t.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
  let manifest = null, manifestError = '', puzzleFiles = [], puzzleFileCursor = 0, puzzleList = [], puzzleLoading = false, puzzleLoadMessage = '';
  let puzzleDifficulty = 'all', puzzleTheme = 'all', puzzleRun = null, puzzleTimer = 0;
  const puzzleChunkCache = new Map();
  const solvedSet = () => new Set(state.puzzles.solvedIds || []);
  const ratedSet = () => new Set(state.puzzles.rated || []);
  const isSolved = p => solvedSet().has(p.id);
  const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

  async function loadManifest() {
    if (manifest) return manifest;
    const response = await fetch('puzzles/manifest.json', { cache: 'force-cache' });
    if (!response.ok) throw new Error(`Índice de problemas indisponível (HTTP ${response.status}).`);
    const data = await response.json();
    if (!Array.isArray(data.files) || !data.total) throw new Error('O índice de desafios está incompleto.');
    manifest = data;
    return manifest;
  }
  async function fetchPuzzleChunk(file) {
    if (puzzleChunkCache.has(file.file)) return puzzleChunkCache.get(file.file);
    const response = await fetch('puzzles/' + encodeURIComponent(file.file), { cache: 'force-cache' });
    if (!response.ok) throw new Error(`Não consegui carregar a parte ${file.file} (HTTP ${response.status}).`);
    // Alguns servidores já entregam o arquivo descompactado (Content-Encoding: gzip); detecta pelos bytes iniciais.
    const bytes = new Uint8Array(await response.arrayBuffer());
    let rows;
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      if (typeof DecompressionStream === 'undefined') throw new Error('Este navegador não consegue descompactar os problemas. Atualize o navegador e tente de novo.');
      rows = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    } else {
      rows = JSON.parse(new TextDecoder().decode(bytes));
    }
    const puzzles = rows.map(r => ({ id: String(r[0]), fen: String(r[1]), moves: String(r[2]).trim().split(/\s+/).filter(Boolean), rating: Number(r[3]), themes: String(r[4] || '').split(/\s+/).filter(Boolean), _file: file.file }));
    puzzleChunkCache.set(file.file, puzzles);
    if (puzzleChunkCache.size > 3) puzzleChunkCache.delete(puzzleChunkCache.keys().next().value);
    return puzzles;
  }
  function selectFiles() {
    puzzleFiles = shuffle((manifest?.files || []).filter(f => puzzleDifficulty === 'all' || f.band === puzzleDifficulty));
    puzzleFileCursor = 0;
  }
  async function loadChallengeBatch() {
    if (puzzleLoading) return;
    puzzleLoading = true; puzzleLoadMessage = 'Carregando problemas…'; manifestError = '';
    renderFeature();
    try {
      await loadManifest();
      if (!puzzleFiles.length) selectFiles();
      const target = puzzleList.length + 12, solved = solvedSet();
      while (puzzleList.length < target && puzzleFileCursor < puzzleFiles.length) {
        const file = puzzleFiles[puzzleFileCursor++];
        puzzleLoadMessage = `Lendo uma parte do banco (${puzzleList.length} na lista)…`;
        renderFeature();
        const chunk = await fetchPuzzleChunk(file);
        const candidates = shuffle(chunk.filter(item => item.moves.length >= 2 && (puzzleTheme === 'all' || item.themes.includes(puzzleTheme)) && !solved.has(item.id) && !puzzleList.some(x => x.id === item.id)));
        puzzleList.push(...candidates.slice(0, target - puzzleList.length));
      }
      puzzleLoadMessage = !puzzleList.length && puzzleFileCursor >= puzzleFiles.length ? 'Não há problemas nesta combinação de filtros. Troque o tema ou a dificuldade.' : '';
    } catch (error) {
      manifestError = error && error.message ? error.message : 'Falha ao carregar os problemas.';
    } finally { puzzleLoading = false; renderFeature(); }
  }
  async function quickPuzzle() {
    if (puzzleLoading) return;
    puzzleLoading = true; puzzleLoadMessage = 'Procurando um problema do seu nível…'; manifestError = '';
    renderFeature();
    try {
      await loadManifest();
      const r = Number(state.puzzles.rating) || 800, solved = solvedSet();
      const covering = manifest.files.filter(f => f.minRating <= r + 150 && f.maxRating >= r - 150 && (puzzleDifficulty === 'all' || f.band === puzzleDifficulty));
      const pool = covering.length ? covering : manifest.files.filter(f => puzzleDifficulty === 'all' || f.band === puzzleDifficulty);
      for (const file of shuffle(pool.slice()).slice(0, 4)) {
        const chunk = await fetchPuzzleChunk(file);
        const ok = chunk.filter(p => p.moves.length >= 2 && !solved.has(p.id) && (puzzleTheme === 'all' || p.themes.includes(puzzleTheme)));
        const near = ok.filter(p => Math.abs(p.rating - r) <= 200);
        const choice = (near.length ? near : ok)[Math.floor(Math.random() * (near.length ? near.length : ok.length))];
        if (choice) { if (!puzzleList.some(x => x.id === choice.id)) puzzleList.unshift(choice); puzzleLoading = false; puzzleLoadMessage = ''; startPuzzle(choice); return; }
      }
      puzzleLoadMessage = 'Não achei um problema novo com esses filtros. Troque o tema ou a dificuldade.';
    } catch (error) { manifestError = error && error.message ? error.message : 'Falha ao carregar os problemas.'; }
    puzzleLoading = false; renderFeature();
  }

  const puzzleFilters = () => `<div class="filter-row"><label for="puzzle-difficulty">Nível</label><select id="puzzle-difficulty" data-fx-select="difficulty">${Object.entries(BANDS).map(([id, label]) => `<option value="${esc(id)}" ${puzzleDifficulty === id ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select><label for="puzzle-theme">Tema</label><select id="puzzle-theme" data-fx-select="theme"><option value="all" ${puzzleTheme === 'all' ? 'selected' : ''}>Todos os temas</option>${THEME_FILTER.map(id => `<option value="${id}" ${puzzleTheme === id ? 'selected' : ''}>${esc(prettyTheme(id))}</option>`).join('')}</select></div>`;
  function renderChallenges() {
    const total = manifest?.total || 600000;
    const pz = state.puzzles;
    const list = puzzleList.length ? puzzleList.map((puzzle, index) => {
      const themes = puzzle.themes.filter(t => THEME_NAMES[t]).slice(0, 2).map(prettyTheme).join(' · ') || 'Tática';
      return `<div class="puzzle-item"><div><strong>Problema ${index + 1}${isSolved(puzzle) ? ' · resolvido ✓' : ''}</strong><small>${esc(themes)}</small></div><span class="puzzle-rating">${esc(puzzle.rating)}</span><button class="chip" data-fx="select-puzzle" data-puzzle-id="${esc(puzzle.id)}">Praticar</button></div>`;
    }).join('') : `<div class="subtle-box">${puzzleLoading ? 'Carregando…' : 'Ainda não há problemas carregados.'}</div>`;
    const loading = puzzleLoading ? `<div class="load-state" role="status"><span class="load-dot"></span>${esc(puzzleLoadMessage || 'Carregando problemas…')}</div>` : (puzzleLoadMessage ? `<div class="subtle-box" role="status">${esc(puzzleLoadMessage)}</div>` : '');
    const error = manifestError ? `<div class="subtle-box error" role="alert">${esc(manifestError)} <button data-fx="retry-puzzles">Tentar novamente</button></div>` : '';
    const atEnd = !puzzleLoading && puzzleFiles.length && puzzleFileCursor >= puzzleFiles.length ? '<small>Você chegou ao fim desta seleção. Troque os filtros para explorar outra faixa.</small>' : '';
    return `<section class="feature-page puzzles-page"><p class="eyebrow">Treino tático</p><h1>Desafios</h1><p>Resolva combinações no tabuleiro: leia as ameaças, ache o melhor lance e suba seu rating tático.</p>
      <div class="feature-stats"><div class="feature-stat"><span class="stat-value">${esc(pz.rating)}</span><span class="stat-label">Rating tático</span></div><div class="feature-stat"><span class="stat-value">${esc(pz.solved)}</span><span class="stat-label">Resolvidos</span></div><div class="feature-stat"><span class="stat-value">${esc(pz.streak)}</span><span class="stat-label">Sequência atual</span></div><div class="feature-stat"><span class="stat-value">${esc(pz.bestStreak)}</span><span class="stat-label">Melhor sequência</span></div></div>
      <div class="puzzle-cta"><button class="pri big" data-fx="quick-puzzle" ${puzzleLoading ? 'disabled' : ''}>⚡ Resolver um desafio do meu nível</button></div>${puzzleFilters()}${error}${loading}
      <div class="section-heading"><h2>Escolher na lista</h2><span class="step-chip">${Number(total).toLocaleString(({ en: 'en-US', es: 'es' })[window.DCI18N && DCI18N.lang] || 'pt-BR')} problemas</span></div><div class="puzzle-list">${list}</div>
      <div class="row"><button data-fx="load-puzzles" ${puzzleLoading ? 'disabled' : ''}>${puzzleList.length ? 'Mostrar mais problemas' : 'Carregar problemas'}</button></div>${atEnd}
      <p class="puzzle-credit">Banco de ${Number(total).toLocaleString(({ en: 'en-US', es: 'es' })[window.DCI18N && DCI18N.lang] || 'pt-BR')} problemas, recortado da base aberta da Lichess (licença CC0) — <a href="https://database.lichess.org/#puzzles" target="_blank" rel="noopener">database.lichess.org</a>. Não é o catálogo do Chess.com. Os problemas são carregados em partes, só quando você pede.</p></section>`;
  }
  function renderPuzzleRun() {
    const run = puzzleRun, side = SIDE_NAME[run.side];
    const solved = run.done;
    const msg = run.message || `Sua vez: encontre o melhor lance para as ${side}.`;
    const themes = solved ? run.puzzle.themes.filter(t => THEME_NAMES[t]).slice(0, 4).map(prettyTheme).join(' · ') : '';
    const hintText = run.hint && !solved && run.moves[run.cursor] ? `<p><b>Dica:</b> mexa a peça da casa <b>${esc(run.moves[run.cursor].slice(0, 2))}</b>.</p>` : '';
    const total = Math.ceil((run.moves.length - 1) / 2);
    const head = `<div class="fx-head"><div class="puzzle-status ${esc(run.status)}" role="status"><div class="ps-top"><span class="ps-side"><i class="dot-side ${run.side}"></i>${solved ? 'Desafio concluído' : 'Sua vez de jogar de ' + side}</span><span class="puzzle-rating">${esc(run.puzzle.rating)}</span></div><strong>${esc(msg)}</strong>${hintText}<small>${solved ? esc(themes || 'Tática') : `Sequência de ${total} ${total === 1 ? 'lance seu' : 'lances seus'} · temas aparecem ao resolver`}</small></div></div>`;
    const body = `<div class="fx-body"><div class="row puzzle-actions"><button data-fx="puzzle-hint" ${solved || !run.ready ? 'disabled' : ''}>💡 Dica</button><button data-fx="puzzle-solution" ${solved || !run.ready ? 'disabled' : ''}>🏳 Ver solução</button><button data-fx="puzzle-restart">↺ Tentar de novo</button><button class="pri" data-fx="next-puzzle">Próximo →</button></div>
      <div class="feature-stats mini"><div class="feature-stat"><span class="stat-value">${esc(state.puzzles.rating)}</span><span class="stat-label">Seu rating tático</span></div><div class="feature-stat"><span class="stat-value">${esc(state.puzzles.streak)}</span><span class="stat-label">Sequência</span></div><div class="feature-stat"><span class="stat-value">${esc(state.puzzles.solved)}</span><span class="stat-label">Resolvidos</span></div></div>
      <div class="row"><button class="btn-quiet" data-fx="puzzle-list">← Voltar à lista</button></div><p class="puzzle-credit">Problema ${esc(run.puzzle.id)} · base aberta da Lichess (CC0).</p></div>`;
    return `<section class="feature-page training puzzle-run">${head}${body}</section>`;
  }

  const uciMove = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
  const applyUci = (game, uci) => game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
  function eloDelta(puzzleRating, score) {
    const r = Number(state.puzzles.rating) || 800;
    const expected = 1 / (1 + Math.pow(10, (puzzleRating - r) / 400));
    return Math.round(32 * (score - expected));
  }
  function applyPuzzleScore(puzzle, score) {
    const rated = ratedSet();
    if (rated.has(puzzle.id)) return 0;
    const delta = eloDelta(puzzle.rating, score);
    state.puzzles.rating = Math.max(100, (Number(state.puzzles.rating) || 800) + delta);
    rated.add(puzzle.id);
    state.puzzles.rated = Array.from(rated).slice(-3000);
    return delta;
  }
  function startPuzzle(puzzle) {
    if (!puzzle) return;
    clearTimeout(puzzleTimer);
    try {
      const start = new Chess(puzzle.fen);
      if (puzzle.moves.length < 2) throw new Error('curto');
      const solverSide = start.turn() === 'w' ? 'b' : 'w';
      puzzleRun = { puzzle, moves: puzzle.moves.slice(), cursor: 0, side: solverSide, done: false, failed: false, hintUsed: false, hint: false, ready: false, status: 'start', message: 'Observe o último lance do adversário…', token: Date.now(), delta: 0 };
      stashAnalysis(); gA = start; mode = 'a'; flipA = solverSide === 'b' ? 1 : 0; editing = 0; fut = [];
      setScreen('puzzle'); reset(); main.dataset.training = '1';
      render(); renderFeature();
      const run = puzzleRun;
      puzzleTimer = setTimeout(() => {
        if (puzzleRun !== run) return;
        const m = applyUci(gA, run.moves[0]);
        if (!m) { manifestError = 'Este problema está incompleto; escolha outro.'; puzzleRun = null; setScreen('puzzle'); render(); renderFeature(); return; }
        run.cursor = 1; run.ready = true; run.message = '';
        last = [m.from, m.to];
        try { snd(gA.in_check() ? 'chk' : m.captured ? 'cap' : 'move'); } catch (_) {}
        render(); renderFeature();
      }, 650);
    } catch (_) {
      manifestError = 'Este problema está incompleto; escolha outro da lista.';
      puzzleRun = null; renderFeature();
    }
  }
  function failPuzzle(markOnly) {
    const run = puzzleRun; if (!run) return;
    if (!run.failed) {
      run.failed = true;
      state.puzzles.attempts++;
      if (!markOnly) run.delta = applyPuzzleScore(run.puzzle, 0);
      state.puzzles.streak = 0;
      persist();
    }
  }
  function completePuzzle() {
    const run = puzzleRun; if (!run || run.done) return;
    run.done = true; run.status = 'solved';
    const clean = !run.failed && !run.hintUsed;
    let delta = 0;
    if (clean) { delta = applyPuzzleScore(run.puzzle, 1); state.puzzles.streak++; state.puzzles.bestStreak = Math.max(state.puzzles.bestStreak || 0, state.puzzles.streak); state.puzzles.attempts++; }
    const ids = solvedSet(); ids.add(run.puzzle.id);
    state.puzzles.solvedIds = Array.from(ids).slice(-3000);
    state.puzzles.solved = state.puzzles.solvedIds.length;
    persist();
    run.message = clean ? 'Acertou! Combinação encontrada.' : 'Resolvido, mas com ajuda ou erro: o rating não sobe nesta vez.';
    run.status = clean ? 'solved' : 'neutral-solved';
    setTimeout(() => { if (puzzleRun === run) showCompletion({ type: 'puzzle', clean, delta }); }, 450);
  }
  function playPuzzleMove(move) {
    const run = puzzleRun;
    if (!run || run.done || !run.ready || gA.turn() !== run.side) return true;
    const expected = run.moves[run.cursor];
    const exp = uciMove(expected);
    let ok = move.from === exp.from && move.to === exp.to;
    let alternateMate = false;
    if (!ok) {
      const probe = new Chess(gA.fen());
      const mm = probe.move({ from: move.from, to: move.to, promotion: 'q' });
      if (mm && probe.in_checkmate()) { ok = true; alternateMate = true; }
    }
    sel = null; legal = [];
    if (!ok) {
      failPuzzle(false);
      run.status = 'bad'; run.hint = false;
      run.message = 'Não é esse. Procure xeques, capturas e ameaças e tente outra vez.';
      render(); renderFeature();
      return true;
    }
    const played = gA.move({ from: move.from, to: move.to, promotion: alternateMate ? 'q' : (exp.promotion || move.promotion || 'q') });
    if (!played) return true;
    last = [played.from, played.to]; hint = null;
    try { snd(gA.in_check() ? 'chk' : played.captured ? 'cap' : 'move'); } catch (_) {}
    run.cursor++; run.hint = false; run.status = 'good'; run.message = '';
    if (alternateMate || run.cursor >= run.moves.length || gA.game_over()) { run.message = ''; completePuzzle(); render(); renderFeature(); return true; }
    run.message = 'Boa! Aguarde a resposta do adversário…'; run.ready = false;
    render(); renderFeature();
    puzzleTimer = setTimeout(() => {
      if (puzzleRun !== run) return;
      const reply = applyUci(gA, run.moves[run.cursor]);
      if (reply) { last = [reply.from, reply.to]; run.cursor++; try { snd(gA.in_check() ? 'chk' : reply.captured ? 'cap' : 'move'); } catch (_) {} }
      run.ready = true; run.message = 'Continue: encontre o próximo lance.'; run.status = 'good';
      if (run.cursor >= run.moves.length) completePuzzle();
      render(); renderFeature();
    }, 550);
    return true;
  }
  function puzzleHint() {
    const run = puzzleRun; if (!run || run.done || !run.ready) return;
    if (!run.hintUsed) { run.hintUsed = true; if (!ratedSet().has(run.puzzle.id)) { const rated = ratedSet(); rated.add(run.puzzle.id); state.puzzles.rated = Array.from(rated).slice(-3000); } state.puzzles.streak = 0; persist(); }
    run.hint = true; run.status = 'neutral';
    const target = run.moves[run.cursor];
    const mv = gA.moves({ verbose: true }).find(c => c.from === target.slice(0, 2) && c.to === target.slice(2, 4));
    hint = null;
    run.message = 'Dica: a peça destacada é a que deve se mexer.';
    render(); renderFeature();
  }
  function puzzleSolution() {
    const run = puzzleRun; if (!run || run.done || !run.ready) return;
    failPuzzle(false); run.hintUsed = true;
    run.ready = false; run.status = 'neutral'; run.message = 'Mostrando a solução…';
    render(); renderFeature();
    let i = run.cursor;
    const step = () => {
      if (puzzleRun !== run) return;
      if (i >= run.moves.length) { run.message = 'Essa era a solução. Tente o próximo!'; run.done = true; run.status = 'neutral-solved'; run.cursor = i; render(); renderFeature(); return; }
      const m = applyUci(gA, run.moves[i]);
      if (m) { last = [m.from, m.to]; try { snd(gA.in_check() ? 'chk' : m.captured ? 'cap' : 'move'); } catch (_) {} }
      i++; render(); renderFeature();
      puzzleTimer = setTimeout(step, 750);
    };
    puzzleTimer = setTimeout(step, 450);
  }
  async function nextPuzzle() {
    const current = puzzleRun?.puzzle.id;
    const idx = puzzleList.findIndex(p => p.id === current);
    const ordered = puzzleList.slice(idx + 1).concat(puzzleList.slice(0, Math.max(0, idx)));
    const next = ordered.find(p => !isSolved(p) && p.id !== current);
    if (next) return startPuzzle(next);
    return quickPuzzle();
  }
  function highlightPuzzleHint() {
    const board = byId('bd'); if (!board) return;
    board.querySelectorAll('.lesson-from').forEach(el => el.classList.remove('lesson-from'));
    const run = puzzleRun;
    if (screen !== 'puzzle' || !run || !run.hint || run.done || !run.ready) return;
    const target = run.moves[run.cursor]; if (!target) return;
    board.querySelector(`.sq[data-s="${target.slice(0, 2)}"]`)?.classList.add('lesson-from');
  }

  /* ------------------------------------------------------------------ pintura da área de recursos */
  function syncBusy() {
    if (screen === 'lesson' && lessonRun) busy = (lessonRun.busy || lessonRun.done) ? 1 : 0;
    else if (screen === 'puzzle' && puzzleRun) busy = (!puzzleRun.ready || puzzleRun.done) ? 1 : 0;
  }
  function renderFeature() {
    if (!featureView) return;
    const focused = document.activeElement && document.activeElement.closest && document.activeElement.closest('#feature-view') ? document.activeElement.dataset.fx : null;
    const training = (screen === 'lesson' && lessonRun) || (screen === 'puzzle' && puzzleRun);
    main.dataset.training = training ? '1' : '0';
    main.dataset.mode = curMode();
    updateNav();
    syncBusy();
    let html = '';
    if (screen === 'home') html = renderHome();
    else if (screen === 'lesson') html = lessonRun ? renderLessonRun() : renderLessonList();
    else if (screen === 'puzzle') html = puzzleRun ? renderPuzzleRun() : renderChallenges();
    else if (screen === 'settings') html = renderSettings();
    else if (screen === 'story') html = renderStory();
    else if (screen === 'friends') {
      // a tela de amigos é desenhada pelo online.js dentro de #ol-root
      if (!byId('ol-root')) featureView.innerHTML = '<section class="feature-page ol-page" id="ol-root"></section>';
      try { window.DCOnline && window.DCOnline.mount(byId('ol-root')); } catch (e) { console.error(e); }
      return;
    }
    if (featureView.innerHTML !== html) featureView.innerHTML = html;
    setupTeacherPortraits();
    if (focused) { const again = featureView.querySelector(`[data-fx="${focused}"]:not([disabled])`); if (again && document.activeElement !== again) again.focus({ preventScroll: true }); }
  }
  function decorateTraining() {
    const run = screen === 'lesson' ? lessonRun : puzzleRun;
    if (!run) return;
    const topName = screen === 'lesson' ? 'Professor Cagnus' : 'Adversário';
    const topAv = screen === 'lesson' ? teacherSvg(38) : '🤖';
    const setSide = (k, name, av) => { const n = byId('nm' + k), a = byId('av' + k), r = byId('rt' + k); if (n) n.textContent = name; if (a) a.innerHTML = av; if (r) r.textContent = ''; };
    setSide('T', topName, topAv);
    setSide('B', 'Você', '🙂');
  }
  function refreshRecent() {
    const host = byId('rv-recent');
    if (host) host.innerHTML = recentGamesHtml(8, true);
  }
  const originalRender = render;
  render = function (...args) {
    const result = originalRender.apply(this, args);
    main.dataset.mode = curMode();
    main.dataset.review = curMode() === 'r' ? (RV ? 'on' : 'none') : '';
    try { setContext(battleNow() ? 'battle' : 'menu'); } catch (_) {}
    if (screen === 'core') {
      updateNav();
      if (!navigating) { const h = '#' + ROUTES[navOf()]; if (location.hash !== h) { try { history.replaceState(history.state, '', h); } catch (_) {} } }
    }
    if (screen === 'lesson') highlightLessonMove();
    if (screen === 'puzzle') highlightPuzzleHint();
    if (isTraining()) decorateTraining();
    if (screen === 'core' && curMode() === 'r') refreshRecent();
    try { window.DCOnline && window.DCOnline.header(); } catch (_) {}
    return result;
  };
  const originalPlay = play;
  play = function (move) {
    if (screen === 'lesson' && lessonRun) return playLessonMove(move);
    if (screen === 'puzzle' && puzzleRun) return playPuzzleMove(move);
    return originalPlay.apply(this, arguments);
  };
  const originalFin = fin;
  fin = function (score, reason) {
    const wasActive = typeof active !== 'undefined' && active;
    const before = coreRating().rating;
    const result = originalFin.apply(this, arguments);
    if (wasActive) recordGame(score, reason, coreRating().rating - before, before);
    return result;
  };

  /* ------------------------------------------------------------------ navegação */
  function leaveTraining() {
    clearTimeout(lessonTimer); clearTimeout(puzzleTimer);
    lessonRun = null; puzzleRun = null; lessonFeedback = null;
    if (completionNotice) dismissCompletion();
    main.dataset.training = '0';
    busy = 0; hint = null;
  }
  function showHome() { leaveTraining(); setScreen('home'); renderFeature(); }
  function showLessons() { leaveTraining(); setScreen('lesson'); renderFeature(); }
  function showSettings() { leaveTraining(); setScreen('settings'); renderFeature(); }
  function showStory() { leaveTraining(); setScreen('story'); renderFeature(); }
  function showFriends() { leaveTraining(); featureView.innerHTML = ''; setScreen('friends'); renderFeature(); }
  function openChallenges() {
    leaveTraining(); setScreen('puzzle'); renderFeature();
    if (!puzzleList.length && !puzzleLoading) loadChallengeBatch();
  }
  function openCore(m) {
    leaveTraining();
    setScreen('core');
    if (stash) { gA = stash.g; flipA = stash.flip; fut = stash.fut || []; editing = 0; stash = null; sel = null; legal = []; hint = null; view = null; vg = null; last = []; }
    if (m === 'a' || (m === 'p' && !active)) { const S = typeof BOT_SLUG !== 'undefined' ? BOT_SLUG : [], pl = state.preferences.levelIds || (state.preferences.levelIds = {}); const id = pl[m] || (m === 'a' ? 'cagnus-marlsen' : 'tavinho'); lv = Math.max(0, S.indexOf(id)); }
    main.dataset.mode = m;
    featureView.innerHTML = '';
    if (typeof ensureStockfish === 'function') ensureStockfish();
    setMode(m);
    updateNav();
  }
  let navigating = false;
  const routeTarget = hash => hash === '#amigos' ? 'friends' : /^#jogar\/[\w-]+$/.test(hash) ? 'play' : Object.keys(ROUTES).find(k => '#' + ROUTES[k] === hash);
  // link direto para um desafiante (#jogar/<id>): respeita o bloqueio do Modo História
  function openBotLink(hash) { const m = /^#jogar\/([\w-]+)$/.exec(hash || ''); if (!m) return; setTimeout(() => { try { window.dcOpenBotSlug && window.dcOpenBotSlug(m[1]); } catch (_) {} }, 80); }
  function go(target, opts = {}) {
    const push = opts.push !== false;
    navigating = true;
    const fn = { home: showHome, lessons: showLessons, challenges: openChallenges, play: () => openCore('p'), review: () => openCore('r'), analyze: () => openCore('a'), settings: showSettings, friends: showFriends, story: showStory }[target];
    if (!fn) { navigating = false; return; }
    try { fn(); } finally { navigating = false; }
    if (push) { const h = '#' + ROUTES[target]; if (location.hash !== h) { try { history.pushState({ t: target }, '', h); } catch (_) {} } }
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', () => { go(routeTarget(location.hash) || 'home', { push: false }); openBotLink(location.hash); });

  function reviewGame(id) {
    const game = state.history.find(item => item.id === id);
    go('review');
    if (!game || !game.pgn) return;
    const input = byId('rpgn');
    if (input) input.value = game.pgn;
    const button = document.querySelector('[data-a="rvl"]');
    if (button) button.click();
  }

  /* ------------------------------------------------------------------ eventos */
  document.addEventListener('change', event => {
    const t = event.target;
    if (t.matches && t.matches('[data-fx-select]')) {
      if (t.dataset.fxSelect === 'difficulty') puzzleDifficulty = t.value;
      if (t.dataset.fxSelect === 'theme') puzzleTheme = t.value;
      puzzleList = []; puzzleFiles = []; puzzleFileCursor = 0; puzzleLoadMessage = '';
      renderFeature(); loadChallengeBatch();
    } else if (t.matches && t.matches('[data-fx-toggle]')) {
      state.preferences[t.dataset.fxToggle] = t.checked; applyPreferences(); persist();
      if (t.dataset.fxToggle === 'sound' && t.checked) { try { snd('move'); } catch (_) {} }
    } else if (t.matches && t.matches('[data-fx-range]')) {
      persist(); if (t.dataset.fxRange === 'sfxVol') { try { snd('move'); } catch (_) {} }
    } else if (t.matches && t.matches('[data-fx-color]')) {
      state.preferences[t.dataset.fxColor] = t.value; state.preferences.board = 'custom'; applyPreferences(); persist(); renderFeature();
    } else if (t.id === 'fx-import' && t.files && t.files[0]) { importData(t.files[0]); t.value = ''; }
  });
  document.addEventListener('input', event => {
    const t = event.target;
    if (t.matches && t.matches('[data-fx-color]')) { state.preferences[t.dataset.fxColor] = t.value; state.preferences.board = 'custom'; applyPreferences(); }
    if (t.matches && t.matches('[data-fx-range]')) { const k = t.dataset.fxRange; state.preferences[k] = +t.value; const o = document.querySelector(`[data-out="${k}"]`); if (o) o.textContent = t.value + '%'; applyPreferences(); }
  });
  document.addEventListener('click', event => {
    if (event.target.closest && event.target.closest('#bSn')) { state.preferences.muteAll = !state.preferences.muteAll; persist(); applyPreferences(); if (screen === 'settings') renderFeature(); return; }
    const lvButton = event.target.closest && event.target.closest('[data-a="lv"],[data-a="bot"]');
    if (lvButton && screen === 'core' && (curMode() === 'a' || curMode() === 'p')) { state.preferences.levels[curMode()] = lv; (state.preferences.levelIds || (state.preferences.levelIds = {}))[curMode()] = (typeof BOT_SLUG !== 'undefined' ? BOT_SLUG[lv] : ''); persist(); }
    if (event.target.matches && event.target.matches('[data-completion-backdrop]')) { dismissCompletion(); return; }
    const button = event.target.closest && event.target.closest('[data-fx]');
    if (!button) return;
    const action = button.dataset.fx;
    if (action.startsWith('nav-')) { event.preventDefault(); return go(action.slice(4)); }
    switch (action) {
      case 'dismiss-completion': return dismissCompletion();
      case 'next-completion-puzzle': dismissCompletion(); return nextPuzzle();
      case 'start-lesson': return startLesson(button.dataset.lessonId, button.dataset.side || undefined);
      case 'lesson-filter': lessonFilter = button.dataset.value; return renderFeature();
      case 'lesson-side': lessonSideChoice = button.dataset.value; return renderFeature();
      case 'lesson-list': clearTimeout(lessonTimer); lessonRun = null; lessonFeedback = null; busy = 0; return renderFeature();
      case 'lesson-hint': return lessonHint();
      case 'lesson-guide': if (lessonRun) { lessonRun.guided = !lessonRun.guided; if (!lessonRun.guided) lessonRun.reveal = false; render(); renderFeature(); } return;
      case 'lesson-restart': return lessonRun && startLesson(lessonRun.id, lessonRun.side, true);
      case 'lesson-other-side': { const run = lessonRun; dismissCompletion(); return run && startLesson(run.id, run.side === 'w' ? 'b' : 'w', true); }
      case 'lesson-next': { const run = lessonRun; dismissCompletion(); if (!run) return; const i = LESSONS.findIndex(l => l.id === run.id); const nl = LESSONS[(i + 1) % LESSONS.length]; return startLesson(nl.id, nl.s); }
      case 'quick-puzzle': return quickPuzzle();
      case 'load-puzzles': case 'retry-puzzles': return loadChallengeBatch();
      case 'select-puzzle': return startPuzzle(puzzleList.find(p => p.id === button.dataset.puzzleId));
      case 'puzzle-hint': return puzzleHint();
      case 'puzzle-solution': return puzzleSolution();
      case 'puzzle-restart': return puzzleRun && startPuzzle(puzzleRun.puzzle);
      case 'next-puzzle': return nextPuzzle();
      case 'puzzle-list': clearTimeout(puzzleTimer); puzzleRun = null; busy = 0; return renderFeature();
      case 'review-game': return reviewGame(button.dataset.gameId);
      case 'set-board': state.preferences.board = button.dataset.value; applyPreferences(); persist(); return renderFeature();
      case 'set-pieces': state.preferences.pieces = button.dataset.value; applyPreferences(); persist(); renderFeature(); return render();
      case 'set-move-sound': state.preferences.moveSound = button.dataset.value; applyPreferences(); persist(); renderFeature(); return previewMoveSound();
      case 'music-track': { state.preferences.music = true; state.preferences.muteAll = false; music.touched = true; persist(); applyPreferences();
        const k = button.dataset.list === 'battle' ? 'battle' : 'menu'; if (k !== music.ctx) { const f = cur(); if (f.el) f.el.pause(); music.ctx = k; }
        playIn(cur(), +button.dataset.i); return renderFeature(); }
      case 'music-next': music.touched = true; playIn(cur(), nextIndex(cur())); return;
      case 'music-prev': { music.touched = true; const pl = cur(); playIn(pl, (pl.i + pl.list.length - 1) % pl.list.length); return; }
      case 'change-char': if (window.DeepchessProfile) DeepchessProfile.changeChar(); return;
      case 'set-lang': if (window.DCI18N) DCI18N.set(button.dataset.value).then(() => renderFeature()); return;
      case 'set-theme': state.preferences.theme = button.dataset.value; applyPreferences(); persist(); return renderFeature();
      case 'reset-prefs': state.preferences = { ...clone(DEFAULTS.preferences), levels: state.preferences.levels }; applyPreferences(); persist(); return renderFeature();
      case 'export-data': return exportData();
      case 'import-data': return byId('fx-import')?.click();
      case 'erase-data': return eraseData(button);
    }
  });
  document.addEventListener('keydown', event => {
    if (completionNotice) {
      const dialog = document.querySelector('.completion-dialog');
      if (event.key === 'Escape') { dismissCompletion(); return; }
      if (event.key === 'Tab' && dialog) {
        const controls = [...dialog.querySelectorAll('button:not([disabled])')];
        if (!controls.length) return;
        const first = controls[0], lastBtn = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); lastBtn.focus(); }
        else if (!event.shiftKey && document.activeElement === lastBtn) { event.preventDefault(); first.focus(); }
      }
      return;
    }
    if (event.key === 'Enter' && event.target.classList && event.target.classList.contains('logo')) { go('home'); return; }
    const tag = (event.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.closest?.('#bd') || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((screen === 'core' || screen === 'lesson') && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const btn = document.querySelector(`#mvc [data-a="vn"][data-d="${event.key === 'ArrowLeft' ? '-' : '+'}"]`);
      if (btn) { event.preventDefault(); btn.click(); }
    }
  });

  /* ------------------------------------------------------------------ início */
  const qv = byId('rvi');
  if (qv && !byId('rv-recent')) qv.insertAdjacentHTML('beforeend', '<div class="lbl">Partidas recentes</div><div id="rv-recent" class="game-history"></div>');
  buildChrome();
  applyPreferences();
  // partidas online entram no histórico (e podem ser revisadas)
  function addHistory(item) { state.history.unshift(item); state.history = state.history.slice(0, 100); persist(); }
  window.XadrezFeature = { state, persist, addHistory, reviewGame, toast, refreshMusic: () => { try { setContext(battleNow() ? 'battle' : 'menu'); } catch (_) {} }, go, startLesson, startPuzzle, describeMove, LESSONS, get screen() { return screen; }, get lessonRun() { return lessonRun; }, get puzzleRun() { return puzzleRun; }, quickPuzzle };
  go(routeTarget(location.hash) || 'home', { push: false });
  openBotLink(location.hash);
})();
