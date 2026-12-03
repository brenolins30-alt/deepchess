/* ==========================================================================
   DeepChess — tela de título + abertura em vídeo
   Ordem: tela de título ("Pressione para iniciar") → vídeo com as cenas (com som)
   → abertura da logo (deepchess-intro.js), que termina em "Pressione para
   prosseguir" → site.
   O toque em "iniciar" também libera o som no navegador (sem ele, celulares e
   Safari não deixam tocar nada).
   window.dcClickSound() toca o som dos botões (respeita Silenciar tudo e o
   volume dos efeitos).
   ========================================================================== */
(() => {
  'use strict';
  if (window.DeepChessVideoIntro) return;
  const root = document.documentElement;
  const SRC = 'abertura/deepchess-abertura-cenas.mp4?v=3';
  // o vídeo tem os nomes dos personagens escritos: uma versão por idioma
  const srcFor = l => (l === 'en' || l === 'es') ? `abertura/deepchess-abertura-cenas-${l}.mp4?v=3` : SRC;
  const curLang = () => (window.DCI18N && window.DCI18N.lang) || 'pt';
  const BG = 'abertura/deepchess-abertura-fundo.jpg';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefs = () => { try { return (JSON.parse(localStorage.getItem('xadrezpro_features_v1') || '{}').preferences) || {}; } catch { return {}; } };
  const muted = () => !!prefs().muteAll;

  /* ---------- som dos botões ---------- */
  // dois sons: "especial" (iniciar, prosseguir, escolha de personagem) e o clique comum dos menus
  const clickBase = {};
  window.dcClickSound = (kind) => {
    const p = prefs();
    if (p.muteAll || p.sound === false) return;
    const vol = Math.max(0, Math.min(1, (p.sfxVol == null ? 85 : +p.sfxVol) / 100));
    if (vol <= 0) return;
    try {
      const k = kind === 'special' ? 'special' : 'menu';
      clickBase[k] = clickBase[k] || new Audio(k === 'special' ? 'sounds/botao-especial.mp3' : 'sounds/botao.mp3');
      const a = clickBase[k].cloneNode(); a.volume = vol * (k === 'special' ? 0.8 : 0.9);
      a.play().catch(() => {});
    } catch {}
  };

  /* ---------- alto-falante (o mesmo do topo do site) ---------- */
  window.dcSpeakerIcon = on => `<svg class="spk" viewBox="0 0 64 64" width="26" height="26" aria-hidden="true" fill="none" stroke="#3d4548" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="24" width="12" height="16" rx="4" fill="#fff"/><path d="M23 24 L37 13.5 Q41 11 41 15.5 V48.5 Q41 53 37 50.5 L23 40 Z" fill="#14cfcf"/>${on ? '<path d="M47 27.5a6.5 6.5 0 0 1 0 9"/><path d="M51.5 22.5a13 13 0 0 1 0 19"/><path d="M56 17.5a20 20 0 0 1 0 29"/>' : '<path d="M48 25 L58 39M58 25 L48 39"/>'}</svg>`;
  // liga/desliga todo o som (mesmo que "Silenciar tudo") e avisa o resto do site
  window.dcSetMute = m => {
    try { const st = JSON.parse(localStorage.getItem('xadrezpro_features_v1') || '{}'); st.preferences = Object.assign({}, st.preferences, { muteAll: !!m }); localStorage.setItem('xadrezpro_features_v1', JSON.stringify(st)); } catch {}
    window.dispatchEvent(new CustomEvent('deepchess:mute', { detail: { muted: !!m } }));
  };
  window.dcSpeakerButton = (onToggle) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dc-spk-btn';
    const paint = () => { const on = !muted(); b.innerHTML = window.dcSpeakerIcon(on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Silenciar tudo' : 'Ligar o som'); b.title = on ? 'Silenciar tudo' : 'Ligar o som'; };
    b.addEventListener('click', () => { const m = !muted(); window.dcSetMute(m); paint(); onToggle && onToggle(m); });
    paint(); b.repaint = paint;
    return b;
  };

  // testes automatizados podem desligar a abertura (window.__dcNoIntro = true)
  // depois de entrar na conta a página recarrega uma vez: nessa volta não repete a abertura
  let skipOnce = false; try { skipOnce = sessionStorage.getItem('dc-skip-intro') === '1'; sessionStorage.removeItem('dc-skip-intro'); } catch (_) {}
  if (window.__dcNoIntro || skipOnce) { window.DeepChessVideoIntro = { skipped: true }; return; }
  const logoIntro = () => { try { if (window.DeepChessIntro) return window.DeepChessIntro.play(); } catch {} return Promise.resolve(false); };

  root.classList.add('deepchess-video-active');
  const css = document.createElement('style');
  css.textContent = `
    html.deepchess-video-active { overflow: hidden; }
    html.deepchess-video-active body::before { content: ""; position: fixed; inset: 0; z-index: 2147483640; background: #0b1240; }
    #dc-video { position: fixed; inset: 0; z-index: 2147483646; background: #0b1240 center/cover no-repeat; display: grid; place-items: center; overflow: hidden; }
    #dc-video video { width: 100%; height: 100%; object-fit: contain; background: #0b1240; }
    #dc-video .dcv-actions { position: absolute; right: max(16px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); display: flex; gap: 8px; }
    #dc-video .dcv-btn { min-height: 44px; padding: 8px 16px; border: 2px solid #0a1240; border-radius: 8px; background: linear-gradient(180deg, #4d70e0, #2c48b8); color: #fff; font: 600 15px/1.2 "Pixelify Sans", system-ui, sans-serif; cursor: pointer; box-shadow: inset 0 2px 0 rgba(255,255,255,.35), inset 0 -3px 0 rgba(0,0,0,.3); }
    .dc-spk-btn, .deepchess-intro__actions .dc-spk-btn, #dc-video .dc-spk-btn { width: 52px !important; min-width: 52px; height: 46px; padding: 0 !important; display: inline-grid; place-items: center; border: 2px solid #0a1240 !important; border-radius: 8px; cursor: pointer; background: linear-gradient(180deg, #fff7d6, #e9dfb5) !important; box-shadow: inset 0 2px 0 rgba(255,255,255,.6), inset 0 -3px 0 rgba(0,0,0,.18) !important; }
    .dc-spk-btn[hidden] { display: none; }
    .dc-spk-btn svg, .deepchess-intro__actions .dc-spk-btn svg, #dc-video .dc-spk-btn svg { width: 32px !important; height: 32px !important; display: block; }
    .dc-spk-btn:focus-visible { outline: 3px solid #ffd23f; outline-offset: 3px; }
    #dc-video .dcv-btn:focus-visible, #dc-video .dcv-start:focus-visible { outline: 3px solid #ffd23f; outline-offset: 4px; }
    #dc-video.title { background-image: url(${BG}); }
    #dc-video.title::before { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 55%, rgba(8,12,40,.55)); }
    #dc-video .dcv-start { position: absolute; left: 50%; bottom: max(12vh, 70px); transform: translateX(-50%); display: inline-block; padding: 16px 30px; border-radius: 10px; cursor: pointer; white-space: nowrap;
      background: rgba(10,18,64,.86); color: #ffd23f; font: 700 clamp(18px, 3vw, 28px)/1.2 "Pixelify Sans", "Press Start 2P", system-ui, sans-serif; letter-spacing: .08em; text-transform: uppercase; text-shadow: 2px 2px 0 #172151;
      box-shadow: 0 0 0 2px #0a1240, inset 0 0 0 2px #eef1ff, 6px 6px 0 2px rgba(8,12,40,.45); animation: dcv-blink 1.1s steps(2, end) infinite; user-select: none; -webkit-user-select: none; }
    #dc-video .dcv-start:hover { animation-play-state: paused; }
    #dc-video .dcv-langs { position: absolute; left: 50%; bottom: max(calc(12vh + 84px), 150px); transform: translateX(-50%); display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; width: max-content; max-width: calc(100vw - 24px); }
    #dc-video .dcv-lang { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 10px; cursor: pointer; background: rgba(10,18,64,.78); color: #eef1ff; font: 600 15px/1.2 "Pixelify Sans", system-ui, sans-serif; box-shadow: 0 0 0 2px #0a1240, inset 0 0 0 2px rgba(238,241,255,.35); user-select: none; -webkit-user-select: none; }
    #dc-video .dcv-lang span { font-size: 18px; }
    #dc-video .dcv-lang.on { background: #ffd23f; color: #172151; box-shadow: 0 0 0 2px #0a1240, inset 0 0 0 2px #fff7d6; }
    #dc-video .dcv-lang:focus-visible { outline: 3px solid #ffd23f; outline-offset: 3px; }
    @keyframes dcv-blink { 50% { color: #fff7d6; text-shadow: 2px 2px 0 #c2185b; } }
    #dc-video.out { animation: dcv-out .35s steps(6, end) forwards; }
    @keyframes dcv-out { to { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { #dc-video .dcv-start { animation: none; } }
    @media (orientation: portrait) { #dc-video.title { background-size: 100% auto; background-position: center 38%; background-color: #1b2160; } #dc-video .dcv-start { bottom: max(22vh, 90px); } #dc-video .dcv-langs { bottom: max(calc(22vh + 84px), 174px); } }
  `;
  document.head.append(css);

  const startButton = (label, onPress) => {
    const b = document.createElement('div');
    b.className = 'dcv-start'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.textContent = label;
    let used = false;
    const go = () => { if (used) return; used = true; window.dcClickSound('special'); onPress(); };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return b;
  };

  function build() {
    const box = document.createElement('div');
    box.id = 'dc-video'; box.className = 'title';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'DeepChess');
    document.body.append(box);
    // pré-carrega o vídeo enquanto a tela de título está aberta
    const v = document.createElement('video');
    v.src = srcFor(curLang()); v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    let done = false;

    const toLogo = () => {
      if (done) return; done = true;
      try { v.pause(); } catch {}
      box.classList.add('out');
      root.classList.remove('deepchess-video-active');
      setTimeout(() => box.remove(), 380);
      logoIntro();
    };

    const playVideo = () => {
      box.classList.remove('title'); box.replaceChildren();
      if (reduced) return toLogo();
      v.muted = muted();
      const actions = document.createElement('div'); actions.className = 'dcv-actions';
      const mute = window.dcSpeakerButton(m => { v.muted = m; if (!m) v.play().catch(() => {}); });
      mute.classList.add('dcv-spk');
      const skip = document.createElement('div'); skip.className = 'dcv-btn'; skip.setAttribute('role', 'button'); skip.tabIndex = 0; skip.textContent = 'Pular ▶▶';
      actions.append(mute, skip);
      box.append(v, actions);
      skip.addEventListener('click', () => { window.dcClickSound(); toLogo(); });
      [skip].forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }));
      v.addEventListener('ended', toLogo);
      v.addEventListener('error', toLogo);
      v.play().catch(() => { v.muted = true; v.play().catch(toLogo); });
    };

    // escolha de idioma, antes de começar
    const I = window.DCI18N;
    if (I) {
      if (!I.chosen()) { const nav = (navigator.language || 'pt').slice(0, 2).toLowerCase(); I.set(I.LANGS[nav] ? nav : 'pt'); }
      const langs = document.createElement('div'); langs.className = 'dcv-langs'; langs.setAttribute('role', 'radiogroup'); langs.setAttribute('aria-label', 'Idioma / Language'); langs.setAttribute('translate', 'no');
      const flags = { pt: '🇧🇷', en: '🇺🇸', es: '🇪🇸' };
      const paint = () => langs.querySelectorAll('[data-l]').forEach(b => { const on = b.dataset.l === I.lang; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
      Object.entries(I.LANGS).forEach(([id, label]) => {
        const b = document.createElement('div'); b.className = 'dcv-lang'; b.dataset.l = id; b.setAttribute('role', 'radio'); b.tabIndex = 0;
        b.innerHTML = `<span aria-hidden="true">${flags[id] || ''}</span>${label}`;
        const pick = e => { e.stopPropagation(); window.dcClickSound(); I.set(id).then(paint); paint(); const ns = srcFor(id); if (!v.src.endsWith(ns)) { v.src = ns; v.load(); } };
        b.addEventListener('click', pick);
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
        langs.append(b);
      });
      paint(); box.append(langs);
      if (!v.src.endsWith(srcFor(I.lang))) v.src = srcFor(I.lang);
    }
    box.append(startButton('Pressione para iniciar', playVideo));
    setTimeout(() => { const b = box.querySelector('.dcv-start'); if (b) b.focus({ preventScroll: true }); }, 50);
    addEventListener('keydown', e => { if (!done && e.key === 'Escape' && !box.classList.contains('title')) { e.preventDefault(); toLogo(); } }, true);
    window.DeepChessVideoIntro = { skip: toLogo };
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build, { once: true });
})();
