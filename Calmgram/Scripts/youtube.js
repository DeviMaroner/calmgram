// YouTube (m.youtube.com) rules.
(() => {
  const C = window.__calm;
  if (!C || C.site) return;
  C.site = 'youtube';
  const cfg = C.cfg;

  const shortsOff = cfg.ytShorts && cfg.ytShorts !== 'show';

  C.blockRule = (url) => {
    if (!shortsOff || !url.pathname.startsWith('/shorts')) return null;
    const id = url.pathname.split('/')[2];
    // A shared Short still opens, but as a normal video without the swipe feed.
    return id ? { to: '/watch?v=' + id, message: 'Opened as a normal video' }
              : { to: '/', message: 'Shorts are switched off' };
  };

  const SHORTS_BLOCKS = [
    'ytm-reel-shelf-renderer',
    'ytm-shorts-lockup-view-model',
    'ytm-shorts-lockup-view-model-v2',
    'ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, ytm-reel-shelf-renderer)',
    'grid-shelf-view-model:has(ytm-shorts-lockup-view-model-v2, a[href^="/shorts/"])',
  ].join(',');

  const VIDEO_ITEMS = 'ytm-video-with-context-renderer, ytm-compact-video-renderer, ytm-rich-item-renderer, ytm-media-item';

  const RELATED = [
    'ytm-item-section-renderer[section-identifier="related-items"]',
    'ytm-single-column-watch-next-results-renderer ytm-item-section-renderer:has(ytm-video-with-context-renderer, ytm-compact-video-renderer)',
    'ytm-watch-next-secondary-results-renderer',
    '.ytp-endscreen-content', '.ytp-ce-element', '.ytm-autonav-bar',
  ].join(',');

  C.rules.push((path) => {
    if (shortsOff) {
      C.applyAll(SHORTS_BLOCKS, cfg.ytShorts, 'Shorts · tap to show');
      C.applyAll('a[href^="/shorts/"]', cfg.ytShorts, 'Short · tap to show', (a) => a.closest(VIDEO_ITEMS) || a);
      // Shorts button in the bottom bar.
      document.querySelectorAll('ytm-pivot-bar-item-renderer').forEach((item) => {
        if (item.querySelector('.pivot-shorts') || /^\s*Shorts\s*$/i.test(item.textContent)) C.apply(item, 'hide');
      });
    }

    if (path === '/' && cfg.ytHome && cfg.ytHome !== 'show') {
      const grid = document.querySelector('ytm-browse ytm-rich-grid-renderer, ytm-browse ytm-section-list-renderer');
      if (grid) {
        C.apply(grid, cfg.ytHome, 'Recommendations · tap to show');
        if (cfg.ytHome === 'hide') {
          C.card('calm-yt-home', grid, 'Home feed is off', 'Use search to find what you came for.');
        }
      }
      C.applyAll('ytm-feed-filter-chip-bar-renderer', 'hide');
    }

    if (path === '/watch' && cfg.ytHideRelated) {
      C.applyAll(RELATED, 'hide');
    }
  });
})();
