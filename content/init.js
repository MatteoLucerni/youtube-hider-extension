let currentPath = window.location.pathname;
let pageLoadTimeout = null;
let lastPageMutationAt = 0;
let lastFilterPassAt = 0;
let safetyPassRunning = false;

const PAGE_SELECTORS = {
  '/': [
    'ytd-rich-grid-renderer',
    'ytd-two-column-browse-results-renderer',
    'ytm-browse',
    'ytm-rich-grid-renderer',
  ],
  '/results': [
    'ytd-search',
    'ytd-item-section-renderer',
    'ytm-search',
    'ytm-section-list-renderer',
  ],
  '/watch': [
    'ytd-watch-flexy',
    '#primary',
    'ytm-watch',
    'ytm-single-column-watch-next-results-renderer',
  ],
  '/feed/subscriptions': [
    'ytd-browse',
    'ytd-section-list-renderer',
    'ytm-browse',
  ],
};

function waitForPageElements(pathname, timeout = 3000) {
  let selectors = PAGE_SELECTORS[pathname];

  if (!selectors && isChannelPagePath(pathname)) {
    selectors = PAGE_SELECTORS['/'];
  }

  if (!selectors) {
    return Promise.resolve(true);
  }

  const checkElements = () => {
    for (const selector of selectors) {
      if (document.querySelector(selector)) {
        return true;
      }
    }
    return false;
  };

  return pollUntil(checkElements, { timeout }).promise.then(found => {
    if (!found) logger.warn(`Timeout waiting for page elements on ${pathname}`);
    return found;
  });
}

async function startHiding(pathname) {
  if (!prefs.extensionEnabled) {
    resetAppliedFilters(true);
    return;
  }

  await waitForPageElements(pathname);

  beginFilterPass();
  try {
    applyPageFilters(pathname);
  } finally {
    endFilterPass();
  }
}

function applyPageFilters(pathname) {
  lastFilterPassAt = Date.now();
  releaseRecycledCards();

  const canHideBlacklisted = shouldHideBlacklisted(pathname);
  const canHideTitleBlacklisted = shouldHideTitleBlacklisted(pathname);
  const canHideWatched = shouldHideWatched(pathname);
  const canHideViews = shouldHideViews(pathname);
  const canHideShortsFlag = shouldHideShorts(pathname);
  const canHideDateFilter = shouldHideDateFilter(pathname);
  const canHideMixes = shouldHideMixes(pathname);
  const canHidePlaylists = shouldHidePlaylists(pathname);
  const canHideLives = shouldHideLives(pathname);

  if (canHideBlacklisted) {
    hideBlacklisted();
  }

  if (canHideTitleBlacklisted) {
    hideTitleBlacklisted();
  }

  if (canHideWatched) {
    hideWatched(pathname);
  }

  if (canHideViews) {
    hideUnderVisuals();
  }

  if (canHideShortsFlag) {
    hideShorts();
  }

  if (canHideDateFilter) {
    hideDateFilter();
  }

  if (canHideMixes) {
    hideMixes();
  }

  if (canHidePlaylists) {
    hidePlaylists();
  }

  if (canHideLives) {
    hideLives();
  }

  if (isInlineWhitelistPath(pathname)) {
    syncInlineWhitelistButton(pathname);
    syncInlineBlacklistButton(pathname);
  }
}

function detectPageChange() {
  const newPath = window.location.pathname;

  if (newPath !== currentPath) {
    logger.log(`Page changed: ${currentPath} -> ${newPath}`);
    currentPath = newPath;

    cleanupTour();
    removeTutorialOverlay();

    ensureHeaderButton();

    removeInlineWhitelistButton();
    removeInlineBlacklistButton();
    removeBlacklistHoverButton();

    if (pageLoadTimeout) {
      clearTimeout(pageLoadTimeout);
    }

    pageLoadTimeout = setTimeout(() => {
      startHiding(currentPath);
      pageLoadTimeout = null;
    }, TIMING.PAGE_CHANGE_DELAY);

    if (headerDropdownOpen) {
      closeHeaderDropdown();
    }

    return true;
  }

  return false;
}

