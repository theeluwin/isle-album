const AlbumMotion = (() => {
  'use strict';
  // One pace per kind of change. A fade is complete when its layers have
  // actually finished, including the first rendered frame of a new image.
  const pace = {
    out: 72,
    line: 341,
    perLine: 95,
    reflection: 462,
    thought: 460,
    answerWait: 180,
    choices: 210,
    painting: 509,
    scene: 558,
    goodbye: 716,
    credits: 1323,
    dim: 509,
    still: 180,
    open: 560,
  };
  const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  function fade(el, from, to, duration, delay = 0, easing = 'cubic-bezier(.4,0,.25,1)') {
    return el
      .animate([{ opacity: from }, { opacity: to }], {
        duration,
        delay,
        fill: to ? 'backwards' : 'both',
        easing,
      })
      .finished.catch(() => {});
  }
  // Use the first composited frame as the clock for both the print and its
  // text. Keep the previous sheet intact while the next one is decoding.
  async function readyForPaint(layer) {
    await Promise.allSettled(Array.from(layer.querySelectorAll('img'), (img) => img.decode?.()));
    await frame();
    if (layer.querySelector('svg.draw')) await frame();
  }
  async function dissolve(before, after, duration, enter, chapterBreak = false) {
    if (!duration) {
      before.remove();
      return;
    }
    before.inert = true;
    after.style.opacity = '0';
    const ready = readyForPaint(after);
    if (chapterBreak) {
      // The mat, tape and controls stay in place. Move one opaque mask
      // between the two prints, changing the picture only at full black.
      const veil = document.createElement('div');
      veil.className = 'darkroom';
      veil.setAttribute('aria-hidden', 'true');
      before.querySelector('.plate').append(veil);
      await Promise.all([ready, fade(veil, 0, 1, pace.dim, 0, 'ease-in-out')]);
      after.querySelector('.plate').append(veil);
      after.style.opacity = '';
      before.remove();
      await Promise.all([
        fade(veil, 1, 0, pace.open, pace.still, 'ease-in-out'),
        enter(pace.open, pace.still),
      ]);
      veil.remove();
      return;
    }
    await ready;
    after.style.opacity = '';
    await Promise.all([fade(after, 0, 1, duration, 0, 'cubic-bezier(.53,.035,.35,.99)'), enter(duration, 0)]);
    before.remove();
  }
  // One soft moving edge for each laid-out line, with a small stagger.
  // The original paragraph, Korean line breaks and inline colors stay intact.
  function readText(el, reflect, picture = 0, wait = 0) {
    const sweep = reflect ? pace.reflection : pace.line;
    const phrases = el.querySelectorAll('.phrase');
    const parts = phrases.length ? [...phrases] : [el];
    // Finish all layout reads before writing any masks.
    const lineCounts = parts.map((part) => {
      const height = parseFloat(getComputedStyle(part).lineHeight);
      return Math.max(1, Math.round(part.offsetHeight / height) || 1);
    });
    // Reserve both thoughts now. Measure the pause from the last visible
    // line of the first thought, including any wrapping on a narrow screen.
    let next = wait;
    return Promise.all(
      parts.map((part, i) => {
        const rows = lineCounts[i];
        const duration = sweep + (rows - 1) * pace.perLine;
        const delay = next + (i ? pace.thought : Math.max(picture ? pace.out : 0, picture - duration));
        next = delay + duration;
        return sweepLines(part, rows, sweep, duration, delay);
      })
    );
  }
  // Masks depend only on line count and reading speed, never the words themselves.
  const patterns = new Map();
  function linePattern(rows, sweep, duration) {
    const key = rows + ':' + sweep;
    if (patterns.has(key)) return patterns.get(key);
    const starts = Array.from({ length: rows }, (_, i) => i * pace.perLine);
    const times = [...new Set([...starts, ...starts.map((t) => t + sweep)])].sort((a, b) => a - b);
    const frames = times.map((t) => ({
      offset: t / duration,
      maskPosition: starts
        .map((s, i) => {
          const progress = Math.min(1, Math.max(0, (t - s) / sweep));
          return 100 * (1 - progress) + '% ' + (i * 100) / Math.max(1, rows - 1) + '%';
        })
        .join(','),
    }));
    const mask = starts.map(() => 'linear-gradient(90deg,#000 34%,transparent 66%)').join(',');
    const pattern = { frames, mask };
    patterns.set(key, pattern);
    return pattern;
  }
  function sweepLines(el, rows, sweep, duration, delay) {
    const { frames, mask } = linePattern(rows, sweep, duration);
    el.style.maskImage = mask;
    el.style.maskSize = '300% ' + 100 / rows + '%';
    el.style.maskRepeat = 'no-repeat';
    return el
      .animate(frames, { duration, delay, fill: 'backwards', easing: 'linear' })
      .finished.catch(() => {})
      .finally(() => {
        el.style.mask = '';
      });
  }
  async function revealChoices(ui, animate) {
    const options = ui.querySelector('.options');
    // Space for all answers was reserved when the question was painted.
    options.style.visibility = '';
    if (animate)
      await options
        .animate(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: pace.choices, delay: pace.answerWait, fill: 'backwards', easing: 'ease-out' }
        )
        .finished.catch(() => {});
    options.inert = false;
  }
  // Schedule both halves on the same timeline. The departing words keep
  // their old coordinates, without moving either of the live controls.
  function retireText(inner, el) {
    if (!el) return;
    const a = el.getBoundingClientRect(),
      b = inner.getBoundingClientRect();
    Object.assign(el.style, {
      position: 'absolute',
      left: a.left - b.left + 'px',
      top: a.top - b.top + 'px',
      width: a.width + 'px',
    });
    el.inert = true;
    el.setAttribute('aria-hidden', 'true');
    inner.append(el);
    return fade(el, 1, 0, pace.out).then(() => el.remove());
  }
  async function turnLine(ui, art, paint, { samePage, animate, reflect, speaker, isFinal, chapterBreak }) {
    const before = art.lastElementChild;
    const box = ui.querySelector('.reading');
    const keep = box && !samePage && !isFinal;
    const changeActor = keep && box.dataset.actor !== speaker;
    const retiring = [];
    if (animate && keep) {
      const inner = box.querySelector('.textInner');
      retiring.push(retireText(inner, box.querySelector('p')));
      if (changeActor) retiring.push(retireText(inner, box.querySelector('.who')));
    } else if (animate) {
      await fade(ui.querySelector(samePage ? '.query .spoken' : '.textBox'), 1, 0, pace.out);
    }
    paint();
    const after = art.lastElementChild;
    if (!animate) {
      if (before !== after) before.remove();
      return;
    }
    const incoming = ui.querySelector(samePage ? '.query .spoken' : '.textBox');
    const who = changeActor && incoming.querySelector('.voice .who');
    const text = keep && incoming.querySelector('.passage p');
    // Keep fresh lettering out of view during decode and the dip to black.
    const incomingParts = keep ? [text, who].filter(Boolean) : [incoming];
    for (const node of incomingParts) node.style.visibility = 'hidden';
    const enter = (picture = 0, wait = 0) => {
      for (const node of incomingParts) node.style.visibility = '';
      const delay = wait + (keep && !picture ? pace.out : 0);
      return Promise.all([
        keep
          ? readText(text, reflect, picture, delay)
          : fade(incoming, 0, 1, reflect ? pace.reflection : pace.line, delay),
        samePage && readText(incoming.querySelector('p'), false, picture, delay),
        who && fade(who, 0, 1, pace.line, delay),
      ]);
    };
    const reveal =
      before === after
        ? enter()
        : dissolve(before, after, reflect ? pace.goodbye : pace.painting, enter, chapterBreak);
    await Promise.all([...retiring, reveal]);
  }
  async function pointAtPhotos(art) {
    const prints = art.lastElementChild.querySelector('.sixPrints');
    if (!prints || prints.classList.contains('pointing')) return;
    // Don't begin the gesture until the crossfade is fully composited.
    await frame();
    prints.classList.add('pointing');
    const lifts = prints.getAnimations({ subtree: true }).filter((a) => a.animationName === 'pointPrint');
    await Promise.allSettled(lifts.map((a) => a.finished));
  }

  return { pace, quiet, dissolve, readText, revealChoices, turnLine, pointAtPhotos };
})();
