const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync, spawnSync } = require('child_process');
const { buildListsSample, LIST_SAMPLE_PASTE } = require('./screenshot-utils');
const { writeMusicWav } = require('./demo-video-music');

const EXTENSION_PATH = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(EXTENSION_PATH, '.cache', 'demo-video');
const WORK_DIR = path.join(CACHE_DIR, 'work');
const VENV_DIR = path.join(CACHE_DIR, 'venv');
const OUTPUT_DIR = path.join(EXTENSION_PATH, 'docs', 'assets', 'video');
const OUTPUT_VIDEO = path.join(OUTPUT_DIR, 'demo.mp4');
const OUTPUT_POSTER = path.join(OUTPUT_DIR, 'demo-poster.jpg');
const PROFILE_DIR = path.join(os.tmpdir(), `yt-hider-demo-video-${Date.now()}`);
const LOGO_PATH = path.join(EXTENSION_PATH, 'assets', 'icons', 'youtube-hider-logo.png');
const INTER_FONT_PATH = path.join(EXTENSION_PATH, 'docs', 'assets', 'fonts', 'inter-latin.woff2');
const DISPLAY_FONT_PATH = path.join(EXTENSION_PATH, 'docs', 'assets', 'fonts', 'space-grotesk-700-latin.woff2');
const BEFORE_AFTER_PATH = path.join(EXTENSION_PATH, 'store-listing', 'screenshots', '2-before-after.png');
const BEFORE_PANEL = { x: 48, y: 190, width: 576, height: 590 };
const AFTER_PANEL = { x: 656, y: 190, width: 576, height: 590 };

const KOKORO_MODEL_URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx';
const KOKORO_VOICES_URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin';
const KOKORO_MODEL_PATH = path.join(CACHE_DIR, 'kokoro-v1.0.int8.onnx');
const KOKORO_VOICES_PATH = path.join(CACHE_DIR, 'voices-v1.0.bin');
const VOICE = 'af_heart';

const VIEWPORT = { width: 1024, height: 576 };
const SCALE = 1.25;
const TIME_SCALE = 3;
const FRAME_RATE = 60;
const OUTRO_SECONDS = 4.2;
const CALLOUT_X = 560;
const POPUP_SAMPLE_CONTEXT = { page: 'home', channel: '/@harborlightsound', activeFilters: 6 };

const NARRATION = {
  hook: 'Is your YouTube feed full of Shorts and videos you have already seen? YouTube Hider cleans it up, so you only see what you want to watch.',
  watched: 'Turn on Watched videos, and everything you have already seen disappears. Drag the slider to decide how much counts as watched.',
  views: 'Skip videos with too few views, or too many, with the View count filter.',
  formats: 'Shorts, Mixes, playlists and live streams? Gone, with a single switch.',
  words: 'On the Lists tab, type any word you are tired of seeing. Every video with that word in its title is hidden.',
  manage: 'And when your lists grow, manage thousands of channels on one page. Paste them in, check the preview, and add them all at once.',
  outro: 'YouTube Hider. A free extension for your browser.',
};

const POPUP_STAGE_CSS = `
html{background:radial-gradient(1200px 700px at 75% 40%, #16181d 0%, #0b0b0c 70%)!important}
body.standalone-page{margin:0 0 0 96px!important;border:1px solid #2e2e31!important;box-shadow:0 40px 90px -30px rgba(0,0,0,.9),0 0 80px -30px rgba(107,163,255,.35)}
`;

