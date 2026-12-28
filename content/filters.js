let hoverPreviewBlockerAttached = false;

function preventHoverPreviewOnDimmedItems() {
  if (hoverPreviewBlockerAttached) return;
  hoverPreviewBlockerAttached = true;

  const blockHoverPreview = e => {
    if (!e.target || !e.target.closest) return;

    const isDimmedTarget =
      prefs.dimMode && e.target.closest('[data-yt-hider-dimmed]');
    const isBlacklistPillTarget = !!e.target.closest('.yt-hider-blacklist-hover-wrapper');

    if (isDimmedTarget || isBlacklistPillTarget) {
      e.stopPropagation();
    }
  };

  document.addEventListener('mouseover', blockHoverPreview, true);
  document.addEventListener('mouseenter', blockHoverPreview, true);
}

function injectDimStyles() {
  if (document.getElementById('yt-hider-dim-styles')) return;
  const style = document.createElement('style');
  style.id = 'yt-hider-dim-styles';
  style.textContent = `
    [data-yt-hider-badge-target] {
      position: relative !important;
    }
    .yt-hider-badge {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 5px;
      background: rgba(0, 0, 0, 0.72);
      border-radius: inherit;
      pointer-events: none;
      z-index: 10;
      animation: yt-hider-badge-in 140ms ease-out;
    }
    .yt-hider-badge.yt-hider-badge-leaving {
      animation: yt-hider-badge-out 120ms ease-in forwards;
    }
    @keyframes yt-hider-badge-in {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes yt-hider-badge-out {
      from { opacity: 1; transform: scale(1); }
      to { opacity: 0; transform: scale(0.96); }
    }
    @media (prefers-reduced-motion: reduce) {
      .yt-hider-badge, .yt-hider-badge.yt-hider-badge-leaving {
        animation: none;
      }
    }
    .yt-hider-badge-reason {
      font-size: 11px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.85);
      font-family: 'Roboto', Arial, sans-serif;
      letter-spacing: 0.2px;
      text-align: center;
      padding: 0 6px;
      line-height: 1.2;
      overflow-wrap: anywhere;
    }
    .yt-hider-badge-buttons {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-top: 8px;
      width: 100%;
      box-sizing: border-box;
      padding: 0 6px;
    }
    .yt-hider-whitelist-btn,
    .yt-hider-blacklist-btn,
    .yt-hider-watched-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 24px;
      padding: 0 10px;
      font-size: 11px;
      font-weight: 500;
      font-family: 'Roboto', Arial, sans-serif;
      color: rgba(255, 255, 255, 0.75);
      background: rgba(255, 255, 255, 0.1);
      border: none;
      border-radius: 12px;
      cursor: pointer;
      pointer-events: auto;
      transition: background 0.15s ease, color 0.15s ease;
      line-height: 1;
      white-space: nowrap;
      max-width: 100%;
    }
    .yt-hider-whitelist-label {
      line-height: 24px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .yt-hider-whitelist-btn svg,
    .yt-hider-blacklist-btn svg,
    .yt-hider-watched-btn svg {
      flex-shrink: 0;
    }
    .yt-hider-whitelist-btn:hover,
    .yt-hider-blacklist-btn:hover,
    .yt-hider-watched-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      color: rgba(255, 255, 255, 0.95);
    }
    .yt-hider-whitelist-btn:focus-visible,
    .yt-hider-blacklist-btn:focus-visible,
    .yt-hider-watched-btn:focus-visible {
      outline: 2px solid #8ab4f8;
      outline-offset: 2px;
    }
    .yt-hider-blacklist-btn.yt-hider-blacklist-btn--solid,
    .yt-hider-watched-btn.yt-hider-blacklist-btn--solid {
      background: rgba(0, 0, 0, 0.8);
      color: #fff;
    }
    .yt-hider-blacklist-btn.yt-hider-blacklist-btn--solid:hover,
    .yt-hider-watched-btn.yt-hider-blacklist-btn--solid:hover {
      background: rgba(0, 0, 0, 0.92);
    }
    .yt-hider-whitelist-btn.yt-hider-whitelist-btn--active,
    .yt-hider-whitelist-btn.yt-hider-whitelist-btn-pending {
      background: #123d2c;
      color: #8fe3ac;
    }
    .yt-hider-whitelist-btn.yt-hider-whitelist-btn--active:hover,
    .yt-hider-whitelist-btn.yt-hider-whitelist-btn-pending:hover {
      background: #18513a;
    }
    .yt-hider-blacklist-btn.yt-hider-blacklist-btn-pending {
      background: #5c1a1a;
      color: #f6aea9;
    }
    .yt-hider-blacklist-btn.yt-hider-blacklist-btn-pending:hover {
      background: #732121;
    }
    .yt-hider-watched-btn.yt-hider-watched-btn-pending {
      background: #1b3a63;
      color: #bcd6ff;
    }
    .yt-hider-watched-btn.yt-hider-watched-btn-pending:hover {
      background: #234a7d;
    }
    .yt-hider-undo-countdown {
      flex-shrink: 0;
    }
    .yt-hider-undo-countdown-ring {
      stroke-linecap: round;
      transform-origin: center;
    }
    .yt-hider-undo-countdown-number {
      fill: currentColor;
      font-size: 9px;
      font-weight: 600;
      font-family: 'Roboto', Arial, sans-serif;
    }
    @keyframes yt-hider-undo-countdown {
      from { stroke-dashoffset: 0; }
      to { stroke-dashoffset: var(--yt-hider-countdown-circumference); }
    }
  `;
  document.head.appendChild(style);
}

const UNDO_WINDOW_MS = 3000;
const UNDO_WINDOW_SECONDS = Math.round(UNDO_WINDOW_MS / 1000);
const UNDO_COUNTDOWN_RADIUS = 8;
const UNDO_COUNTDOWN_CIRCUMFERENCE = 2 * Math.PI * UNDO_COUNTDOWN_RADIUS;

function buildUndoCountdownMarkup(seconds) {
  return `<svg class="yt-hider-undo-countdown" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="${UNDO_COUNTDOWN_RADIUS}" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="2"></circle>
    <circle class="yt-hider-undo-countdown-ring" cx="10" cy="10" r="${UNDO_COUNTDOWN_RADIUS}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="${UNDO_COUNTDOWN_CIRCUMFERENCE}" transform="rotate(-90 10 10)"></circle>
    <text class="yt-hider-undo-countdown-number" x="10" y="10" text-anchor="middle" dominant-baseline="central">${seconds}</text>
  </svg>`;
}

