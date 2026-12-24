const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const siteRoot = path.join(__dirname, '..', process.env.TEST_DIST === '1' ? 'dist' : 'src');
const appUrl = new URL('https://example.test/isle-album/');
const saveKey = 'summer-island-v2-A';
const replyKey = 'summer-island-reply-v3';

function resource(src, site = appUrl) {
  const url = new URL(src, site);
  assert.ok(url.href.startsWith(site.href), 'Path escapes project: ' + src);
  const file = path.join(siteRoot, decodeURIComponent(url.pathname.slice(site.pathname.length)));
  assert.ok(fs.statSync(file).isFile(), 'Missing file: ' + src);
  return file;
}

// jsdom provides the DOM and event system, but no image decoding, fonts,
// dialog commands or animation timelines. Keep the tests offline.
function browserAPIs(w, site, reduced, offline) {
  w.matchMedia = (query) => ({ matches: reduced && query.includes('prefers-reduced-motion') });
  w.FontFace = class {
    async load() {
      if (offline) throw new Error('Font CDN unavailable');
      return this;
    }
  };
  w.document.fonts = { add() {}, ready: Promise.resolve() };
  w.HTMLImageElement.prototype.decode = async () => {};
  w.Image = function Image() {
    // Construct a real DOM image while skipping network requests.
    const img = w.document.createElement('img');
    Object.defineProperty(img, 'src', {
      get: () => img.getAttribute('src'),
      set(value) {
        if (!value.startsWith('data:')) resource(value, site);
        img.setAttribute('src', value);
        queueMicrotask(() => img.dispatchEvent(new w.Event('load')));
      },
    });
    return img;
  };
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new w.Event('close'));
  };
  w.Element.prototype.getAnimations = () => [];
}

// Run browser timers in deadline order and drain promises between callbacks.
function clock(w, onMotion) {
  let time = 0,
    id = 0;
  const jobs = new Map();
  const drain = () => new Promise((resolve) => setImmediate(resolve));
  w.setTimeout = (fn, delay = 0, ...args) => {
    jobs.set(++id, { at: time + delay, fn: () => fn(...args) });
    return id;
  };
  w.clearTimeout = (key) => jobs.delete(key);
  w.requestAnimationFrame = (fn) => w.setTimeout(() => fn(time), 16);
  w.cancelAnimationFrame = w.clearTimeout;
  w.Element.prototype.animate = function (frames, { delay = 0, duration }) {
    const start = time + delay;
    const end = start + duration;
    assert.ok(Number.isFinite(end), 'Invalid animation duration');
    onMotion?.(this, { start, end });
    return { finished: new Promise((resolve) => w.setTimeout(resolve, end - time)) };
  };
  return async () => {
    await drain();
    for (let i = 0; jobs.size; i++) {
      assert.ok(i < 500, 'Timers did not settle');
      const [key, job] = [...jobs].sort((a, b) => a[1].at - b[1].at)[0];
      time = job.at;
      jobs.delete(key);
      job.fn();
      await drain();
    }
  };
}

async function session(
  t,
  { save, reduced = false, offline = false, noStorage = false, onMotion, site = appUrl } = {}
) {
  const html = fs.readFileSync(path.join(siteRoot, 'index.html'), 'utf8');
  const dom = new JSDOM(html, { url: site.href, runScripts: 'outside-only' });
  const w = dom.window;
  const d = w.document;
  t.after(() => w.close());
  browserAPIs(w, site, reduced, offline);
  const settle = clock(w, onMotion);
  const errors = [];
  w.addEventListener('error', (e) => errors.push(e.error || e.message));
  if (noStorage)
    Object.defineProperty(w, 'localStorage', {
      get() {
        throw new w.DOMException('Storage denied', 'SecurityError');
      },
    });
  if (save !== undefined)
    w.localStorage.setItem(saveKey, typeof save === 'string' ? save : JSON.stringify(save));

  // Execute the same ordered scripts as GitHub Pages, from a project subpath.
  const font = d.querySelector('link[rel=preload][as=font][crossorigin]');
  assert.ok(font, 'Missing font preload');
  const fontUrl = new URL(font.href);
  if (fontUrl.origin === site.origin) resource(font.href, site);
  else assert.equal(fontUrl.protocol, 'https:');
  for (const link of d.querySelectorAll('link[as=image],link[rel=stylesheet]')) {
    const filename = resource(link.href, site);
    if (link.rel !== 'stylesheet') continue;
    const css = fs.readFileSync(filename, 'utf8');
    for (const [, src] of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      if (!src.startsWith('data:') && !src.startsWith('#')) resource(new URL(src, link.href), site);
    }
  }
  for (const script of d.scripts) {
    const filename = resource(script.src, site);
    const code = fs.readFileSync(filename, 'utf8');
    vm.runInContext(code, dom.getInternalVMContext(), { filename });
  }
  const stage = () => d.body.dataset.stage;
  const find = (selector) => d.querySelector(selector);
  const all = (selector) => [...d.querySelectorAll(selector)];
  const at = (expected, chapter) => {
    assert.equal(stage(), expected);
    if (chapter !== undefined) assert.equal(Number(d.body.dataset.ch), chapter);
  };
  // Count images actually drawn, not URLs that were merely prefetched.
  const pictures = new Set();
  function checkImage(src) {
    assert.ok(src, 'Missing image URL');
    if (!src.startsWith('data:')) pictures.add(path.basename(resource(src, site)));
  }
  function checkGallery() {
    const catalog = fs.readdirSync(path.join(siteRoot, 'ill')).sort();
    assert.deepEqual([...pictures].sort(), catalog, 'Only in-game artwork belongs in ill/');
  }
  async function ready() {
    await settle();
    if (errors.length) throw errors[0];
    assert.ok(!d.body.classList.contains('turning'), 'Transition stuck: ' + stage());
    for (const img of all('img,svg image')) {
      const src = img.getAttribute('src') ?? img.getAttribute('href');
      checkImage(src);
    }
    for (const source of all('source[srcset]')) checkImage(source.getAttribute('srcset'));
    assert.equal(w.location.href, site.href);
  }
  async function click(selector) {
    const target = (find('dialog[open]') || d).querySelector(selector);
    assert.ok(target, 'Missing ' + selector + ' at ' + stage());
    assert.ok(!target.disabled, 'Disabled ' + selector);
    for (let node = target; node; node = node.parentElement) assert.ok(!node.inert, 'Inert ' + selector);
    target.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    await ready();
  }
  const go = (id) => click('[data-go="' + id + '"]');
  const act = (id) => click('[data-act="' + id + '"]');
  async function advance(from, to) {
    at(from);
    for (let i = 0; stage() === from; i++) {
      assert.ok(i < 100, 'Dialogue stalled at ' + from);
      await go('next');
    }
    at(to);
  }
  await ready();
  at('title');
  return {
    find,
    all,
    go,
    act,
    click,
    checkGallery,
    advance,
    at,
    saved: () => JSON.parse(w.localStorage.getItem(saveKey)),
    unlocked: () => w.localStorage.getItem(replyKey) === '1',
  };
}
module.exports = { session };