const debouncedHiding = debounce(() => {
  if (!detectPageChange()) {
    startHiding(currentPath);
  }
}, TIMING.DEBOUNCE_MUTATIONS, TIMING.MUTATIONS_MAX_WAIT);

function onVisibilityChange() {
  if (document.visibilityState !== 'visible') return;
  if (!detectPageChange()) {
    startHiding(currentPath);
  }
}

function runSafetyPass() {
  if (safetyPassRunning || document.visibilityState !== 'visible') return;
  if (!prefs.extensionEnabled || !isInlineWhitelistPath(currentPath)) return;

  const now = Date.now();
  const pageIsActive = now - lastPageMutationAt < TIMING.SAFETY_PASS_ACTIVE_WINDOW;
  const interval = pageIsActive ? TIMING.SAFETY_PASS_ACTIVE : TIMING.SAFETY_PASS_IDLE;
  if (now - lastFilterPassAt < interval) return;
  if (detectPageChange()) return;

  safetyPassRunning = true;
  startHiding(currentPath).finally(() => {
    safetyPassRunning = false;
  });
}

function onMutations(mutations) {
  lastPageMutationAt = Date.now();
  const cacheChanged = mutations.some(
    m => m.type === 'attributes' && m.attributeName === YT_HIDER_CACHE_ATTR,
  );
  const channelIdCacheChanged = mutations.some(
    m =>
      m.type === 'attributes' &&
      m.attributeName === YT_HIDER_CHANNELID_CACHE_ATTR,
  );
  const musicCacheChanged = mutations.some(
    m =>
      m.type === 'attributes' &&
      m.attributeName === YT_HIDER_MUSIC_CACHE_ATTR,
  );
  const progressCacheChanged = mutations.some(
    m =>
      m.type === 'attributes' &&
      m.attributeName === YT_HIDER_PROGRESS_CACHE_ATTR,
  );
  if (cacheChanged) readChannelCacheFromDOM();
  if (progressCacheChanged) readWatchProgressCacheFromDOM();
  if (channelIdCacheChanged) readChannelIdentityCacheFromDOM();
  if (musicCacheChanged && hasHiddenMusicVideo(readMusicCacheFromDOM())) {
    resetAppliedFilters();
    startHiding(currentPath);
  }

  ensureHeaderButton();

  debouncedHiding();
}

async function init() {
  await initPrefs();
  setupPrefsListener();
  injectDimStyles();
  injectInlineWhitelistStyles();
  injectInlineBlacklistStyles();
  watchYouTubeTheme();
  preventHoverPreviewOnDimmedItems();
  attachBlacklistHoverListener();

  logger.log('Extension initialized on', currentPath);
  readChannelCacheFromDOM();
  readChannelIdentityCacheFromDOM();
  readMusicCacheFromDOM();
  readWatchProgressCacheFromDOM();
  await startHiding(currentPath);

  const observer = new MutationObserver(onMutations);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [
      YT_HIDER_CACHE_ATTR,
      YT_HIDER_CHANNELID_CACHE_ATTR,
      YT_HIDER_MUSIC_CACHE_ATTR,
      YT_HIDER_SHORTS_TAB_ATTR,
      YT_HIDER_PROGRESS_CACHE_ATTR,
    ],
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  readChannelCacheFromDOM();
  readChannelIdentityCacheFromDOM();
  readWatchProgressCacheFromDOM();

  logger.log('MutationObserver started');

  document.addEventListener('visibilitychange', onVisibilityChange);
  setInterval(runSafetyPass, TIMING.SAFETY_PASS_ACTIVE);

  if (isYouTube() && prefs.extensionEnabled) {
    const tutorialPending = !prefs.tutorialCompleted;
    createHeaderButton();
    if (!headerButtonHost) {
      await pollUntil(() => !!headerButtonHost, { timeout: 5000 }).promise;
    }
    if (tutorialPending && headerButtonHost) {
      setTimeout(() => showTutorialWelcomeCard(), 1500);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'GET_PAGE_CONTEXT') {
    const pathname = window.location.pathname;
    sendResponse({
      page: getPageKind(pathname),
      channel: getCurrentPageChannel(),
      activeFilters: countActiveFilters(pathname),
    });
    return true;
  }
});