const ON_PAGE_CONTROLS_TIP = getText('tooltipOnPageControls', getText('hideOnPageControlsLabel'));

const BLACKLIST_REASON = 'reasonBlacklistedChannel';
const TITLE_BLACKLIST_REASON = 'reasonBlacklistedWord';
const MARKED_WATCHED_REASON = 'reasonMarkedWatched';

function isMultiChannel(channel) {
  return Array.isArray(channel) && channel.length > 1;
}

function buildWhitelistTooltipText(channel, { isWhitelisted = false } = {}) {
  const many = isMultiChannel(channel);

  if (isWhitelisted) {
    return joinSentences(getText(many ? 'tooltipWhitelistRemoveMany' : 'tooltipWhitelistRemoveOne'), ON_PAGE_CONTROLS_TIP);
  }
  if (isChannelPaused(channel)) {
    return joinSentences(getText('tooltipWhitelistPaused'), ON_PAGE_CONTROLS_TIP);
  }
  return joinSentences(getText(many ? 'tooltipWhitelistAddMany' : 'tooltipWhitelistAddOne'), ON_PAGE_CONTROLS_TIP);
}

function renderBadgeButtonLabel(btn, label, withCountdown) {
  btn.innerHTML = withCountdown ? buildUndoCountdownMarkup(UNDO_WINDOW_SECONDS) : '';
  const labelEl = document.createElement('span');
  labelEl.className = 'yt-hider-whitelist-label';
  labelEl.textContent = label;
  btn.prepend(labelEl);
}

function removeBadgeAnimated(badge) {
  if (!badge || !badge.isConnected) return;
  badge.classList.add('yt-hider-badge-leaving');
  const onAnimationEnd = e => {
    if (e.target !== badge) return;
    badge.removeEventListener('animationend', onAnimationEnd);
    badge.remove();
  };
  badge.addEventListener('animationend', onAnimationEnd);
  setTimeout(() => badge.remove(), 200);
}

function clearDimmedElement(element) {
  if (!element || !element.dataset.ytHiderDimmed) return;
  delete element.dataset.ytHiderDimmed;
  element.querySelectorAll('.yt-hider-badge').forEach(removeBadgeAnimated);
  element
    .querySelectorAll('[data-yt-hider-badge-target]')
    .forEach(t => delete t.dataset.ytHiderBadgeTarget);
}

function startUndoCountdown(btn, onComplete) {
  const ring = btn.querySelector('.yt-hider-undo-countdown-ring');
  if (ring) {
    ring.style.setProperty(
      '--yt-hider-countdown-circumference',
      UNDO_COUNTDOWN_CIRCUMFERENCE,
    );
    ring.style.animation = `yt-hider-undo-countdown ${UNDO_WINDOW_MS}ms linear forwards`;
  }

  const deadline = Date.now() + UNDO_WINDOW_MS;
  const timer = setInterval(() => {
    const remainingMs = deadline - Date.now();
    const numberEl = btn.querySelector('.yt-hider-undo-countdown-number');
    const remainingSeconds = String(Math.max(0, Math.ceil(remainingMs / 1000)));
    if (numberEl && numberEl.textContent !== remainingSeconds)
      numberEl.textContent = remainingSeconds;

    if (remainingMs <= 0) {
      clearInterval(timer);
      onComplete();
    }
  }, 250);

  return () => clearInterval(timer);
}

function createWhitelistButton(channel) {
  const btn = document.createElement('button');
  btn.className = 'yt-hider-whitelist-btn';

  let cancelCountdown = null;
  let pendingContainer = null;
  let pendingResult = null;

  const renderIdle = () => {
    const paused = isChannelPaused(channel);
    btn.classList.remove('yt-hider-whitelist-btn-pending');
    renderBadgeButtonLabel(btn, getText(paused ? 'buttonResumeWhitelist' : 'buttonWhitelist'));
  };
  renderIdle();

  const cancelPending = () => {
    if (cancelCountdown) {
      cancelCountdown();
      cancelCountdown = null;
    }
    if (pendingContainer) {
      delete pendingContainer.dataset.ytHiderPendingAction;
      pendingContainer = null;
    }
  };

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();

    if (btn.classList.contains('yt-hider-whitelist-btn-pending')) {
      if (pendingResult) {
        if (pendingResult.enabledChanged) {
          prefs.channelWhitelistEnabled = false;
          safeStorageSet('sync', { channelWhitelistEnabled: false });
        }
        if (pendingResult.changedChannels.length) {
          setChannelWhitelisted(pendingResult.changedChannels, false);
        }
      }
      pendingResult = null;
      cancelPending();
      renderIdle();
      return;
    }

    if (isChannelExempt(channel)) return;

    pendingResult = setChannelWhitelisted(channel, true);
    if (!pendingResult) return;

    pendingContainer = btn.closest('[data-yt-hider-dimmed]');
    if (pendingContainer)
      pendingContainer.dataset.ytHiderPendingAction = '1';

    renderBadgeButtonLabel(btn, getText('buttonUndo'), true);
    btn.classList.add('yt-hider-whitelist-btn-pending');

    cancelCountdown = startUndoCountdown(btn, () => {
      cancelCountdown = null;
      if (pendingContainer) {
        delete pendingContainer.dataset.ytHiderPendingAction;
        clearDimmedElement(pendingContainer);
        pendingContainer = null;
      }
    });
  });

  return btn;
}

function createBlacklistButton(channel, onCommit) {
  const btn = document.createElement('button');
  btn.className = 'yt-hider-blacklist-btn';

  let cancelCountdown = null;
  let pendingContainer = null;

  const renderIdle = () => {
    btn.classList.remove('yt-hider-blacklist-btn-pending');
    renderBadgeButtonLabel(btn, getText('buttonBlacklist'));
  };
  renderIdle();

  const cancelPending = () => {
    if (cancelCountdown) {
      cancelCountdown();
      cancelCountdown = null;
    }
    if (pendingContainer) {
      delete pendingContainer.dataset.ytHiderPendingAction;
      pendingContainer = null;
    }
  };

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();

    if (btn.classList.contains('yt-hider-blacklist-btn-pending')) {
      cancelPending();
      renderIdle();
      return;
    }

    if (isChannelBlacklisted(channel)) return;

    pendingContainer = btn.closest('[data-yt-hider-dimmed]');
    if (pendingContainer) pendingContainer.dataset.ytHiderPendingAction = '1';

    renderBadgeButtonLabel(btn, getText('buttonUndo'), true);
    btn.classList.add('yt-hider-blacklist-btn-pending');

    cancelCountdown = startUndoCountdown(btn, () => {
      cancelCountdown = null;
      if (pendingContainer) delete pendingContainer.dataset.ytHiderPendingAction;
      pendingContainer = null;
      setChannelBlacklisted(channel, true);
      if (onCommit) onCommit();
    });
  });

  btn.ytHiderCancelPending = () => {
    if (btn.classList.contains('yt-hider-blacklist-btn-pending')) {
      cancelPending();
      renderIdle();
    }
  };

  return btn;
}

