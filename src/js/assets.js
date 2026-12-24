// Use relative paths so a repository can live below /owner/project/.
// Keep a small working set of decoded illustrations; old files can still
// be reused through the browser's HTTP cache.
const AlbumAssets = (() => {
  'use strict';
  const url = (id) => 'ill/' + id + '.webp';
  const retained = new Map();
  const inFlight = new Map();
  const limit = 12;
  const queue = new Set();
  const concurrency = 2;
  let loading = 0;
  function retain(id, img) {
    retained.delete(id);
    retained.set(id, img);
    if (retained.size > limit) retained.delete(retained.keys().next().value);
  }
  function load(id, priority = 'high') {
    queue.delete(id);
    const hit = retained.get(id);
    if (hit) {
      retain(id, hit);
      return Promise.resolve(true);
    }
    const request = inFlight.get(id);
    if (request) {
      if (priority === 'high') request.img.fetchPriority = 'high';
      return request.task;
    }
    const img = new Image();
    img.fetchPriority = priority;
    const task = new Promise((resolve) => {
      img.onerror = () => resolve(false);
      img.onload = async () => {
        try {
          await img.decode?.();
        } catch {
          /* A loaded image can still be painted. */
        }
        retain(id, img);
        resolve(true);
      };
      img.src = url(id);
    }).finally(() => {
      img.onload = img.onerror = null;
      inFlight.delete(id);
    });
    inFlight.set(id, { img, task });
    return task;
  }
  // No promise is needed when all art is ready. Navigation stays synchronous
  // until the first real load, so rapid clicks cannot overtake the transition.
  function pending(ids) {
    const jobs = [];
    for (const id of new Set(ids)) {
      if (retained.has(id)) retain(id, retained.get(id));
      else jobs.push(load(id));
    }
    return jobs.length ? Promise.all(jobs) : null;
  }
  function pump() {
    while (queue.size && loading < concurrency) {
      const id = queue.values().next().value;
      loading++;
      load(id, 'low').finally(() => {
        loading--;
        pump();
      });
    }
  }
  function anticipate(ids) {
    // Replace stale lookahead when jumping chapters. Keep requests already
    // in flight so that a fast back/forward pair shares their decodes.
    queue.clear();
    for (const id of ids) {
      if (!retained.has(id) && !inFlight.has(id)) queue.add(id);
    }
    pump();
  }
  async function fontReady() {
    if (!window.FontFace || !document.fonts) return;
    const source = document.querySelector('link[as="font"]').href;
    const face = new FontFace('Hyanggi', 'url("' + source + '") format("woff2")');
    let timeout;
    try {
      const font = await Promise.race([
        face.load(),
        new Promise((resolve) => {
          timeout = setTimeout(resolve, 5000);
        }),
      ]);
      // Do not install a late face over a game already using its fallback.
      if (font) {
        document.fonts.add(font);
        await document.fonts.ready;
      }
    } catch {
      /* Offline or CDN unavailable: use the system font for this session. */
    } finally {
      clearTimeout(timeout);
    }
  }
  return { url, pending, anticipate, fontReady };
})();
