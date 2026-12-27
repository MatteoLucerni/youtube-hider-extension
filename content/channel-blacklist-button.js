const INLINE_BLACKLIST_BTN_ID = 'yt-hider-inline-blacklist-btn';

const INLINE_BLACKLIST_BAN_ICON =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.6"/><path d="m5.6 5.6 12.8 12.8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

function injectInlineBlacklistStyles() {
  injectInlineChannelActionStyles(
    'yt-hider-inline-blacklist-styles',
    'yt-hider-inline-blacklist',
    {
      focusOutline: '#8ab4f8',
      activeClass: 'is-blacklisted',
      activeBg: '#fce8e6',
      activeColor: '#c5221f',
      activeHoverBg: '#fad2ce',
      activeDarkBg: '#5c1a1a',
      activeDarkColor: '#f6aea9',
      activeDarkHoverBg: '#732121',
    },
  );

  if (document.getElementById('yt-hider-blacklist-hover-styles')) return;
  const style = document.createElement('style');
  style.id = 'yt-hider-blacklist-hover-styles';
  style.textContent = `
    .yt-hider-blacklist-hover-wrapper {
      position: fixed;
      transform: translateX(-50%);
      z-index: 2000;
      pointer-events: none;
      width: max-content;
      display: flex;
      justify-content: center;
      gap: 6px;
      animation: yt-hider-blacklist-pill-in 180ms ease-out;
      transition: opacity 90ms ease-out;
    }
    .yt-hider-blacklist-hover-wrapper .yt-hider-whitelist-btn,
    .yt-hider-blacklist-hover-wrapper .yt-hider-blacklist-btn,
    .yt-hider-blacklist-hover-wrapper .yt-hider-watched-btn {
      max-width: 100%;
      min-width: 0;
    }
    .yt-hider-blacklist-hover-wrapper.yt-hider-hover-pill-compact .yt-hider-whitelist-btn--active:not(.yt-hider-whitelist-btn-pending) svg {
      display: none;
    }
    .yt-hider-blacklist-hover-wrapper .yt-hider-hover-pill-btn-dormant {
      visibility: hidden;
      pointer-events: none;
    }
    .yt-hider-blacklist-hover-wrapper.yt-hider-blacklist-pill-quick {
      animation: yt-hider-blacklist-pill-quick-in 90ms ease-out;
    }
    .yt-hider-blacklist-hover-wrapper.yt-hider-blacklist-pill-hidden {
      opacity: 0;
      visibility: hidden;
      transition: none;
    }
    @keyframes yt-hider-blacklist-pill-in {
      from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
      to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @keyframes yt-hider-blacklist-pill-quick-in {
      from { opacity: 0; transform: translateX(-50%) scale(0.96); }
      to { opacity: 1; transform: translateX(-50%) scale(1); }
    }
    @media (prefers-reduced-motion: reduce) {
      .yt-hider-blacklist-hover-wrapper,
      .yt-hider-blacklist-hover-wrapper.yt-hider-blacklist-pill-quick {
        animation: none;
        transition: none;
      }
    }
  `;
  document.head.appendChild(style);
}

function findInlineBlacklistTooltipText(channel, isBlacklisted) {
  const many = isMultiChannel(channel);

  if (isBlacklisted) {
    return joinSentences(getText(many ? 'tooltipBlacklistRemoveMany' : 'tooltipBlacklistRemoveOne'), ON_PAGE_CONTROLS_TIP);
  }
  return joinSentences(getText(many ? 'tooltipBlacklistAddMany' : 'tooltipBlacklistAddOne'), ON_PAGE_CONTROLS_TIP);
}

function createInlineBlacklistButton(channel, isFlexibleActionsRow) {
  const btn = createInlineChannelActionButton(
    INLINE_BLACKLIST_BTN_ID,
    'yt-hider-inline-blacklist',
    channel,
    isFlexibleActionsRow,
  );

  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    const ch = btn.ytHiderChannelValue;
    if (!ch) return;
    setChannelBlacklisted(ch, !isChannelBlacklisted(ch));
    updateInlineBlacklistButtonState(btn, ch);
  });

  return btn;
}

function updateInlineBlacklistButtonState(btn, channel) {
  const isBlacklisted = isChannelBlacklisted(channel);

  updateInlineChannelActionButtonState(btn, 'yt-hider-inline-blacklist', channel, {
    isActive: isBlacklisted,
    activeClass: 'is-blacklisted',
    tooltipText: findInlineBlacklistTooltipText(channel, isBlacklisted),
    iconMarkup: INLINE_BLACKLIST_BAN_ICON,
    label: getText(isBlacklisted ? 'buttonBlacklisted' : 'buttonBlacklist'),
  });
}