function createWhitelistedButton(channel, onCommit) {
  const btn = document.createElement('button');
  btn.className = 'yt-hider-whitelist-btn yt-hider-whitelist-btn--active';

  let cancelCountdown = null;

  const renderIdle = () => {
    btn.classList.remove('yt-hider-whitelist-btn-pending');
    btn.title = getText(isMultiChannel(channel) ? 'tooltipWhitelistRemoveMany' : 'tooltipWhitelistRemoveOne');
    renderBadgeButtonLabel(btn, getText('buttonWhitelisted'));
    btn.insertAdjacentHTML('beforeend', INLINE_WHITELIST_CHECK_ICON);
  };
  renderIdle();

  const cancelPending = () => {
    if (cancelCountdown) {
      cancelCountdown();
      cancelCountdown = null;
    }
  };

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();

    if (btn.classList.contains('yt-hider-whitelist-btn-pending')) {
      cancelPending();
      renderIdle();
      return;
    }

    if (!isChannelExempt(channel)) return;

    renderBadgeButtonLabel(btn, getText('buttonUndo'), true);
    btn.removeAttribute('title');
    btn.classList.add('yt-hider-whitelist-btn-pending');

    cancelCountdown = startUndoCountdown(btn, () => {
      cancelCountdown = null;
      setChannelWhitelisted(channel, false);
      if (onCommit) onCommit();
    });
  });

  btn.ytHiderCancelPending = () => {
    if (btn.classList.contains('yt-hider-whitelist-btn-pending')) {
      cancelPending();
      renderIdle();
    }
  };

  return btn;
}

function createMarkWatchedButton(videoId, getDetails, onCommit) {
  const btn = document.createElement('button');
  btn.className = 'yt-hider-watched-btn';

  let cancelCountdown = null;

  const renderIdle = () => {
    btn.classList.remove('yt-hider-watched-btn-pending');
    btn.title = getText('buttonWatchedTitle');
    renderBadgeButtonLabel(btn, getText('buttonWatched'));
  };
  renderIdle();

  const cancelPending = () => {
    if (cancelCountdown) {
      cancelCountdown();
      cancelCountdown = null;
    }
  };

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();

    if (btn.classList.contains('yt-hider-watched-btn-pending')) {
      cancelPending();
      renderIdle();
      return;
    }

    if (isVideoMarkedWatched(videoId)) return;

    renderBadgeButtonLabel(btn, getText('buttonUndo'), true);
    btn.title = getText('buttonWatchedPendingTitle');
    btn.classList.add('yt-hider-watched-btn-pending');

    cancelCountdown = startUndoCountdown(btn, () => {
      cancelCountdown = null;
      setVideoMarkedWatched(videoId, true, getDetails ? getDetails() : null);
      if (onCommit) onCommit();
    });
  });

  btn.ytHiderCancelPending = () => {
    if (btn.classList.contains('yt-hider-watched-btn-pending')) {
      cancelPending();
      renderIdle();
    }
  };

  return btn;
}

function createUnmarkWatchedButton(videoId) {
  const btn = document.createElement('button');
  btn.className = 'yt-hider-watched-btn';
  btn.title = getText('buttonUnmarkTitle');
  renderBadgeButtonLabel(btn, getText('buttonUnmark'));

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    setVideoMarkedWatched(videoId, false);
  });

  return btn;
}

function createUnblacklistButton(channel) {
  const btn = document.createElement('button');
  btn.className = 'yt-hider-blacklist-btn';
  renderBadgeButtonLabel(btn, getText('buttonUnblacklist'));

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    setChannelBlacklisted(channel, false);
  });

  return btn;
}

function getOrCreateBadgeButtonRow(badge) {
  let row = badge.querySelector('.yt-hider-badge-buttons');
  if (!row) {
    row = document.createElement('div');
    row.className = 'yt-hider-badge-buttons';
    badge.appendChild(row);
  }
  return row;
}

function createDimBadge(reason, channel, element, reasonDetail) {
  const badge = document.createElement('div');
  badge.className = 'yt-hider-badge';
  if (reason) {
    const reasonEl = document.createElement('span');
    reasonEl.className = 'yt-hider-badge-reason';
    reasonEl.textContent = getText(reason, reasonDetail);
    badge.appendChild(reasonEl);
  }

  if (reason === TITLE_BLACKLIST_REASON) {
    badge.dataset.ytHiderBadgeKind = 'blacklist';
    return badge;
  }

  if (reason === BLACKLIST_REASON) {
    badge.dataset.ytHiderBadgeKind = 'blacklist';
    if (!prefs.hideInterfaceElements) {
      getOrCreateBadgeButtonRow(badge).appendChild(createUnblacklistButton(channel));
    }
    return badge;
  }

  if (reason === MARKED_WATCHED_REASON) {
    badge.dataset.ytHiderBadgeKind = 'marked';
    const videoId = extractVideoIdFromContainer(element);
    if (videoId && !prefs.hideInterfaceElements) {
      getOrCreateBadgeButtonRow(badge).appendChild(createUnmarkWatchedButton(videoId));
    }
    return badge;
  }

  if (channelIsPresent(channel) && !prefs.hideInterfaceElements) {
    getOrCreateBadgeButtonRow(badge).appendChild(createWhitelistButton(channel));
  }
  return badge;
}

function resolveChannelForElement(element) {
  return (
    extractChannelFromContainer(element) ||
    channelHandleFromPathname(window.location.pathname)
  );
}

function getCurrentPageChannel() {
  const pathname = window.location.pathname;
  const handle = channelHandleFromPathname(pathname);
  if (handle) return handle;
  if (pathname === '/watch') {
    const owner = document.querySelector('ytd-video-owner-renderer, ytm-video-owner-renderer');
    const ch = owner && extractChannelFromContainer(owner);
    if (ch) return ch;
    const videoId = new URLSearchParams(window.location.search).get('v');
    const cached = videoId && ytVideoChannelCache[videoId];
    if (cached) return resolveChannelIdentity(cached);
  }
  return null;
}

function channelIsPresent(ch) {
  return Array.isArray(ch) ? ch.length > 0 : !!ch;
}

