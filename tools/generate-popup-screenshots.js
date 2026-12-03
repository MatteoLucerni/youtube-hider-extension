const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { buildManagerSample, buildListsSample, LIST_SAMPLE_PASTE } = require('./screenshot-utils');

const EXTENSION_PATH = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(EXTENSION_PATH, 'docs', 'assets', 'images');
const PROFILE_DIR = path.join(os.tmpdir(), `yt-hider-screenshot-${Date.now()}`);
const POPUP_SAMPLE_CONTEXT = { page: 'channel', channel: '/@harborlightsound', activeFilters: 8 };

async function main() {
  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    channel: 'chromium',
    viewport: { width: 410, height: 800 },
    args: [
      `--disable-extensions-except=${EXTENSION_PATH}`,
      `--load-extension=${EXTENSION_PATH}`,
      '--no-first-run',
    ],
  });

  try {
    const serviceWorker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent('serviceworker'));
    const extensionId = new URL(serviceWorker.url()).hostname;
    await serviceWorker.evaluate(data => chrome.storage.local.set(data), buildListsSample());
    const managerSample = await buildManagerSample();
    await serviceWorker.evaluate(data => chrome.storage.local.set(data), managerSample);

    const page = await context.newPage();
    await page.addInitScript(sampleContext => {
      const tab = { id: 4242, url: 'https://www.youtube.com/' + sampleContext.channel.slice(1) };
      Object.defineProperty(chrome.tabs, 'query', {
        configurable: true,
        value: (query, callback) => {
          if (callback) callback([tab]);
          return Promise.resolve([tab]);
        },
      });
      Object.defineProperty(chrome.tabs, 'sendMessage', {
        configurable: true,
        value: (tabId, message, callback) => {
          const response = message && message.type === 'GET_PAGE_CONTEXT' ? sampleContext : undefined;
          if (callback) callback(response);
          return Promise.resolve(response);
        },
      });
    }, POPUP_SAMPLE_CONTEXT);
    await page.setViewportSize({ width: 400, height: 600 });
    await page.goto(
      `chrome-extension://${extensionId}/popup/popup.html?standalone=true`
    );
    await page.waitForSelector('.filter-card');
    await page.addStyleTag({ content: '* { scrollbar-width: none; } ::-webkit-scrollbar { display: none; }' });
    await page.waitForTimeout(300);

    for (const tab of ['filters', 'lists', 'settings']) {
      await page.click(`#tab-${tab}`);
      await page.waitForTimeout(300);
      await page.screenshot({
        path: path.join(OUTPUT_DIR, `popup-${tab}.png`),
      });
    }

    const managerPage = await context.newPage();
    await managerPage.setViewportSize({ width: 900, height: 600 });
    await managerPage.goto(`chrome-extension://${extensionId}/popup/manage.html#marked-watched`);
    await managerPage.waitForSelector('#panel-marked-watched .item-row');
    await managerPage.waitForFunction(() =>
      Array.from(document.images).every(img => img.complete && img.naturalWidth > 0)
    );
    await managerPage.waitForTimeout(300);

    await managerPage.screenshot({
      path: path.join(OUTPUT_DIR, 'watched-manager.png'),
      fullPage: true,
    });

    await managerPage.setViewportSize({ width: 900, height: 1000 });
    await managerPage.goto(`chrome-extension://${extensionId}/popup/manage.html#channel-whitelist`);
    await managerPage.waitForSelector('#panel-channel-whitelist .item-row');
    await managerPage.addStyleTag({ content: 'html { scrollbar-width: none; } ::-webkit-scrollbar { display: none; }' });
    await managerPage.fill('#add-input-channel-whitelist', LIST_SAMPLE_PASTE);
    await managerPage.waitForSelector('#panel-channel-whitelist .add-preview li');
    await managerPage.evaluate(() => document.activeElement.blur());
    await managerPage.waitForTimeout(300);

    await managerPage.screenshot({
      path: path.join(OUTPUT_DIR, 'lists-manager.png'),
    });

    console.log(`Screenshots written to ${OUTPUT_DIR}`);
  } finally {
    await context.close();
    fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
