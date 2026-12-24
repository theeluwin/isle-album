(() => {
  'use strict';
  const control = (act, name, shape) =>
    '<button type="button" class="pTool" data-act="' +
    act +
    '" aria-label="' +
    name +
    '" title="' +
    name +
    '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    shape +
    '"/></svg></button>';
  const undo = control('undo', '한 수 뒤로', 'M9 5 3 10l6 5M3 10h11c4 0 6 3 6 6v3');
  const reset = control('reset', '퍼즐 처음부터', 'M3 5v5h5M3.6 9a8.5 8.5 0 1 1 .6 7');

  // A factory owns just one puzzle's rules. It returns act(action), draw()
  // and an optional bind(section, play) for gestures on the current picture.
  // A new frame replaces only that picture, keeping the toolbar in place.
  window.playPuzzle = (el, i, win) => {
    const create = window.isleGames[i];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const lifetime = new AbortController();
    const { signal } = lifetime;
    let game = create(),
      locked = false,
      timer,
      unbind;
    const section = document.createElement('div');
    section.className = 'pz';
    section.innerHTML = '<div class="pz-game"></div><div class="pz-controls">' + undo + reset + '</div>';
    el.replaceChildren(section);
    const board = section.querySelector('.pz-game');
    const active = () => !signal.aborted && section.isConnected && el.contains(section);

    // Keep the outgoing artwork intact for the scene fade, but stop accepting
    // gestures and never advance a chapter if this puzzle has been replaced.
    function dispose() {
      lifetime.abort();
      clearTimeout(timer);
      unbind?.();
      unbind = undefined;
    }

    function draw(focus) {
      unbind?.();
      unbind = undefined;
      const quiet = reduce.matches;
      const { picture, done, hold = 0, awaitMotion, linger = 0 } = game.draw(quiet);
      board.innerHTML = picture;
      section.classList.toggle('won', done);
      if (done) section.inert = true;
      else {
        unbind = game.bind?.(section, play);
        if (focus) section.querySelector('[data-act="' + focus + '"]')?.focus({ preventScroll: true });
      }

      // hold only covers an ordinary move. linger is measured after the
      // winning motion (if any), to keep the completed picture on screen.
      const wait = done ? (quiet ? 900 : linger) : quiet ? 0 : hold;
      const motion = !quiet && awaitMotion;
      locked = Boolean(done || motion || wait);
      if (!locked) return;
      const settle = () => {
        if (!active()) return;
        if (done) win();
        else locked = false;
      };
      const afterMotion = () => {
        if (!active()) return;
        if (wait) timer = setTimeout(settle, wait);
        else settle();
      };
      if (motion) motion(section).then(afterMotion);
      else afterMotion();
    }
    function play(action, key = false) {
      if (locked || !active()) return;
      if (action === 'reset') game = create();
      else game.act(action);
      draw(key ? action : null);
    }
    section.addEventListener(
      'click',
      (e) => {
        const target = e.target.closest('[data-act]');
        if (!target || !section.contains(target) || e.defaultPrevented) return;
        e.stopPropagation();
        play(target.dataset.act, e.detail === 0);
      },
      { signal }
    );
    section.addEventListener(
      'keydown',
      (e) => {
        const target = e.target.closest('g[data-act]');
        if (!target || ![' ', 'Enter'].includes(e.key) || e.repeat) return;
        e.preventDefault();
        e.stopPropagation();
        play(target.dataset.act, true);
      },
      { signal }
    );
    draw();
    return dispose;
  };
})();