let cancelInlineBlacklistPoll = null;

function syncInlineBlacklistButton(pathname, timeout = 3000) {
  syncInlineChannelActionButton(pathname, {
    timeout,
    buttonId: INLINE_BLACKLIST_BTN_ID,
    isEnabled: () => !prefs.hideInterfaceElements && prefs.channelBlacklistEnabled,
    createButton: createInlineBlacklistButton,
    updateButtonState: updateInlineBlacklistButtonState,
    getCancelPoll: () => cancelInlineBlacklistPoll,
    setCancelPoll: fn => {
      cancelInlineBlacklistPoll = fn;
    },
  });
}

function removeInlineBlacklistButton() {
  removeInlineChannelActionButton(
    INLINE_BLACKLIST_BTN_ID,
    () => cancelInlineBlacklistPoll,
    fn => {
      cancelInlineBlacklistPoll = fn;
    },
  );
}

let hoverPillEl = null;
let hoverPillContainer = null;
let hoverPillAnchor = null;
let hoverPillButtons = [];
let detachedHoverPills = [];
let lastMouseClientX = 0;
let lastMouseClientY = 0;
let hoverPillWatchdog = null;
let hoverPillFrame = null;
let hoverPillScrolling = false;
let hoverPillScrollIdleTimer = null;

const HOVER_PILL_TOP_OFFSET = 14;
const HOVER_PILL_SCROLL_IDLE_MS = 100;
const HOVER_PILL_WRAPPER_CLASS = 'yt-hider-blacklist-hover-wrapper';
const HOVER_PILL_DETACHED_CLASS = 'yt-hider-blacklist-pill-detached';
const HOVER_PILL_DORMANT_BUTTON_CLASS = 'yt-hider-hover-pill-btn-dormant';

function trackMouseForHoverPillWatchdog(e) {
  lastMouseClientX = e.clientX;
  lastMouseClientY = e.clientY;
}

function getHoverPillViewportTop() {
  const bar = document.querySelector('ytd-masthead, ytm-mobile-topbar-renderer');
  if (!bar) return 0;
  const rect = bar.getBoundingClientRect();
  if (rect.top > 0 || rect.bottom <= 0) return 0;
  return rect.bottom;
}

function setHoverPillHidden(el, hidden) {
  if (!el) return;
  el.classList.toggle('yt-hider-blacklist-pill-hidden', hidden);
}

function placeHoverPill(el, anchor) {
  if (!anchor || !anchor.isConnected) return false;
  const rect = anchor.getBoundingClientRect();
  const top = rect.top + HOVER_PILL_TOP_OFFSET;

  if (top < getHoverPillViewportTop() || top > window.innerHeight) {
    setHoverPillHidden(el, true);
    return true;
  }

  setHoverPillHidden(el, false);
  el.style.left = rect.left + rect.width / 2 + 'px';
  el.style.top = top + 'px';
  el.style.maxWidth = Math.max(24, rect.width - 12) + 'px';
  return true;
}

function positionHoverPill() {
  if (hoverPillEl && !placeHoverPill(hoverPillEl, hoverPillAnchor)) {
    clearBlacklistHoverButton();
  }
  detachedHoverPills.slice().forEach(pill => {
    if (!placeHoverPill(pill.el, pill.anchor)) removeDetachedHoverPill(pill, true);
  });
}

function schedulePositionHoverPill() {
  if (hoverPillFrame) return;
  hoverPillFrame = requestAnimationFrame(() => {
    hoverPillFrame = null;
    positionHoverPill();
  });
}

function showHoverPillAtPointer() {
  const stack = document.elementsFromPoint(lastMouseClientX, lastMouseClientY);
  for (const el of stack) {
    tryShowBlacklistHoverPill(el, true);
    if (hoverPillEl) return;
  }
}

function onHoverPillScroll() {
  hoverPillScrolling = true;
  if (hoverPillScrollIdleTimer) clearTimeout(hoverPillScrollIdleTimer);
  hoverPillScrollIdleTimer = setTimeout(onHoverPillScrollIdle, HOVER_PILL_SCROLL_IDLE_MS);
  detachedHoverPills.forEach(pill => setHoverPillHidden(pill.el, true));
  if (hoverPillEl) clearBlacklistHoverButton();
}

function onHoverPillScrollIdle() {
  hoverPillScrollIdleTimer = null;
  hoverPillScrolling = false;
  positionHoverPill();
  if (!hoverPillEl) showHoverPillAtPointer();
}