function isTitleExempt(element) {
  if (!prefs.titleWhitelistEnabled) return false;
  if (!Array.isArray(prefs.titleWhitelist) || !prefs.titleWhitelist.length) return false;
  return isTitleWhitelisted(extractTitleFromContainer(element));
}

function isTitleBlacklistActive() {
  return (
    !!prefs.titleBlacklistEnabled &&
    Array.isArray(prefs.titleBlacklist) &&
    prefs.titleBlacklist.length > 0
  );
}

function getElementTitleBlacklistMatch(element) {
  if (!isTitleBlacklistActive()) return null;
  return getTitleBlacklistMatch(extractTitleFromContainer(element));
}

function isElementBlacklisted(element, ch) {
  return isChannelBlacklisted(ch) || getElementTitleBlacklistMatch(element) !== null;
}

function isMarkedWatchedActive(pathname) {
  return prefs.hideThreshold > 0 && shouldHideWatched(pathname);
}

function isElementMarkedWatched(element) {
  if (!hasMarkedWatchedVideos()) return false;
  if (!isMarkedWatchedActive(window.location.pathname)) return false;
  return isVideoMarkedWatched(extractVideoIdFromContainer(element));
}

function getCardIdentity(element) {
  const videoId = extractVideoIdFromContainer(element);
  if (videoId) return videoId;
  const link = element.querySelector(
    'a[href*="/watch?"], a[href*="/shorts/"], a[href*="/playlist?"]',
  );
  if (!link) return '';
  const href = link.getAttribute('href') || '';
  const listMatch = href.match(/[?&]list=([\w-]+)/);
  return listMatch ? listMatch[1] : href.split('&')[0];
}

function markFilteredCard(element) {
  const identity = getCardIdentity(element);
  if (identity) element.dataset.ytHiderCard = identity;
}

function releaseRecycledCards() {
  document.querySelectorAll('[data-yt-hider-card]').forEach(element => {
    if (element.dataset.ytHiderPendingAction) return;
    const identity = getCardIdentity(element);
    if (!identity || identity === element.dataset.ytHiderCard) return;
    if (element.dataset.ytHiderHidden) {
      element.style.display = '';
      delete element.dataset.ytHiderHidden;
    }
    delete element.dataset.ytHiderDimmed;
    delete element.dataset.ytHiderCard;
    element.querySelectorAll('.yt-hider-badge').forEach(badge => badge.remove());
    element
      .querySelectorAll('[data-yt-hider-badge-target]')
      .forEach(target => delete target.dataset.ytHiderBadgeTarget);
  });
}

function applyFilter(element, reason, reasonDetail) {
  if (!element) return;
  const ch = resolveChannelForElement(element);
  const forced = isElementBlacklisted(element, ch) || isElementMarkedWatched(element);
  if (!forced && (isChannelExempt(ch) || isTitleExempt(element))) {
    if (!element.dataset.ytHiderPendingAction) {
      clearDimmedElement(element);
    }
    if (element.dataset.ytHiderHidden) {
      element.style.display = '';
      delete element.dataset.ytHiderHidden;
    }
    return;
  }
  if (prefs.dimMode) {
    const badgeTarget = () =>
      element.querySelector('ytd-thumbnail') ||
      element.querySelector('yt-thumbnail-view-model') ||
      element.querySelector('ytm-thumbnail-cover-view-model') ||
      element;

    if (element.dataset.ytHiderDimmed) {
      const existingBadge = element.querySelector('.yt-hider-badge');
      if (!existingBadge) {
        const target = badgeTarget();
        target.dataset.ytHiderBadgeTarget = '1';
        target.appendChild(createDimBadge(reason, ch, element, reasonDetail));
        return;
      }
      if (existingBadge.dataset.ytHiderBadgeKind) return;
      if (
        channelIsPresent(ch) &&
        !prefs.hideInterfaceElements &&
        !existingBadge.querySelector('.yt-hider-whitelist-btn')
      ) {
        getOrCreateBadgeButtonRow(existingBadge).appendChild(createWhitelistButton(ch));
      }
      return;
    }
    element.dataset.ytHiderDimmed = '1';
    markFilteredCard(element);
    const target = badgeTarget();
    target.dataset.ytHiderBadgeTarget = '1';
    target.appendChild(createDimBadge(reason, ch, element, reasonDetail));
  } else {
    if (element.dataset.ytHiderHidden || element.dataset.ytHiderDimmed) return;
    element.dataset.ytHiderHidden = '1';
    markFilteredCard(element);
    element.style.display = 'none';
  }
}

function resetAppliedFilters(force) {
  document.querySelectorAll('[data-yt-hider-hidden]').forEach(el => {
    if (!force && el.dataset.ytHiderPendingAction) return;
    el.style.display = '';
    delete el.dataset.ytHiderHidden;
    delete el.dataset.ytHiderCard;
  });
  document.querySelectorAll('[data-yt-hider-dimmed]').forEach(el => {
    if (!force && el.dataset.ytHiderPendingAction) return;
    delete el.dataset.ytHiderDimmed;
    delete el.dataset.ytHiderPendingAction;
    delete el.dataset.ytHiderCard;
  });
  document.querySelectorAll('.yt-hider-badge').forEach(el => {
    if (!force && el.closest('[data-yt-hider-pending-action]')) return;
    el.remove();
  });
  document.querySelectorAll('[data-yt-hider-badge-target]').forEach(el => {
    if (!force && el.closest('[data-yt-hider-pending-action]')) return;
    delete el.dataset.ytHiderBadgeTarget;
  });
}

function forceHide(element) {
  if (!element) return;
  if (element.dataset.ytHiderHidden) return;
  element.dataset.ytHiderHidden = '1';
  markFilteredCard(element);
  element.style.display = 'none';
}

function hideMarkedWatched() {
  if (!hasMarkedWatchedVideos()) return;
  const selectors = getVideoContainerSelectors();
  const seen = new Set();

  document.querySelectorAll(selectors).forEach(node => {
    const container = findOutermostMatch(node, selectors);
    if (!container || seen.has(container)) return;
    seen.add(container);

    const videoId = extractVideoIdFromContainer(container);
    if (!isVideoMarkedWatched(videoId)) return;
    applyFilter(container, MARKED_WATCHED_REASON);
    queueMarkedWatchedMetaBackfill(videoId, {
      title: extractTitleFromContainer(container),
      channel: resolveChannelForElement(container),
    });
  });
}

