/* ==========================================================================
   DeepChess — pop-up de novidades
   Aparece uma vez por pessoa a cada versão (NEWS_ID). Quem é novo no site
   (ainda não viu o tutorial) não recebe o aviso: já vai conhecer tudo agora.
   A marca fica em localStorage "dc-news-seen" e vai junto com a conta na nuvem.
   Para anunciar uma nova leva: troque NEWS_ID e a lista ITEMS.
   ========================================================================== */
(function () {
  'use strict';
  const NEWS_ID = '2026-12-historia';
  const KEY = 'dc-news-seen';
  const ITEMS = [
    ['📖', 'Modo História', 'Uma jornada em 4 áreas, do Parque do Bairro ao Campeonato do Coliseu, até a final contra o Cagnus. Cada desafiante vencido na história fica liberado em Encontre um desafiante.'],
    ['⚔', '15 novos desafiantes', 'De Pingo (200) até Áurea Xeque (2775): agora são 22 adversários, cada um com seu jeito de jogar, falas e expressões. O Cagnus continua sendo o chefe final.'],
    ['🎬', 'Nova abertura animada', 'Uma abertura novinha, com música, pra começar o jogo em grande estilo.'],
    ['🎭', 'Troque de personagem', 'Enjoou do seu visual? Agora dá pra trocar quantas vezes quiser em Configurações.'],
    ['🤫', 'Um segredo no elenco', 'Tem um personagem escondido na escolha de personagem. Como liberar? Descubra sozinho.'],
    ['📱', 'Celular mais redondo', 'O layout no celular ficou mais leve e a área Online abre direitinho.']
  ];
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  if (get(KEY) === NEWS_ID) return;
  // quem chegou agora (sem tutorial visto) não precisa do aviso de novidades
  if (!get('xr_tutorial_done')) { set(KEY, NEWS_ID); return; }

  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const busy = () => {
    const h = document.documentElement.className;
    if (/deepchess-(video|intro)-(active|pending)/.test(h)) return true;
    const gate = document.getElementById('gate'); if (gate && !gate.hidden) return true;
    if (document.getElementById('tut') || document.querySelector('.tut-layer,.tut-root')) return true;
    if (window.DeepchessProfile && !window.DeepchessProfile.complete()) return true;
    if (window.DCOnline && window.DCOnline.playing && window.DCOnline.playing()) return true;
    return false;
  };
  function show() {
    if (get(KEY) === NEWS_ID || document.getElementById('dc-news')) return;
    const box = document.createElement('div');
    box.id = 'dc-news';
    box.innerHTML = `<div class="dcn-card card" role="dialog" aria-modal="true" aria-labelledby="dcn-t">
      <img class="dcn-cagnus" src="assets/cagnus/demonstrando.webp" alt="" width="150" height="150">
      <p class="eyebrow">Novidades no DeepChess</p><h2 id="dcn-t">Grande atualização!</h2>
      <div class="dcn-scroll"><ul class="dcn-list">${ITEMS.map(([i, t, d]) => `<li><span class="dcn-ico" aria-hidden="true">${i}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></li>`).join('')}</ul></div>
      <div class="row dcn-act"><button data-n="close">Fechar</button><button class="pri" data-n="online">Começar o Modo História ▶</button></div></div>`;
    document.body.appendChild(box);
    const done = to => {
      set(KEY, NEWS_ID);
      try { window.DCCloud && window.DCCloud.pushProgress && window.DCCloud.pushProgress(); } catch (_) {}
      box.remove(); removeEventListener('keydown', onKey, true);
      if (to) try { window.XadrezFeature.go(to); } catch (_) {}
    };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); done(); } };
    addEventListener('keydown', onKey, true);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-n]');
      if (b) return done(b.dataset.n === 'online' ? 'story' : null);
      if (e.target === box) done();
    });
    setTimeout(() => { const b = box.querySelector('.pri'); if (b) b.focus({ preventScroll: true }); }, 50);
  }
  // espera abertura, tutorial, login e escolha de personagem terminarem
  let tries = 0;
  const wait = () => { if (get(KEY) === NEWS_ID) return; if (busy()) { if (++tries < 900) setTimeout(wait, 1000); return; } setTimeout(() => { if (!busy()) show(); else wait(); }, 900); };
  if (document.readyState === 'complete') wait(); else addEventListener('load', wait, { once: true });
})();
