/* ==========================================================================
   DeepChess — idiomas (Português, English, Español)
   O site é escrito em português. Este arquivo traduz a página na hora:
   observa o DOM e troca textos e atributos (title, placeholder, aria-label, alt)
   usando os dicionários em i18n/en.js e i18n/es.js.
   - Chave = frase em português (sem espaços nas pontas).
   - Números viram "#": "Lance 3 de 9" procura "Lance # de #" e devolve os números
     na mesma ordem (ex.: "Move # of #").
   - Elementos com translate="no" (nomes, chat) não são traduzidos.
   window.DCI18N = { lang, set(lang), t(texto), ready }   ·   localStorage "dc-lang"
   ========================================================================== */
(function () {
  'use strict';
  const LANGS = { pt: 'Português', en: 'English', es: 'Español' };
  const HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es' };
  let lang = 'pt';
  try { const v = localStorage.getItem('dc-lang'); if (LANGS[v]) lang = v; } catch (_) {}
  const dicts = {};                 // lang -> Map(pt -> tradução)
  const tdicts = {};                // lang -> Map(modelo com # -> tradução com #)
  const rules = {};                 // lang -> [[RegExp, função]]
  const orig = new WeakMap(), done = new WeakMap();
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  const NUM = /\d+(?:[.,:]\d+)*/g;
  const cache = new Map();
  let observer = null, busy = false;
  const missing = window.__dcI18nDebug ? new Set() : null;   // testes: frases sem tradução

  const hasWords = s => /[A-Za-zÀ-ÿ]{2}/.test(s);
  function tr(s) {
    if (lang === 'pt' || !s || !hasWords(s)) return s;
    const key = lang + '\u0001' + s;
    if (cache.has(key)) return cache.get(key);
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
    let out = null;
    const d = dicts[lang];
    if (d) {
      out = d.get(core);
      if (out == null && NUM.test(core)) {
        NUM.lastIndex = 0;
        const nums = core.match(NUM), tpl = core.replace(NUM, '#'), t = tdicts[lang].get(tpl);
        if (t != null) { let i = 0; out = t.replace(/#/g, () => nums[i++] ?? '#'); }
      }
      NUM.lastIndex = 0;
      if (out == null) for (const [re, f] of rules[lang] || []) { const mm = core.match(re); if (mm) { const r = f(mm, tr); if (r != null) { out = r; break; } } }
    }
    if (out == null && d && missing) missing.add(core);
    const res = out == null ? s : m[1] + out + m[3];
    if (d) { if (cache.size > 20000) cache.clear(); cache.set(key, res); }
    return res;
  }
  // não traduz dentro de script/style/textarea nem onde o translate mais próximo for "no" (nomes, chat)
  const skip = el => { if (!el || !el.closest) return false; if (el.closest('script,style,textarea,code,pre')) return true; const t = el.closest('[translate]'); return !!t && t.getAttribute('translate') === 'no'; };

  function doText(n) {
    const cur = n.data;
    if (done.get(n) !== cur) orig.set(n, cur);          // o app mudou o texto: esse é o novo original
    const o = orig.get(n), t = tr(o);
    if (t !== cur) n.data = t;
    done.set(n, t);
  }
  function doAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a), k = 'i18n-' + a;
      let o = el[k];
      if (el[k + 'Out'] !== cur) o = el[k] = cur;
      const t = tr(o);
      if (t !== cur) el.setAttribute(a, t);
      el[k + 'Out'] = t;
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skip(root.parentElement)) doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (root.matches('script,style,textarea,code,pre')) return; if (!skip(root)) doAttrs(root); }
    const w = document.createTreeWalker(root, 5 /* elementos e textos */, {
      acceptNode: n => n.nodeType === 1 && n.matches('script,style,textarea,code,pre') ? 2 : 1
    });
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) { if (hasWords(n.data) && !skip(n.parentElement)) doText(n); } else if (!skip(n)) doAttrs(n); }
  }
  function translateAll() {
    busy = true;
    try { walk(document.documentElement); } finally { busy = false; }
  }
  function start() {
    if (observer) return;
    observer = new MutationObserver(muts => {
      if (busy) return; busy = true;
      try {
        for (const m of muts) {
          if (m.type === 'characterData') { if (!skip(m.target.parentElement) && hasWords(m.target.data)) doText(m.target); }
          else if (m.type === 'attributes') { if (!skip(m.target)) doAttrs(m.target); }
          else m.addedNodes.forEach(walk);
        }
      } finally { busy = false; }
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    translateAll();
  }

  const loading = {};
  function load(l) {
    if (l === 'pt' || dicts[l]) return Promise.resolve();
    if (loading[l]) return loading[l];
    return (loading[l] = new Promise(res => {
      const s = document.createElement('script');
      s.src = 'i18n/' + l + '.js?v=1'; s.onload = s.onerror = () => res();
      (document.head || document.documentElement).appendChild(s);
    }));
  }
  function setLang(l) {
    if (!LANGS[l]) return Promise.resolve();
    lang = l; cache.clear();
    try { localStorage.setItem('dc-lang', l); } catch (_) {}
    document.documentElement.lang = HTML_LANG[l];
    return load(l).then(() => { if (lang === l) { translateAll(); window.dispatchEvent(new CustomEvent('deepchess:lang', { detail: l })); } });
  }

  window.DCI18N = {
    LANGS,
    get lang() { return lang; },
    chosen: () => { try { return !!localStorage.getItem('dc-lang'); } catch (_) { return true; } },
    set: setLang,
    t: tr,
    missing,
    // dicionário: { "frase pt": "tradução" }; frases com # são modelos para números
    add(l, map, rx) {
      const d = dicts[l] || (dicts[l] = new Map()), td = tdicts[l] || (tdicts[l] = new Map());
      for (const k in map) { const v = map[k]; if (v == null || v === '') continue; d.set(k, v); if (k.includes('#')) td.set(k, v); }
      if (rx) (rules[l] || (rules[l] = [])).push(...rx);
      cache.clear();
      if (l === lang && observer) translateAll();
    }
  };
  document.documentElement.lang = HTML_LANG[lang];
  window.DCI18N.ready = load(lang);
  if (document.readyState === 'loading') { new MutationObserver((_, o) => { if (document.body) { o.disconnect(); start(); } }).observe(document.documentElement, { childList: true }); document.addEventListener('DOMContentLoaded', start, { once: true }); }
  else start();
})();