function installStage(fontUrl) {
  const install = () => {
    if (document.getElementById('demo-cursor')) return;
    const style = document.createElement('style');
    style.textContent = `
@font-face{font-family:DemoInter;src:url(${fontUrl}) format('woff2');font-weight:100 900}
#demo-cursor{position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px)}
#demo-cursor svg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.demo-ring{position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border:2px solid #8ab4f8;border-radius:50%;pointer-events:none;z-index:2147483646;animation:demo-ring .5s ease-out forwards}
@keyframes demo-ring{from{transform:scale(.3);opacity:1}to{transform:scale(1.2);opacity:0}}
*{scrollbar-width:none}::-webkit-scrollbar{display:none}
.demo-layer{position:fixed;inset:0;pointer-events:none;z-index:2147483640}
.demo-box{position:fixed;max-width:380px;padding:16px 20px;background:#1b1b1e;border:1px solid #3a3a3a;border-left:3px solid #8ab4f8;border-radius:8px;box-shadow:0 20px 50px -12px rgba(0,0,0,.8);font-family:DemoInter,system-ui,sans-serif;opacity:0}
.demo-box b{display:block;font-size:21px;line-height:1.25;color:#ebebeb;font-weight:700;letter-spacing:-.01em}
.demo-box b em{font-style:normal;color:#8ab4f8}
.demo-box span{display:block;margin-top:6px;font-size:15px;line-height:1.45;color:#b5b5b5}
.demo-box.hero{background:none;border:0;box-shadow:none;max-width:440px}
.demo-box.hero b{font-size:40px;letter-spacing:-.02em}
.demo-box.hero span{font-size:19px;margin-top:12px}
.demo-arrow{position:fixed;inset:0;width:100%;height:100%;overflow:visible}
.demo-arrow path{fill:none;stroke:#8ab4f8;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
.demo-highlight{position:fixed;border:2px solid #8ab4f8;border-radius:10px;box-shadow:0 0 0 4px rgba(138,180,248,.18);opacity:0}
`;
    document.documentElement.appendChild(style);
    const cursor = document.createElement('div');
    cursor.id = 'demo-cursor';
    cursor.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(cursor);
    addEventListener('mousemove', event => {
      cursor.style.transform = `translate(${event.clientX - 3}px,${event.clientY - 2}px)`;
    }, true);
    addEventListener('mousedown', event => {
      const ring = document.createElement('div');
      ring.className = 'demo-ring';
      ring.style.left = event.clientX + 'px';
      ring.style.top = event.clientY + 'px';
      document.documentElement.appendChild(ring);
      setTimeout(() => ring.remove(), 600);
    }, true);

    const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
    let current = null;
    const leaving = [];
    const tick = () => {
      const now = performance.now();
      for (let i = leaving.length - 1; i >= 0; i--) {
        const item = leaving[i];
        const k = 1 - ease((now - item.at) / 300);
        item.layer.style.opacity = k;
        if (k <= 0) {
          item.layer.remove();
          leaving.splice(i, 1);
        }
      }
      if (current) {
        const c = current;
        const shown = ease((now - c.at) / 420);
        c.box.style.opacity = shown;
        c.box.style.transform = `translateY(${(1 - shown) * 8}px)`;
        const target = c.target ? document.querySelector(c.target) : null;
        if (target && c.highlight) {
          const r = target.getBoundingClientRect();
          const pad = 5;
          Object.assign(c.highlight.style, {
            left: r.left - pad + 'px',
            top: r.top - pad + 'px',
            width: r.width + pad * 2 + 'px',
            height: r.height + pad * 2 + 'px',
          });
          c.highlight.style.opacity = ease((now - c.at - (c.line ? 450 : 150)) / 300);
          if (c.line) {
            const box = c.box.getBoundingClientRect();
            const toLeft = box.left > r.right;
            const sx = toLeft ? box.left - 6 : box.right + 6;
            const sy = Math.min(Math.max(r.top + r.height / 2, box.top + 18), box.bottom - 18);
            const ex = toLeft ? r.right + pad + 6 : r.left - pad - 6;
            const ey = r.top + r.height / 2;
            const mx = (sx + ex) / 2;
            const dir = toLeft ? 1 : -1;
            c.line.setAttribute('d', `M${sx},${sy} C${mx},${sy} ${mx},${ey} ${ex},${ey}`);
            c.head.setAttribute('d', `M${ex + 10 * dir},${ey - 7} L${ex},${ey} L${ex + 10 * dir},${ey + 7}`);
            const length = c.line.getTotalLength();
            const drawn = ease((now - c.at - 150) / 450);
            c.line.style.strokeDasharray = length;
            c.line.style.strokeDashoffset = length * (1 - drawn);
            c.head.style.opacity = drawn >= 1 ? 1 : 0;
          }
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    window.__demoCallout = ({ title, accent, text, box, target, hero, arrow = true } = {}) => {
      if (current) {
        leaving.push({ layer: current.layer, at: performance.now() });
        current = null;
      }
      if (!title) return;
      const layer = document.createElement('div');
      layer.className = 'demo-layer';
      const card = document.createElement('div');
      card.className = 'demo-box' + (hero ? ' hero' : '');
      const heading = document.createElement('b');
      heading.append(title);
      if (accent) {
        const em = document.createElement('em');
        em.textContent = accent;
        heading.append(' ', em);
      }
      card.appendChild(heading);
      if (text) {
        const detail = document.createElement('span');
        detail.textContent = text;
        card.appendChild(detail);
      }
      card.style.left = box.x + 'px';
      card.style.top = box.y + 'px';
      const c = { layer, box: card, target, at: performance.now() };
      if (target) {
        c.highlight = document.createElement('div');
        c.highlight.className = 'demo-highlight';
        layer.appendChild(c.highlight);
        if (arrow) {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'demo-arrow');
          c.line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          c.head = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          c.head.style.opacity = 0;
          svg.append(c.line, c.head);
          layer.appendChild(svg);
        }
      }
      layer.appendChild(card);
      document.documentElement.appendChild(layer);
      current = c;
    };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
}

function dataUrl(filePath, mime) {
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with code ${result.status}`);
  return result.stdout;
}

function findPython() {
  const candidates = [process.env.PYTHON, 'python3', 'python', 'py'].filter(Boolean);
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ['--version'], { encoding: 'utf8' });
    if (!result.error && result.status === 0) return candidate;
  }
  throw new Error('Python 3 was not found. Install it or set the PYTHON environment variable');
}

function venvPython() {
  return process.platform === 'win32'
    ? path.join(VENV_DIR, 'Scripts', 'python.exe')
    : path.join(VENV_DIR, 'bin', 'python');
}

async function download(url, filePath) {
  if (fs.existsSync(filePath)) return;
  console.log(`Downloading ${path.basename(filePath)}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed for ${url}: ${response.status}`);
  fs.writeFileSync(filePath + '.part', Buffer.from(await response.arrayBuffer()));
  fs.renameSync(filePath + '.part', filePath);
}

async function generateNarration() {
  if (!fs.existsSync(venvPython())) {
    console.log('Creating the Python environment for the voice');
    run(findPython(), ['-m', 'venv', VENV_DIR], { stdio: 'inherit' });
    run(venvPython(), ['-m', 'pip', 'install', '--quiet', 'kokoro-onnx'], { stdio: 'inherit' });
  }
  await download(KOKORO_MODEL_URL, KOKORO_MODEL_PATH);
  await download(KOKORO_VOICES_URL, KOKORO_VOICES_PATH);
  const linesPath = path.join(WORK_DIR, 'narration.json');
  fs.writeFileSync(linesPath, JSON.stringify(NARRATION));
  console.log('Generating the voice');
  const output = run(venvPython(), [
    path.join(__dirname, 'demo-video-tts.py'),
    linesPath,
    WORK_DIR,
    KOKORO_MODEL_PATH,
    KOKORO_VOICES_PATH,
    VOICE,
  ]);
  return JSON.parse(output.trim().split('\n').pop());
}

function installSlowMotion(scale) {
  if (window.__demoSlowMotion) return;
  window.__demoSlowMotion = true;
  const realNow = performance.now.bind(performance);
  const realDateNow = Date.now;
  const origin = realNow();
  const dateOrigin = realDateNow();
  const virtual = value => origin + (value - origin) / scale;
  performance.now = () => virtual(realNow());
  Date.now = () => dateOrigin + (realDateNow() - dateOrigin) / scale;
  const realSetTimeout = window.setTimeout.bind(window);
  const realSetInterval = window.setInterval.bind(window);
  window.setTimeout = (callback, delay, ...args) => realSetTimeout(callback, (Number(delay) || 0) * scale, ...args);
  window.setInterval = (callback, delay, ...args) => realSetInterval(callback, (Number(delay) || 0) * scale, ...args);
  const realFrame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = callback => realFrame(() => callback(performance.now()));
}

function pause(page, milliseconds) {
  return page.waitForTimeout(milliseconds * TIME_SCALE);
}

function createRecorder(page, name) {
  const dir = path.join(WORK_DIR, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const frames = [];
  const cues = [];
  let session;
  let startedAt;
  let running = false;
  let loop;
  const now = () => Date.now() / 1000 / TIME_SCALE;
  return {
    async start() {
      session = await page.context().newCDPSession(page);
      await session.send('Animation.enable');
      await session.send('Animation.setPlaybackRate', { playbackRate: 1 / TIME_SCALE });
      running = true;
      loop = (async () => {
        while (running) {
          const shot = await session
            .send('Page.captureScreenshot', {
              format: 'jpeg',
              quality: 90,
              optimizeForSpeed: true,
              clip: { x: 0, y: 0, width: VIEWPORT.width, height: VIEWPORT.height, scale: SCALE },
            })
            .catch(() => null);
          if (shot) frames.push({ data: shot.data, at: now() });
        }
      })();
      await pause(page, 300);
      startedAt = now();
    },
    cue(line) {
      const at = now() - startedAt;
      cues.push({ line, at });
      return at;
    },
    elapsed() {
      return now() - startedAt;
    },
    async stop() {
      const endedAt = now();
      running = false;
      await loop;
      const kept = frames.filter(frame => frame.at >= startedAt);
      const before = frames.filter(frame => frame.at < startedAt).pop();
      if (before) kept.unshift({ ...before, at: startedAt });
      let list = '';
      kept.forEach((frame, index) => {
        const file = path.join(dir, `${String(index).padStart(5, '0')}.jpg`);
        fs.writeFileSync(file, Buffer.from(frame.data, 'base64'));
        const next = index + 1 < kept.length ? kept[index + 1].at : endedAt;
        list += `file '${file.replace(/\\/g, '/')}'\nduration ${Math.max(0.001, next - frame.at).toFixed(3)}\n`;
      });
      list += `file '${path.join(dir, `${String(kept.length - 1).padStart(5, '0')}.jpg`).replace(/\\/g, '/')}'\n`;
      const listPath = path.join(dir, 'list.txt');
      fs.writeFileSync(listPath, list);
      return { listPath, duration: endedAt - startedAt, cues };
    },
  };
}

async function center(page, selector) {
  const box = await page.locator(selector).first().boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

const pointerPositions = new WeakMap();

async function glide(page, x, y, duration = 600) {
  duration *= TIME_SCALE;
  const from = pointerPositions.get(page) || { x, y };
  const startedAt = Date.now();
  for (;;) {
    const progress = Math.min(1, (Date.now() - startedAt) / duration);
    const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
    await page.mouse.move(from.x + (x - from.x) * eased, from.y + (y - from.y) * eased);
    if (progress === 1) break;
    await pause(page, 8);
  }
  pointerPositions.set(page, { x, y });
}

async function clickAt(page, selector, dx = 0) {
  const point = await center(page, selector);
  await glide(page, point.x + dx, point.y);
  await pause(page, 160);
  await page.mouse.down();
  await pause(page, 70);
  await page.mouse.up();
}

async function waitForLine(recorder, page, durations, startedAt, line, tail = 0.45) {
  const remaining = startedAt + durations[line] + tail - recorder.elapsed();
  if (remaining > 0) await pause(page, remaining * 1000);
}

async function recordHook(context, durations) {
  const page = await context.newPage();
  const image = dataUrl(BEFORE_AFTER_PATH, 'image/png');
  await page.setContent(`<!DOCTYPE html><html><head><style>
@font-face{font-family:Display;src:url(${dataUrl(DISPLAY_FONT_PATH, 'font/woff2')}) format('woff2');font-weight:700}
@font-face{font-family:Body;src:url(${dataUrl(INTER_FONT_PATH, 'font/woff2')}) format('woff2');font-weight:100 900}
html,body{margin:0;height:100%;overflow:hidden;background:radial-gradient(1200px 700px at 75% 40%, #16181d 0%, #0b0b0c 70%)}
.frame{position:absolute;left:72px;top:40px;width:${Math.round(BEFORE_PANEL.width * 0.84)}px;height:${Math.round(BEFORE_PANEL.height * 0.84)}px;border-radius:12px;overflow:hidden;border:1px solid #2e2e31;box-shadow:0 40px 90px -30px rgba(0,0,0,.9),0 0 80px -30px rgba(107,163,255,.35)}
.shot{position:absolute;inset:0;background-image:url(${image});background-repeat:no-repeat;background-size:${Math.round(1280 * 0.84)}px auto}
.before{background-position:-${Math.round(BEFORE_PANEL.x * 0.84)}px -${Math.round(BEFORE_PANEL.y * 0.84)}px}
.after{background-position:-${Math.round(AFTER_PANEL.x * 0.84)}px -${Math.round(AFTER_PANEL.y * 0.84)}px;clip-path:inset(0 100% 0 0)}
.edge{position:absolute;top:0;bottom:0;width:3px;background:#8ab4f8;box-shadow:0 0 18px 4px rgba(138,180,248,.6);left:0;opacity:0}
.text{position:absolute;left:600px;top:190px;width:380px;font-family:Body,sans-serif}
.label{position:absolute;inset:0}
.label b{display:block;font:700 40px/1.12 Display,sans-serif;color:#ebebeb;letter-spacing:-.02em}
.label b em{font-style:normal;color:#8ab4f8}
.label span{display:block;margin-top:14px;font-size:19px;line-height:1.45;color:#b5b5b5}
.label.after-label{opacity:0}
</style></head><body>
<div class="frame"><div class="shot before"></div><div class="shot after"></div><div class="edge"></div></div>
<div class="text"><div class="label before-label"><b>Your feed, <em>today</em></b><span>Shorts and videos you have already watched, everywhere</span></div>
<div class="label after-label"><b>With YouTube <em>Hider</em></b><span>Only the videos you want to watch</span></div></div>
<script>
window.__playHook = wipeAt => {
  const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const after = document.querySelector('.after');
  const edge = document.querySelector('.edge');
  const beforeLabel = document.querySelector('.before-label');
  const afterLabel = document.querySelector('.after-label');
  const width = document.querySelector('.frame').clientWidth;
  const start = performance.now();
  const tick = () => {
    const t = (performance.now() - start) / 1000;
    const p = ease(Math.min(Math.max((t - wipeAt) / 1.4, 0), 1));
    after.style.clipPath = 'inset(0 ' + (100 - p * 100) + '% 0 0)';
    edge.style.left = p * width - 1 + 'px';
    edge.style.opacity = p > 0 && p < 1 ? 1 : 0;
    const swap = Math.min(Math.max((t - wipeAt - 0.4) / 0.5, 0), 1);
    beforeLabel.style.opacity = 1 - swap;
    beforeLabel.style.transform = 'translateY(' + -swap * 10 + 'px)';
    afterLabel.style.opacity = swap;
    afterLabel.style.transform = 'translateY(' + (1 - swap) * 10 + 'px)';
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
</script></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(installSlowMotion, TIME_SCALE);
  await pause(page, 300);
  const recorder = createRecorder(page, 'hook');
  await recorder.start();
  await pause(page, 300);
  const started = recorder.cue('hook');
  await page.evaluate(at => window.__playHook(at), durations.hook * 0.5);
  await waitForLine(recorder, page, durations, started, 'hook', 0.7);
  const result = await recorder.stop();
  await page.close();
  return result;
}

async function recordPopup(context, extensionId, durations) {
  const page = await context.newPage();
  await page.addInitScript(sampleContext => {
    const tab = { id: 4242, url: 'https://www.youtube.com/' };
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
  await page.addInitScript(installSlowMotion, TIME_SCALE);
  await page.addInitScript(installStage, dataUrl(INTER_FONT_PATH, 'font/woff2'));
  await page.goto(`chrome-extension://${extensionId}/popup/popup.html?standalone=true`);
  await page.waitForSelector('.filter-card');
  await page.addStyleTag({ content: POPUP_STAGE_CSS });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(900, 520);
  pointerPositions.set(page, { x: 900, y: 520 });
  await pause(page, 900);

  const callout = options => page.evaluate(o => window.__demoCallout(o), options);
  const recorder = createRecorder(page, 'popup');
  await recorder.start();
  await pause(page, 400);

  let started = recorder.cue('watched');
  await callout({ title: 'Hide what you have watched', text: 'One switch, and seen videos leave your feed', box: { x: CALLOUT_X, y: 70 }, target: '#filter-watched .filter-head' });
  await pause(page, 900);
  await clickAt(page, '#filter-watched .toggle-switch');
  await pause(page, 700);
  await clickAt(page, '#filter-watched .filter-toggle', -60);
  await pause(page, 500);
  await callout({ title: 'Decide what counts as watched', text: 'Drag to set how much of a video you need to have seen', box: { x: CALLOUT_X, y: 150 }, target: '#filter-watched .slider-box' });
  await pause(page, 700);
  const slider = await page.locator('#perc-hide').boundingBox();
  const sliderX = value => slider.x + 8 + ((slider.width - 16) * (value - 1)) / 99;
  const sliderY = slider.y + slider.height / 2;
  await glide(page, sliderX(20), sliderY);
  await page.mouse.down();
  await glide(page, sliderX(65), sliderY, 900);
  await glide(page, sliderX(60), sliderY, 300);
  await page.mouse.up();
  await waitForLine(recorder, page, durations, started, 'watched');

  started = recorder.cue('views');
  await callout();
  await clickAt(page, '#filter-watched .filter-toggle', -60);
  await pause(page, 400);
  await clickAt(page, '#filter-views .filter-toggle', -60);
  await pause(page, 500);
  await callout({ title: 'Filter by view count', text: 'Hide videos with too few views, or too many', box: { x: CALLOUT_X, y: 150 }, target: '#filter-views .slider-pair' });
  await pause(page, 600);
  const views = await page.locator('#views-hide').boundingBox();
  const viewsMax = Number(await page.getAttribute('#views-hide', 'max'));
  const viewsValue = Number(await page.inputValue('#views-hide'));
  const viewsX = index => views.x + 8 + ((views.width - 16) * index) / viewsMax;
  const viewsY = views.y + views.height / 2;
  await glide(page, viewsX(viewsValue), viewsY);
  await page.mouse.down();
  await glide(page, viewsX(viewsValue + 6), viewsY, 900);
  await glide(page, viewsX(viewsValue + 5), viewsY, 300);
  await page.mouse.up();
  await waitForLine(recorder, page, durations, started, 'views');

  started = recorder.cue('formats');
  await callout();
  await clickAt(page, '#filter-views .filter-toggle', -60);
  await pause(page, 250);
  await page.evaluate(() => {
    const card = document.querySelector('.formats-card');
    const scroller = document.querySelector('.panel-main');
    const box = card.getBoundingClientRect();
    const area = scroller.getBoundingClientRect();
    const from = scroller.scrollTop;
    const to = from + box.top + box.height / 2 - (area.top + area.height / 2);
    const start = performance.now();
    const step = () => {
      const progress = Math.min(1, (performance.now() - start) / 500);
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      scroller.scrollTop = from + (to - from) * eased;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await pause(page, 700);
  await callout({ title: 'Shorts, Mixes and live streams', text: 'Each one goes with a single switch', box: { x: CALLOUT_X, y: 200 }, target: '.formats-card' });
  await pause(page, 500);
  await clickAt(page, '#hide-mixes-enabled + .toggle-slider');
  await pause(page, 350);
  await clickAt(page, '#hide-lives-enabled + .toggle-slider');
  await waitForLine(recorder, page, durations, started, 'formats', 0.35);

  started = recorder.cue('words');
  await callout();
  await clickAt(page, '#tab-lists');
  await pause(page, 500);
  await callout({ title: 'Block any word in a title', text: 'Every video with that word is hidden, everywhere', box: { x: CALLOUT_X, y: 170 }, target: '.word-card' });
  await pause(page, 500);
  await clickAt(page, '#word-input');
  await pause(page, 200);
  await page.keyboard.type('reaction', { delay: 85 * TIME_SCALE });
  await pause(page, 300);
  await clickAt(page, '#word-blacklist');
  await waitForLine(recorder, page, durations, started, 'words', 0.6);
  await callout();
  await pause(page, 400);
  const result = await recorder.stop();
  await page.close();
  return result;
}

async function recordManager(context, extensionId, durations) {
  const page = await context.newPage();
  await page.addInitScript(installSlowMotion, TIME_SCALE);
  await page.addInitScript(installStage, dataUrl(INTER_FONT_PATH, 'font/woff2'));
  await page.goto(`chrome-extension://${extensionId}/popup/manage.html#channel-whitelist`);
  await page.waitForSelector('#panel-channel-whitelist .item-row');
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(980, 540);
  pointerPositions.set(page, { x: 980, y: 540 });
  await pause(page, 900);

  const callout = options => page.evaluate(o => window.__demoCallout(o), options);
  const recorder = createRecorder(page, 'manage');
  await recorder.start();
  await pause(page, 300);
  const started = recorder.cue('manage');
  const input = '#add-input-channel-whitelist';
  await callout({ title: 'Paste many channels at once', text: 'Handles or links, one per line', box: { x: 600, y: 474 }, target: input, arrow: false });
  await pause(page, 700);
  await clickAt(page, input);
  for (const line of LIST_SAMPLE_PASTE.split('\n')) {
    const value = await page.inputValue(input);
    await page.fill(input, value ? `${value}\n${line}` : line);
    await pause(page, 420);
  }
  await page.waitForSelector('#panel-channel-whitelist .add-preview li');
  await pause(page, 400);
  await callout({ title: 'Check the preview, then add', text: 'See what is new before anything is saved', box: { x: 600, y: 474 }, target: '#panel-channel-whitelist .add-preview', arrow: false });
  await pause(page, 1900);
  await callout();
  await clickAt(page, '#panel-channel-whitelist [data-role="add-submit"]');
  await waitForLine(recorder, page, durations, started, 'manage', 0.8);
  await pause(page, 400);
  const result = await recorder.stop();
  await page.close();
  return result;
}

async function renderOutro(context) {
  const page = await context.newPage();
  await page.setContent(`<!DOCTYPE html><html><head><style>
@font-face{font-family:Display;src:url(${dataUrl(DISPLAY_FONT_PATH, 'font/woff2')}) format('woff2');font-weight:700}
@font-face{font-family:Body;src:url(${dataUrl(INTER_FONT_PATH, 'font/woff2')}) format('woff2');font-weight:100 900}
html,body{margin:0;height:100%;background:#0f0f10}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
img{width:152px;height:auto}
h1{margin:28px 0 0;font:700 46px/1.1 Display,sans-serif;color:#ebebeb;letter-spacing:-.02em}
h1 span{color:#8ab4f8}
p{margin:14px 0 0;font:500 22px/1.4 Body,sans-serif;color:#8ab4f8}
</style></head><body><img src="${dataUrl(LOGO_PATH, 'image/png')}" alt=""><h1>YouTube <span>Hider</span></h1><p>A free extension for your browser</p></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(WORK_DIR, 'outro.png');
  await page.screenshot({ path: file, clip: { x: 0, y: 0, ...VIEWPORT } });
  await page.close();
  return file;
}

function compose(segments, outroImage) {
  const recorded = segments.reduce((sum, segment) => sum + segment.duration, 0);
  const total = recorded + OUTRO_SECONDS;
  const cues = [];
  let offset = 0;
  for (const segment of segments) {
    segment.cues.forEach(cue => cues.push({ line: cue.line, at: offset + cue.at }));
    offset += segment.duration;
  }
  cues.push({ line: 'outro', at: recorded + 0.5 });
  const musicPath = path.join(WORK_DIR, 'music.wav');
  writeMusicWav(musicPath, total);

  const inputs = [];
  segments.forEach(segment => inputs.push('-f', 'concat', '-safe', '0', '-i', segment.listPath));
  inputs.push('-loop', '1', '-t', String(OUTRO_SECONDS), '-i', outroImage, '-i', musicPath);
  cues.forEach(cue => inputs.push('-i', path.join(WORK_DIR, `vo_${cue.line}.wav`)));
  const outroInput = segments.length;
  const musicInput = segments.length + 1;
  const firstVoiceInput = segments.length + 2;

  const filters = segments.map((segment, index) => {
    const length = segment.duration;
    const fadeIn = index === 0 ? 0.4 : 0.35;
    return `[${index}:v]fps=${FRAME_RATE},trim=0:${length.toFixed(3)},setpts=PTS-STARTPTS,scale=1280:720,setsar=1,format=yuv420p,fade=t=in:st=0:d=${fadeIn},fade=t=out:st=${(length - 0.35).toFixed(3)}:d=0.35[s${index}]`;
  });
  filters.push(
    `[${outroInput}:v]fps=${FRAME_RATE},scale=1280:720,setsar=1,format=yuv420p,fade=t=in:st=0:d=0.4,fade=t=out:st=${OUTRO_SECONDS - 0.6}:d=0.6[outro]`,
    `${segments.map((segment, index) => `[s${index}]`).join('')}[outro]concat=n=${segments.length + 1}:v=1:a=0[v]`
  );
  const voices = cues.map((cue, index) => {
    const delay = Math.round(cue.at * 1000);
    filters.push(`[${firstVoiceInput + index}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${delay}|${delay}[v${index}]`);
    return `[v${index}]`;
  });
  filters.push(
    `${voices.join('')}amix=inputs=${voices.length}:normalize=0,apad=whole_dur=${total.toFixed(3)},atrim=0:${total.toFixed(3)},highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=1.6[voice]`,
    '[voice]asplit=2[voiceOut][sidechain]',
    `[${musicInput}:a]aecho=0.8:0.5:70:0.12,lowpass=f=7000,volume=0.3[music]`,
    '[music][sidechain]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=500[ducked]',
    '[voiceOut][ducked]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[audio]'
  );

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-y',
    ...inputs,
    '-filter_complex', filters.join(';'),
    '-map', '[v]', '-map', '[audio]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
    '-movflags', '+faststart',
    OUTPUT_VIDEO,
  ], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', (segments[0].duration - 0.6).toFixed(2), '-i', OUTPUT_VIDEO, '-frames:v', '1', '-q:v', '3', OUTPUT_POSTER], { stdio: 'inherit' });
}

async function main() {
  const ffmpeg = spawnSync('ffmpeg', ['-version']);
  if (ffmpeg.error) throw new Error('ffmpeg was not found on PATH');
  fs.mkdirSync(WORK_DIR, { recursive: true });
  const durations = await generateNarration();

  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chromium' }),
    viewport: VIEWPORT,
    deviceScaleFactor: SCALE,
    locale: 'en-US',
    args: [
      `--disable-extensions-except=${EXTENSION_PATH}`,
      `--load-extension=${EXTENSION_PATH}`,
      '--no-first-run',
      '--lang=en-US',
    ],
  });
  try {
    const serviceWorker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    const extensionId = new URL(serviceWorker.url()).hostname;
    await serviceWorker.evaluate(data => chrome.storage.local.set(data), buildListsSample());
    await serviceWorker.evaluate(() =>
      chrome.storage.sync.set({
        tutorialCompleted: true,
        hideThreshold: 0,
        hideThresholdLast: 20,
        hideMixesEnabled: false,
        hideLivesEnabled: false,
      })
    );
    await new Promise(resolve => setTimeout(resolve, 600));
    console.log('Recording the before and after');
    const hook = await recordHook(context, durations);
    console.log('Recording the popup');
    const popup = await recordPopup(context, extensionId, durations);
    console.log('Recording the Manage page');
    const manager = await recordManager(context, extensionId, durations);
    const outro = await renderOutro(context);
    await context.close();
    console.log('Mixing the video');
    compose([hook, popup, manager], outro);
    console.log(`Demo video written to ${OUTPUT_VIDEO}`);
  } finally {
    await context.close().catch(() => {});
    fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
