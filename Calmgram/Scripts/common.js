// Shared filter engine, injected at document start before the site's own script.
// The site script registers `C.rules` (run on every DOM change) and `C.blockRule` (URL check).
(() => {
  if (window.__calm) return;

  const cfg = window.__calmConfig || {};
  const C = (window.__calm = { cfg, rules: [], blockRule: null });

  // ---------- Styles ----------
  const style = document.createElement('style');
  style.textContent = `
    .calm-hide { display: none !important; }
    .calm-blur, .calm-black { position: relative !important; overflow: hidden !important; cursor: pointer; }
    .calm-blur > * { filter: blur(26px) saturate(0.6) !important; pointer-events: none !important; }
    .calm-black > * { filter: brightness(0) !important; pointer-events: none !important; }
    .calm-blur::after, .calm-black::after {
      content: attr(data-calm-label);
      position: absolute; inset: 0; z-index: 5;
      display: flex; align-items: center; justify-content: center; text-align: center;
      font: 600 13px -apple-system, system-ui, sans-serif; color: #fff;
      text-shadow: 0 1px 3px rgba(0,0,0,.7); pointer-events: none;
    }
    .calm-card {
      margin: 24px 16px; padding: 20px; border-radius: 14px; text-align: center;
      font: 15px -apple-system, system-ui, sans-serif; line-height: 1.4;
      background: rgba(127,127,127,.12); color: inherit;
    }
    .calm-card b { display: block; font-size: 17px; margin-bottom: 4px; }
  `;
  (document.head || document.documentElement).appendChild(style);

  // ---------- Helpers ----------
  C.post = (msg) => {
    try { window.webkit.messageHandlers.calm.postMessage(msg); } catch (_) {}
  };

  /** Applies show / blur / black / hide to an element. Revealed elements are left alone. */
  C.apply = (el, mode, label) => {
    if (!el || el.dataset.calmRevealed) return;
    const want = mode === 'hide' ? 'calm-hide' : mode === 'blur' ? 'calm-blur' : mode === 'black' ? 'calm-black' : null;
    for (const cls of ['calm-hide', 'calm-blur', 'calm-black']) {
      if (cls !== want && el.classList.contains(cls)) el.classList.remove(cls);
    }
    if (want && !el.classList.contains(want)) {
      el.classList.add(want);
      if (want !== 'calm-hide') el.dataset.calmLabel = label || 'Tap to show';
    }
  };

  C.applyAll = (selector, mode, label, pick) => {
    if (!mode || mode === 'show') return;
    document.querySelectorAll(selector).forEach((node) => {
      C.apply(pick ? pick(node) : node, mode, label);
    });
  };

  /** Inserts one info card (by id) before `anchor`. */
  C.card = (id, anchor, title, text) => {
    if (!anchor || document.getElementById(id)) return;
    const card = document.createElement('div');
    card.id = id;
    card.className = 'calm-card';
    card.innerHTML = `<b></b><span></span>`;
    card.querySelector('b').textContent = title;
    card.querySelector('span').textContent = text;
    anchor.parentNode.insertBefore(card, anchor);
  };

  // Tap a blurred / blacked-out element to reveal it (first tap only reveals).
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('.calm-blur, .calm-black');
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    el.classList.remove('calm-blur', 'calm-black');
    el.dataset.calmRevealed = '1';
  }, true);

  // ---------- Run rules on DOM changes ----------
  let scheduled = false;
  const run = () => {
    scheduled = false;
    for (const rule of C.rules) {
      try { rule(location.pathname); } catch (err) { console.warn('[calm] rule failed', err); }
    }
  };
  C.schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(run);
  };
  new MutationObserver(C.schedule).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', C.schedule);

  // ---------- Block URLs, including single-page-app navigation ----------
  const checkURL = () => {
    if (!C.blockRule) return;
    const verdict = C.blockRule(new URL(location.href));
    if (!verdict) return;
    if (verdict.message) C.post({ type: 'blocked', message: verdict.message });
    location.replace(verdict.to);
  };
  for (const name of ['pushState', 'replaceState']) {
    const original = history[name];
    history[name] = function (...args) {
      const result = original.apply(this, args);
      checkURL();
      C.schedule();
      return result;
    };
  }
  window.addEventListener('popstate', () => { checkURL(); C.schedule(); });
  setTimeout(checkURL, 0);

  // ---------- Stop autoplay: media may only start within a few seconds of a tap ----------
  if (cfg.noAutoplay) {
    let lastTap = 0;
    document.addEventListener('click', () => { lastTap = Date.now(); }, true);
    document.addEventListener('play', (e) => {
      const media = e.target;
      if (!(media instanceof HTMLMediaElement)) return;
      if (media.dataset.calmUserPlay) return;
      if (Date.now() - lastTap < 8000) {
        media.dataset.calmUserPlay = '1';
      } else {
        media.pause();
      }
    }, true);
  }
})();