function isKeptAsMusic(element) {
  if (!prefs.hideWatchedKeepMusic) return false;
  const videoId = extractVideoIdFromContainer(element);
  return isMusicVideo(videoId) && !isVideoMarkedWatched(videoId);
}

function hasHiddenMusicVideo(videoIds) {
  if (!prefs.hideWatchedKeepMusic || !videoIds.length) return false;
  const ids = new Set(videoIds);
  return Array.from(
    document.querySelectorAll('[data-yt-hider-hidden], [data-yt-hider-dimmed]'),
  ).some(el => ids.has(extractVideoIdFromContainer(el)));
}

const WATCHED_PROGRESS_BAR_SELECTOR =
  'ytd-thumbnail-overlay-resume-playback-renderer #progress, .ytThumbnailOverlayProgressBarHostWatchedProgressBarSegment, .ytwThumbnailOverlayResumePlaybackRendererThumbnailOverlayResumePlaybackProgress, ytm-thumbnail-overlay-resume-playback-renderer .thumbnail-overlay-resume-playback-progress';

function hideWatched(pathname) {
  const { hideThreshold } = prefs;

  if (hideThreshold === 0) return;

  hideMarkedWatched();

  document
    .querySelectorAll(WATCHED_PROGRESS_BAR_SELECTOR)
    .forEach(bar => {
      if (
        bar.classList.contains(
          'ytThumbnailOverlayProgressBarHostWatchedProgressBarSegment',
        )
      ) {
        const thumbnail = bar.closest('ytd-thumbnail');
        if (
          thumbnail &&
          thumbnail.querySelector(
            'ytd-thumbnail-overlay-now-playing-renderer[now-playing-badge]',
          )
        )
          return;
      }

      const pct = parseFloat(bar.style.width) || 0;
      if (pct <= hideThreshold) return;

      const item = findOutermostMatch(bar, getVideoContainerSelectors());
      if (!item) return;
      if (isKeptAsMusic(item)) return;

      applyFilter(item, 'reasonAlreadyWatched');
    });

  hideWatchedFromCachedProgress(hideThreshold);
}

function hideWatchedFromCachedProgress(hideThreshold) {
  if (!hasCachedWatchProgress()) return;
  const selectors = getVideoContainerSelectors();
  const seen = new Set();

  document.querySelectorAll(selectors).forEach(node => {
    const container = findOutermostMatch(node, selectors);
    if (!container || seen.has(container)) return;
    seen.add(container);

    if (container.querySelector(WATCHED_PROGRESS_BAR_SELECTOR)) return;
    const videoId = extractVideoIdFromContainer(container);
    if (getCachedWatchProgress(videoId) <= hideThreshold) return;
    if (isKeptAsMusic(container)) return;

    applyFilter(container, 'reasonAlreadyWatched');
  });
}


function isRangeOverlapping(lowerBound, upperBound) {
  const lower = lowerBound || 0;
  const upper = upperBound || 0;
  return lower > 0 && upper > 0 && lower >= upper;
}

function shouldHideDateFilter(pathname) {
  const {
    dateFilterNewerThreshold,
    dateFilterOlderThreshold,
    dateFilterHomeEnabled,
    dateFilterChannelEnabled,
    dateFilterSearchEnabled,
    dateFilterSubsEnabled,
    dateFilterCorrEnabled,
  } = prefs;

  if (dateFilterNewerThreshold === 0 && dateFilterOlderThreshold === 0)
    return false;

  if (isRangeOverlapping(dateFilterNewerThreshold, dateFilterOlderThreshold))
    return false;

  return (
    (pathname === '/' && dateFilterHomeEnabled) ||
    (isChannelPagePath(pathname) && dateFilterChannelEnabled) ||
    (pathname === '/results' && dateFilterSearchEnabled) ||
    (pathname === '/watch' && dateFilterCorrEnabled) ||
    (pathname === '/feed/subscriptions' && dateFilterSubsEnabled)
  );
}

function getDateFilterReason(ageDays) {
  const { dateFilterNewerThreshold, dateFilterOlderThreshold } = prefs;

  if (dateFilterNewerThreshold > 0 && ageDays < dateFilterNewerThreshold)
    return 'reasonVideoTooNew';
  if (dateFilterOlderThreshold > 0 && ageDays > dateFilterOlderThreshold)
    return 'reasonVideoTooOld';

  return null;
}

let filterPassCache = null;

function beginFilterPass() {
  filterPassCache = { metadataSpans: new Map(), metadataContainers: null, contentIdElements: null };
}

function endFilterPass() {
  filterPassCache = null;
}

function getMetadataContainers() {
  if (filterPassCache && filterPassCache.metadataContainers) return filterPassCache.metadataContainers;
  const containers = document.querySelectorAll('yt-content-metadata-view-model, yt-lockup-view-model');
  if (filterPassCache) filterPassCache.metadataContainers = containers;
  return containers;
}

function getContentIdElements(prefix) {
  let elements = filterPassCache && filterPassCache.contentIdElements;
  if (!elements) {
    elements = Array.from(document.querySelectorAll('[class*="content-id-"]'));
    if (filterPassCache) filterPassCache.contentIdElements = elements;
  }
  return elements.filter(el => el.getAttribute('class').includes(`content-id-${prefix}`));
}

function getMetadataSpansFromContainer(metadataContainer) {
  const cached = filterPassCache && filterPassCache.metadataSpans.get(metadataContainer);
  if (cached) return cached;
  const spans = readMetadataSpansFromContainer(metadataContainer);
  if (filterPassCache) filterPassCache.metadataSpans.set(metadataContainer, spans);
  return spans;
}

function readMetadataSpansFromContainer(metadataContainer) {
  const rowSelectors =
    '.yt-content-metadata-view-model-wiz__metadata-row, .yt-content-metadata-view-model__metadata-row, .ytContentMetadataViewModelMetadataRow';
  const textSelectors =
    'span.yt-core-attributed-string, span.ytContentMetadataViewModelMetadataText';

  const metadataRows = metadataContainer.querySelectorAll(rowSelectors);
  if (metadataRows.length) {
    const spans = [];
    metadataRows.forEach(row => {
      row.querySelectorAll(textSelectors).forEach(span => {
        spans.push(span);
      });
    });
    return spans;
  }

  return Array.from(
    metadataContainer.querySelectorAll(
      'span.ytContentMetadataViewModelMetadataText',
    ),
  );
}

