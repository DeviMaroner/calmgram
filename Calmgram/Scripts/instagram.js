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