function startHoverPillWatchdog() {
  if (hoverPillWatchdog) return;
  hoverPillWatchdog = setInterval(() => {
    if (!hoverPillScrolling) positionHoverPill();
    if (hoverPillContainer) {
      const rect = hoverPillContainer.getBoundingClientRect();
      const stillInside =
        lastMouseClientX >= rect.left &&
        lastMouseClientX <= rect.right &&
        lastMouseClientY >= rect.top &&
        lastMouseClientY <= rect.bottom;
      if (!stillInside) clearBlacklistHoverButton();
    }
    stopHoverPillWatchdogIfIdle();
  }, 400);
}

function stopHoverPillWatchdogIfIdle() {
  if (hoverPillEl || detachedHoverPills.length) return;
  if (hoverPillWatchdog) {
    clearInterval(hoverPillWatchdog);
    hoverPillWatchdog = null;
  }
}

function isHoverPillEligible(pathname) {
  return prefs.extensionEnabled && !prefs.hideInterfaceElements && isCoreFilterPath(pathname);
}

function isBlacklistHoverEligible(pathname) {
  return isHoverPillEligible(pathname) && prefs.channelBlacklistEnabled;
}

function isWhitelistedHoverEligible(channel, pathname) {
  if (!isHoverPillEligible(pathname) || !isChannelExempt(channel)) return false;
  const pageChannel = channelHandleFromPathname(pathname);
  return !pageChannel || !channelListIncludes(channel, [pageChannel]);
}

function isMarkWatchedHoverEligible(pathname) {
  return isHoverPillEligible(pathname) && isMarkedWatchedActive(pathname);
}

const HOVER_PILL_PENDING_CLASSES = [
  'yt-hider-whitelist-btn-pending',
  'yt-hider-blacklist-btn-pending',
  'yt-hider-watched-btn-pending',
];

function isHoverPillButtonPending(btn) {
  return HOVER_PILL_PENDING_CLASSES.some(cls => btn.classList.contains(cls));
}

function isHoverPillLabelCut(btn) {
  const label = btn.querySelector('.yt-hider-whitelist-label');
  return !!label && label.scrollWidth > label.clientWidth;
}

function isContainerAlreadyFiltered(container) {
  return !!(container.dataset.ytHiderHidden || container.dataset.ytHiderDimmed);
}

function getHoverThumbnailAnchor(container) {
  return (
    container.querySelector('ytd-thumbnail') ||
    container.querySelector('yt-thumbnail-view-model') ||
    container.querySelector('ytm-thumbnail-cover-view-model') ||
    container
  );
}

function findDetachedHoverPill(match) {
  return detachedHoverPills.find(pill => pill.el === match || pill.container === match) || null;
}

function detachHoverPill() {
  if (!hoverPillEl) return;
  const pill = {
    el: hoverPillEl,
    container: hoverPillContainer,
    anchor: hoverPillAnchor,
    buttons: hoverPillButtons,
  };
  pill.el.classList.add(HOVER_PILL_DETACHED_CLASS);
  pill.buttons.forEach(btn => {
    if (!isHoverPillButtonPending(btn)) btn.classList.add(HOVER_PILL_DORMANT_BUTTON_CLASS);
  });
  detachedHoverPills.push(pill);
  hoverPillEl = null;
  hoverPillContainer = null;
  hoverPillAnchor = null;
  hoverPillButtons = [];
}

function removeDetachedHoverPill(pill, cancelPending) {
  const index = detachedHoverPills.indexOf(pill);
  if (index === -1) return;
  detachedHoverPills.splice(index, 1);
  if (cancelPending) {
    pill.buttons.forEach(btn => {
      if (btn.ytHiderCancelPending) btn.ytHiderCancelPending();
    });
  }
  pill.el.remove();
  stopHoverPillWatchdogIfIdle();
}

function clearBlacklistHoverButton() {
  if (hoverPillEl) hoverPillEl.remove();
  hoverPillEl = null;
  hoverPillContainer = null;
  hoverPillAnchor = null;
  hoverPillButtons = [];
  stopHoverPillWatchdogIfIdle();
}

function removeBlacklistHoverButton() {
  detachedHoverPills.slice().forEach(pill => removeDetachedHoverPill(pill, true));
  clearBlacklistHoverButton();
}