function hideDateFilter() {
  const selectors = getVideoContainerSelectors();

  document.querySelectorAll('#metadata-line').forEach(metaLine => {
    let spans = metaLine.querySelectorAll('span.inline-metadata-item');
    if (!spans.length) {
      spans = metaLine.querySelectorAll('span');
    }
    if (!spans.length) return;

    const result = resolveUploadAgeFromSpans(spans);
    if (!result) return;
    const dateReason = getDateFilterReason(result.ageDays);
    if (!dateReason) return;

    findAndHideContainer(result.span, selectors, dateReason);
  });

  document
    .querySelectorAll('.YtmBadgeAndBylineRendererItemByline')
    .forEach(span => {
      const text = (span.textContent || '').trim();
      const parts = text.split(/[·•]/);
      let ageDays = NaN;
      for (const part of parts) {
        const v = extractUploadAgeDays(part.trim());
        if (!isNaN(v)) ageDays = v;
      }
      if (isNaN(ageDays)) return;
      const dateReason = getDateFilterReason(ageDays);
      if (!dateReason) return;

      const container = span.closest(
        'ytm-video-with-context-renderer, ytm-rich-item-renderer, ytm-compact-video-renderer',
      );
      if (container) {
        applyFilter(container, dateReason);
        const wrapper = container.closest('ytm-rich-item-renderer');
        if (wrapper) applyFilter(wrapper, dateReason);
      }
    });

  getMetadataContainers().forEach(metadataContainer => {
    const allSpans = getMetadataSpansFromContainer(metadataContainer);
    if (!allSpans.length) return;

    const result = resolveUploadAgeFromSpans(allSpans);
    if (!result) return;
    const dateReason = getDateFilterReason(result.ageDays);
    if (!dateReason) return;

    findAndHideContainer(result.span, selectors, dateReason);
  });
}

const PAST_LIVE_STREAM_REASON = 'reasonPastLiveStream';

const LIVE_INDICATOR_SELECTORS =
  'badge-shape.yt-badge-shape--thumbnail-live, badge-shape.yt-badge-shape--live, ' +
  'badge-shape.ytBadgeShapeThumbnailLive, badge-shape.ytBadgeShapeLive, ' +
  'ytd-thumbnail-overlay-time-status-renderer[overlay-style="LIVE"], ' +
  '.badge-style-type-live-now';

function isLiveVideo(element) {
  if (!element) return false;
  const container =
    element.closest(
      'yt-lockup-view-model, ytd-rich-item-renderer, ytd-video-renderer, ytd-compact-video-renderer, ytd-grid-video-renderer, ytm-rich-item-renderer, ytm-video-with-context-renderer, ytm-compact-video-renderer',
    ) || element;
  return !!container.querySelector(LIVE_INDICATOR_SELECTORS);
}

function getViewsFilterReason(views) {
  const { viewsHideThreshold, viewsHideMaxThreshold } = prefs;

  if (viewsHideThreshold > 0 && views < viewsHideThreshold)
    return 'reasonViewsTooLow';
  if (viewsHideMaxThreshold > 0 && views > viewsHideMaxThreshold)
    return 'reasonViewsTooHigh';

  return null;
}

function hideUnderVisuals() {
  const selectors = getVideoContainerSelectors();

  document.querySelectorAll('#metadata-line').forEach(metaLine => {
    let spans = metaLine.querySelectorAll('span.inline-metadata-item');
    if (!spans.length) {
      spans = metaLine.querySelectorAll('span');
    }
    if (!spans.length) return;

    const result = resolveViewsFromSpans(spans);
    if (!result) return;
    const viewsReason = getViewsFilterReason(result.views);
    if (!viewsReason) return;
    if (isLiveVideo(result.span)) return;

    findAndHideContainer(result.span, selectors, viewsReason);
  });

  document
    .querySelectorAll('.YtmBadgeAndBylineRendererItemByline')
    .forEach(span => {
      const text = (span.textContent || '').trim();
      const result = extractViewCount(text);
      if (!result || typeof result !== 'object') return;
      const viewsReason = getViewsFilterReason(result.views);
      if (!viewsReason) return;
      if (isLiveVideo(span)) return;

      const container = span.closest(
        'ytm-video-with-context-renderer, ytm-rich-item-renderer, ytm-compact-video-renderer',
      );

      if (container) {
        applyFilter(container, viewsReason);
        const wrapper = container.closest('ytm-rich-item-renderer');
        if (wrapper) applyFilter(wrapper, viewsReason);
      }
    });

  hideNewFormatVideos();
}

function hideNewFormatVideos() {
  const selectors = getVideoContainerSelectors();

  getMetadataContainers().forEach(metadataContainer => {
    const allSpans = getMetadataSpansFromContainer(metadataContainer);
    if (!allSpans.length) return;

    const result = resolveViewsFromSpans(allSpans);

    if (!result) return;
    const viewsReason = getViewsFilterReason(result.views);
    if (!viewsReason) return;
    if (isLiveVideo(result.span)) return;

    findAndHideContainer(result.span, selectors, viewsReason);
  });
}

function isSectionFullyFiltered(section) {
  const cardSelector = 'ytd-rich-item-renderer';
  const hiddenSelector = '[data-yt-hider-hidden]';
  const hasHiddenShelf = Array.from(section.querySelectorAll(hiddenSelector)).some(
    element => !element.closest(cardSelector),
  );
  if (hasHiddenShelf) return true;

  const cards = Array.from(section.querySelectorAll(cardSelector));
  return (
    cards.length > 0 &&
    cards.every(card => card.matches(hiddenSelector) || card.querySelector(hiddenSelector))
  );
}

function updateSectionVisibility(section) {
  if (isSectionFullyFiltered(section)) {
    forceHide(section);
    return;
  }
  if (!section.dataset.ytHiderHidden) return;
  section.style.display = '';
  delete section.dataset.ytHiderHidden;
  delete section.dataset.ytHiderCard;
}

