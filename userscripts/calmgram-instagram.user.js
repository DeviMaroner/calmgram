// ==UserScript==
// @name         Calmgram – Instagram
// @description  Hides or blurs Reels, Shorts, Explore and feeds. Edit the settings below.
// @version      0.1
// @match        *://*.instagram.com/*
// @run-at       document-start
// @inject-into  page
// ==/UserScript==

// ---- Settings: "show" | "blur" | "black" | "hide" (igFeed also allows "following") ----
window.__calmConfig = {
  "igReels": "hide",
  "igAllowSharedReels": true,
  "igExplore": "blur",
  "igFeed": "show",
  "igHideSuggested": true,
  "igFeedLimit": 0,
  "ytShorts": "hide",
  "ytHome": "blur",
  "ytHideRelated": true,
  "noAutoplay": true
};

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
// Instagram (www.instagram.com mobile web) rules.
// Instagram scrambles its CSS class names, so everything here keys off URLs, tags and text.
(() => {
  const C = window.__calm;
  if (!C || C.site) return;
  C.site = 'instagram';
  const cfg = C.cfg;

  const reelsOff = cfg.igReels && cfg.igReels !== 'show';
  const feedMode = cfg.igFeed || 'show';
  // Labels Instagram puts in the header of suggested / sponsored posts (English + German).
  const SUGGESTED = /(Suggested for you|Suggested posts|Sponsored|Paid partnership|Vorschläge für dich|Vorgeschlagen|Gesponsert|Bezahlte Partnerschaft)/i;

  C.blockRule = (url) => {
    const p = url.pathname;
    if (reelsOff) {
      const isReelsTab = p === '/reels' || p === '/reels/';
      const isSingleReel = p.startsWith('/reel/') || (p.startsWith('/reels/') && !isReelsTab);
      if (isReelsTab || (isSingleReel && !cfg.igAllowSharedReels)) {
        return { to: feedMode === 'following' ? '/?variant=following' : '/', message: 'Reels are switched off' };
      }
    }
    if (feedMode === 'following' && p === '/' && url.searchParams.get('variant') !== 'following') {
      return { to: '/?variant=following' };
    }
    return null;
  };

  const postKey = (article) => {
    const link = article.querySelector('a[href^="/p/"], a[href*="/reel/"]');
    return link ? link.getAttribute('href') : null;
  };

  const seen = [];

  C.rules.push((path) => {
    // Reels tab in the bottom bar.
    if (reelsOff) C.applyAll('a[href="/reels/"], a[href="/reels"]', 'hide');

    // Home feed.
    if (path === '/') {
      const articles = Array.from(document.querySelectorAll('main article, article'));
      let lastShown = null;
      let cut = false;

      for (const art of articles) {
        if (art.dataset.calmRevealed) { lastShown = art; continue; }

        const header = art.querySelector('header');
        const headerText = header ? header.innerText.slice(0, 300) : '';
        if (cfg.igHideSuggested && SUGGESTED.test(headerText)) { C.apply(art, 'hide'); continue; }

        if (cfg.igFeedLimit > 0) {
          const key = postKey(art);
          if (key && !seen.includes(key)) seen.push(key);
          if (key && seen.indexOf(key) >= cfg.igFeedLimit) { C.apply(art, 'hide'); cut = true; continue; }
        }

        const isReel = !!art.querySelector('a[href*="/reel/"]');
        if (isReel && reelsOff) { C.apply(art, cfg.igReels, 'Reel · tap to show'); continue; }

        if (['blur', 'black', 'hide'].includes(feedMode)) {
          C.apply(art, feedMode, 'Post · tap to show');
          if (feedMode !== 'hide') lastShown = art;
          continue;
        }
        lastShown = art;
      }

      if (cut && lastShown && lastShown.nextSibling) {
        C.card('calm-feed-end', lastShown.nextSibling, "That's it for now",
          `You've seen ${cfg.igFeedLimit} posts. Stories, DMs and search still work.`);
      }
      if (feedMode === 'hide' && articles.length) {
        C.card('calm-feed-hidden', articles[0], 'Feed is off', 'Stories, messages and search are still here.');
      }
      // "Suggested for you" account carousels outside of articles.
      if (cfg.igHideSuggested) {
        document.querySelectorAll('main span, main div[role="button"]').forEach((el) => {
          if (el.childElementCount === 0 && /^(Suggested for you|Vorschläge für dich)$/i.test(el.textContent.trim())) {
            const block = el.closest('article') || el.closest('main > div > div > div');
            if (block && block !== document.querySelector('main > div')) C.apply(block, 'hide');
          }
        });
      }
    }

    // Explore grid (the search page keeps working; only the post tiles are treated).
    if (path.startsWith('/explore') && cfg.igExplore && cfg.igExplore !== 'show') {
      C.applyAll('main a[href^="/p/"], main a[href*="/reel/"]', cfg.igExplore, 'Tap');
    }

    // Reels inside the "Reels" tab of profiles.
    if (reelsOff && /^\/[^/]+\/reels\/?$/.test(path)) {
      C.applyAll('main a[href*="/reel/"]', cfg.igReels, 'Tap');
    }
  });
})();