function showBlacklistHoverButton(container, actions, quick) {
  if (hoverPillContainer === container && hoverPillEl) return;

  clearBlacklistHoverButton();
  document
    .querySelectorAll(`.${HOVER_PILL_WRAPPER_CLASS}:not(.${HOVER_PILL_DETACHED_CLASS})`)
    .forEach(stray => stray.remove());

  const anchor = getHoverThumbnailAnchor(container);

  const wrapper = document.createElement('div');
  wrapper.className = HOVER_PILL_WRAPPER_CLASS;
  if (quick) wrapper.classList.add('yt-hider-blacklist-pill-quick');

  const onCommit = () => {
    const detached = findDetachedHoverPill(wrapper);
    if (detached) removeDetachedHoverPill(detached, false);
    else if (hoverPillEl === wrapper) clearBlacklistHoverButton();
  };

  const buttons = [];
  if (actions.videoId) {
    buttons.push(
      createMarkWatchedButton(
        actions.videoId,
        () => ({
          title: extractTitleFromContainer(container),
          channel: resolveChannelForElement(container),
        }),
        onCommit,
      ),
    );
  }
  if (actions.whitelistedChannel) {
    buttons.push(createWhitelistedButton(actions.whitelistedChannel, onCommit));
  } else if (actions.channel) {
    buttons.push(createBlacklistButton(actions.channel, onCommit));
  }

  const solid = !isContainerAlreadyFiltered(container);
  buttons.forEach(btn => {
    if (solid) btn.classList.add('yt-hider-blacklist-btn--solid');
    btn.addEventListener('click', () => {
      const detached = findDetachedHoverPill(wrapper);
      if (isHoverPillButtonPending(btn)) {
        if (!detached && hoverPillEl === wrapper) detachHoverPill();
        return;
      }
      if (detached) {
        removeDetachedHoverPill(detached, false);
        showHoverPillAtPointer();
      }
    });
    wrapper.appendChild(btn);
  });
  document.body.appendChild(wrapper);

  hoverPillEl = wrapper;
  hoverPillContainer = container;
  hoverPillAnchor = anchor;
  hoverPillButtons = buttons;
  positionHoverPill();
  if (buttons.some(isHoverPillLabelCut)) wrapper.classList.add('yt-hider-hover-pill-compact');
  startHoverPillWatchdog();
}

function tryShowBlacklistHoverPill(target, quick) {
  const pathname = window.location.pathname;
  if (!isHoverPillEligible(pathname)) return;
  if (!target || !target.closest) return;
  if (hoverPillEl && hoverPillContainer && hoverPillContainer.contains(target)) {
    return;
  }

  const container = findOutermostMatch(target, getVideoContainerSelectors());
  if (!container) return;
  if (hoverPillContainer === container && hoverPillEl) return;
  if (findDetachedHoverPill(container)) return;

  const actions = { whitelistedChannel: null, channel: null, videoId: null };
  const ch = resolveChannelForElement(container);
  if (channelIsPresent(ch) && !isChannelBlacklisted(ch)) {
    if (isWhitelistedHoverEligible(ch, pathname)) actions.whitelistedChannel = ch;
    else if (isBlacklistHoverEligible(pathname)) actions.channel = ch;
  }
  if (isMarkWatchedHoverEligible(pathname)) {
    const videoId = extractVideoIdFromContainer(container);
    if (videoId && !isVideoMarkedWatched(videoId)) actions.videoId = videoId;
  }
  if (!actions.whitelistedChannel && !actions.channel && !actions.videoId) return;

  showBlacklistHoverButton(container, actions, quick);
}

function handleBlacklistHoverOver(e) {
  if (hoverPillScrolling) return;
  tryShowBlacklistHoverPill(e.target);
}

function handleBlacklistHoverOut(e) {
  if (!hoverPillContainer) return;
  if (!e.target || !hoverPillContainer.contains(e.target)) return;

  const related = e.relatedTarget;
  if (related && hoverPillContainer.contains(related)) return;

  const rect = hoverPillContainer.getBoundingClientRect();
  if (
    e.clientX >= rect.left &&
    e.clientX <= rect.right &&
    e.clientY >= rect.top &&
    e.clientY <= rect.bottom
  ) {
    return;
  }

  clearBlacklistHoverButton();
}

let blacklistHoverListenerAttached = false;

function attachBlacklistHoverListener() {
  if (blacklistHoverListenerAttached) return;
  blacklistHoverListenerAttached = true;

  document.addEventListener('mouseover', handleBlacklistHoverOver, true);
  document.addEventListener('mouseout', handleBlacklistHoverOut, true);
  document.addEventListener('mousemove', trackMouseForHoverPillWatchdog, true);
  document.addEventListener('scroll', onHoverPillScroll, true);
  window.addEventListener('resize', schedulePositionHoverPill);
}