function hideShorts() {
  document.querySelectorAll('ytm-rich-section-renderer').forEach(section => {
    if (section.querySelector('ytm-shorts-lockup-view-model')) {
      forceHide(section);
    }
  });

  document.querySelectorAll('ytm-pivot-bar-item-renderer').forEach(item => {
    if (item.querySelector('.pivot-shorts')) {
      forceHide(item);
    }
  });

  document
    .querySelectorAll(
      'ytd-guide-section-renderer, tp-yt-paper-item, ytd-video-renderer, ytd-reel-shelf-renderer, ytm-reel-shelf-renderer',
    )
    .forEach(node => {
      if (node.querySelector('ytm-shorts-lockup-view-model')) {
        forceHide(node);
      }
      if (
        node.querySelector('badge-shape[aria-label="Shorts"]') ||
        node.querySelector(
          'ytd-thumbnail-overlay-time-status-renderer[overlay-style="SHORTS"]',
        )
      ) {
        forceHide(node);
      }
    });

  document.querySelectorAll('a[href^="/shorts/"]').forEach(link => {
    const shelf = link.closest(
      'ytd-rich-shelf-renderer, ytm-reel-shelf-renderer',
    );
    if (shelf) {
      forceHide(shelf);
      return;
    }
    const item = link.closest(
      'ytd-rich-item-renderer, ytm-video-with-context-renderer',
    );
    if (item) forceHide(item);
  });

  document.querySelectorAll('a[title="Shorts"]').forEach(link => {
    const entry =
      link.closest('ytd-guide-entry-renderer') ||
      link.closest('ytd-mini-guide-entry-renderer') ||
      link.closest('ytm-pivot-bar-item-renderer');
    if (entry) forceHide(entry);
  });

  document
    .querySelectorAll('yt-formatted-string[title="Shorts"]')
    .forEach(link => {
      const entry = link.closest('yt-chip-cloud-chip-renderer');
      if (entry) forceHide(entry);
    });

  document.querySelectorAll('ytm-chip-cloud-chip-renderer').forEach(chip => {
    if (chip.textContent.trim() === 'Shorts') {
      forceHide(chip);
    }
  });

  document
    .querySelectorAll('yt-tab-shape[tab-title="Shorts"]')
    .forEach(link => {
      forceHide(link);
    });

  if (isChannelPagePath(window.location.pathname)) {
    const shortsTabTitles = readShortsTabTitlesFromDOM();
    document
      .querySelectorAll('yt-tab-group-shape yt-tab-shape[tab-title]')
      .forEach(tab => {
        if (shortsTabTitles.has(tab.getAttribute('tab-title').trim())) {
          forceHide(tab);
        }
      });
  }

  document.querySelectorAll('grid-shelf-view-model').forEach(node => {
    if (
      node.querySelector(
        'ytm-shorts-lockup-view-model-v2, ytm-shorts-lockup-view-model',
      )
    ) {
      forceHide(node);
    }
  });

  document.querySelectorAll('yt-chip-cloud-chip-renderer').forEach(node => {
    const label = node.querySelector('.ytChipShapeChip');
    if (label && label.textContent.trim() === 'Shorts') {
      forceHide(node);
    }
  });

  document.querySelectorAll('ytd-rich-section-renderer').forEach(updateSectionVisibility);

  document
    .querySelectorAll('ytd-mini-guide-entry-renderer a[href^="/shorts"]')
    .forEach(link => {
      const entry = link.closest('ytd-mini-guide-entry-renderer');
      if (entry) forceHide(entry);
    });

  document
    .querySelectorAll('a[aria-label="Shorts"][href^="/shorts"]')
    .forEach(link => {
      const mini = link.closest('ytd-mini-guide-entry-renderer');
      const guide = link.closest('ytd-guide-entry-renderer');
      const pivot = link.closest('ytm-pivot-bar-item-renderer');
      if (mini) forceHide(mini);
      if (guide) forceHide(guide);
      if (pivot) forceHide(pivot);
    });
}

function shouldHideWatched(pathname) {
  const {
    hideHomeEnabled,
    hideChannelEnabled,
    hideSearchEnabled,
    hideSubsEnabled,
    hideCorrEnabled,
  } = prefs;

  return (
    (pathname === '/' && hideHomeEnabled) ||
    (isChannelPagePath(pathname) && hideChannelEnabled) ||
    (pathname === '/results' && hideSearchEnabled) ||
    (pathname === '/watch' && hideCorrEnabled) ||
    (pathname === '/feed/subscriptions' && hideSubsEnabled)
  );
}

function shouldHideViews(pathname) {
  const {
    viewsHideThreshold,
    viewsHideMaxThreshold,
    viewsHideHomeEnabled,
    viewsHideChannelEnabled,
    viewsHideSearchEnabled,
    viewsHideSubsEnabled,
    viewsHideCorrEnabled,
  } = prefs;

  if (viewsHideThreshold === 0 && viewsHideMaxThreshold === 0) return false;

  if (isRangeOverlapping(viewsHideThreshold, viewsHideMaxThreshold))
    return false;

  return (
    (pathname === '/' && viewsHideHomeEnabled) ||
    (isChannelPagePath(pathname) && viewsHideChannelEnabled) ||
    (pathname === '/results' && viewsHideSearchEnabled) ||
    (pathname === '/watch' && viewsHideCorrEnabled) ||
    (pathname === '/feed/subscriptions' && viewsHideSubsEnabled)
  );
}

function shouldHideShorts(pathname) {
  const { hideShortsEnabled, hideShortsSearchEnabled } = prefs;

  return (
    hideShortsEnabled &&
    pathname !== '/feed/history' &&
    (hideShortsSearchEnabled || pathname !== '/results')
  );
}

function isCoreFilterPath(pathname) {
  if (!pathname) return false;

  if (
    pathname === '/feed/playlists' ||
    pathname === '/playlist' ||
    pathname === '/feed/library' ||
    pathname === '/feed/history'
  ) {
    return false;
  }

  return (
    pathname === '/' ||
    pathname === '/results' ||
    pathname === '/watch' ||
    pathname === '/feed/subscriptions' ||
    isChannelPagePath(pathname)
  );
}

function hideMixes() {
  getContentIdElements('RD').forEach(el => {
    const item =
      el.closest('ytd-rich-item-renderer, ytm-rich-item-renderer') ||
      el.closest('yt-lockup-view-model');
    if (item) applyFilter(item, 'reasonMixPlaylist');
  });

  document.querySelectorAll('a[href*="start_radio=1"]').forEach(link => {
    const item =
      link.closest(
        'ytd-rich-item-renderer, ytd-compact-radio-renderer, ytd-radio-renderer, ytm-rich-item-renderer, ytm-video-with-context-renderer',
      ) || link.closest('yt-lockup-view-model');
    if (item) applyFilter(item, 'reasonMixPlaylist');
  });

  document
    .querySelectorAll('ytd-radio-renderer, ytd-compact-radio-renderer')
    .forEach(node => {
      applyFilter(node, 'reasonMixPlaylist');
    });
}

function shouldHideMixes(pathname) {
  return prefs.hideMixesEnabled && isCoreFilterPath(pathname);
}

function hidePlaylists() {
  getContentIdElements('PL').forEach(el => {
    const item =
      el.closest('ytd-rich-item-renderer, ytm-rich-item-renderer') ||
      el.closest('yt-lockup-view-model');
    if (item) applyFilter(item, 'reasonPlaylist');
  });

  document
    .querySelectorAll('ytd-playlist-renderer, ytd-compact-playlist-renderer')
    .forEach(node => {
      applyFilter(node, 'reasonPlaylist');
    });
}

function shouldHidePlaylists(pathname) {
  return prefs.hidePlaylistsEnabled && isCoreFilterPath(pathname);
}

function hideLives() {
  document
    .querySelectorAll(
      'badge-shape.yt-badge-shape--thumbnail-live, badge-shape.yt-badge-shape--live, badge-shape.ytBadgeShapeThumbnailLive, badge-shape.ytBadgeShapeLive',
    )
    .forEach(el => {
      const item =
        el.closest(
          'ytd-rich-item-renderer, ytm-rich-item-renderer, ytd-video-renderer, ytd-compact-video-renderer',
        ) || el.closest('yt-lockup-view-model');
      if (item) applyFilter(item, 'reasonLiveStream');
    });

  document.querySelectorAll('yt-lockup-view-model').forEach(el => {
    if (
      el.querySelector('.yt-spec-avatar-shape--live-ring') ||
      el.querySelector('.yt-spec-avatar-shape__live-badge')
    ) {
      const item =
        el.closest('ytd-rich-item-renderer, ytm-rich-item-renderer') || el;
      applyFilter(item, 'reasonLiveStream');
    }
  });

  hidePastLiveStreams();
}

function hidePastLiveStreams() {
  const selectors = getVideoContainerSelectors();

  document.querySelectorAll('#metadata-line').forEach(metaLine => {
    let spans = metaLine.querySelectorAll('span.inline-metadata-item');
    if (!spans.length) {
      spans = metaLine.querySelectorAll('span');
    }
    const span = findPastStreamSpan(spans);
    if (span) findAndHideContainer(span, selectors, PAST_LIVE_STREAM_REASON);
  });

  document
    .querySelectorAll('.YtmBadgeAndBylineRendererItemByline')
    .forEach(span => {
      if (!findPastStreamSpan([span])) return;
      const container = span.closest(
        'ytm-video-with-context-renderer, ytm-rich-item-renderer, ytm-compact-video-renderer',
      );
      if (container) {
        applyFilter(container, PAST_LIVE_STREAM_REASON);
        const wrapper = container.closest('ytm-rich-item-renderer');
        if (wrapper) applyFilter(wrapper, PAST_LIVE_STREAM_REASON);
      }
    });

  getMetadataContainers().forEach(metadataContainer => {
    const spans = getMetadataSpansFromContainer(metadataContainer);
    const span = findPastStreamSpan(spans);
    if (span) findAndHideContainer(span, selectors, PAST_LIVE_STREAM_REASON);
  });
}

function shouldHideLives(pathname) {
  return prefs.hideLivesEnabled && isCoreFilterPath(pathname);
}

function countActiveFilters(pathname) {
  if (!prefs.extensionEnabled) return 0;
  return [
    shouldHideBlacklisted(pathname),
    shouldHideTitleBlacklisted(pathname),
    isMarkedWatchedActive(pathname),
    shouldHideViews(pathname),
    shouldHideDateFilter(pathname),
    shouldHideShorts(pathname) && isCoreFilterPath(pathname),
    shouldHideMixes(pathname),
    shouldHidePlaylists(pathname),
    shouldHideLives(pathname),
  ].filter(Boolean).length;
}

function getPageKind(pathname) {
  if (pathname === '/') return 'home';
  if (pathname === '/feed/subscriptions') return 'subs';
  if (pathname === '/results') return 'search';
  if (pathname === '/watch') return 'watch';
  if (isChannelPagePath(pathname)) return 'channel';
  return 'other';
}

const BLACKLIST_EXTRA_SELECTORS =
  'ytd-playlist-renderer, ytd-compact-playlist-renderer, ytd-radio-renderer, ytd-compact-radio-renderer';

function shouldHideBlacklisted(pathname) {
  return (
    prefs.channelBlacklistEnabled &&
    Array.isArray(prefs.channelBlacklist) &&
    prefs.channelBlacklist.length > 0 &&
    isCoreFilterPath(pathname)
  );
}

function hideBlacklistedVideos() {
  const selectors = getVideoContainerSelectors() + ', ' + BLACKLIST_EXTRA_SELECTORS;
  const seen = new Set();

  document.querySelectorAll(selectors).forEach(node => {
    const container = findOutermostMatch(node, selectors);
    if (!container || seen.has(container)) return;
    seen.add(container);

    const ch = resolveChannelForElement(container);
    if (isChannelBlacklisted(ch)) {
      applyFilter(container, BLACKLIST_REASON);
    }
  });
}

function hideBlacklistedShorts() {
  document
    .querySelectorAll('ytm-shorts-lockup-view-model, a[href^="/shorts/"]')
    .forEach(node => {
      const container =
        node.closest('ytm-shorts-lockup-view-model') ||
        node.closest('ytd-rich-item-renderer, ytm-video-with-context-renderer') ||
        node;
      const ch = resolveChannelForElement(container);
      if (isChannelBlacklisted(ch)) {
        forceHide(container);
      }
    });
}

function hideBlacklisted() {
  hideBlacklistedVideos();
  hideBlacklistedShorts();
}

function shouldHideTitleBlacklisted(pathname) {
  return isTitleBlacklistActive() && isCoreFilterPath(pathname);
}

function hideTitleBlacklistedVideos() {
  const selectors = getVideoContainerSelectors() + ', ' + BLACKLIST_EXTRA_SELECTORS;
  const seen = new Set();

  document.querySelectorAll(selectors).forEach(node => {
    const container = findOutermostMatch(node, selectors);
    if (!container || seen.has(container)) return;
    seen.add(container);

    const keyword = getElementTitleBlacklistMatch(container);
    if (keyword !== null) {
      applyFilter(container, TITLE_BLACKLIST_REASON, keyword);
    }
  });
}

function hideTitleBlacklistedShorts() {
  document
    .querySelectorAll('ytm-shorts-lockup-view-model, a[href^="/shorts/"]')
    .forEach(node => {
      const container =
        node.closest('ytm-shorts-lockup-view-model') ||
        node.closest('ytd-rich-item-renderer, ytm-video-with-context-renderer') ||
        node;
      if (getElementTitleBlacklistMatch(container) !== null) {
        forceHide(container);
      }
    });
}

function hideTitleBlacklisted() {
  hideTitleBlacklistedVideos();
  hideTitleBlacklistedShorts();
}
