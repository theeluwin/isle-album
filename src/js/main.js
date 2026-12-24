(() => {
  'use strict';
  const $ = (q) => document.querySelector(q),
    screen = $('#screen'),
    nav = $('#nav'),
    body = document.body,
    modal = $('#modal'),
    renderer = window.art;
  let scene = $('.scene'),
    ui = $('#ui'),
    art = $('#art');

  // The active route owns the current puzzle and its input lifetime.
  const { empty, linesFor: sceneLines, cleared, remember } = AlbumProgress;
  const { pace, quiet, dissolve, readText, revealChoices, turnLine, pointAtPhotos } = AlbumMotion;
  const { icon, btn, ico, shot, previous, flip, albumPhoto, menu, chapters } = AlbumViews;
  let state = empty(),
    current = 'loading',
    sequence = null,
    transitionId = 0,
    replaying = false;
  let disposePuzzle = null;
  let changing = false,
    filing = false,
    lingering = false;
  const blocked = () => changing || filing || lingering;
  function bindAlbum(page) {
    const mount = document.createElement('div');
    mount.className = 'bindingEdge';
    mount.setAttribute('aria-hidden', 'true');
    mount.innerHTML =
      '<div class="albumCover"><div class="endpaper"></div><div class="cloth"><span>' +
      title +
      '</span></div></div>';
    page.append(mount);
    return mount;
  }
  function lastMemory(line, ticket) {
    const [first, last] = line.split('\n');
    // Reserve both lines and the controls up front so the first never shifts.
    ui.innerHTML =
      '<article class="textBox farewell"><div class="textInner"><p aria-live="polite">' +
      first +
      '\n<span class="lastLine">' +
      last +
      '</span></p><div class="lineControls">' +
      previous() +
      btn('next', icon('album') + ' 사진첩 덮기', 'shutBook') +
      '</div></div></article>';
    const box = ui.querySelector('.farewell'),
      controls = box.querySelector('.lineControls');
    controls.inert = nav.inert = lingering = true;
    const later = (ms, show) =>
      setTimeout(() => {
        if (ticket === transitionId && box.isConnected) show();
      }, ms);
    later(quiet() ? 480 : 1680, () => box.classList.add('remembered'));
    later(quiet() ? 1120 : 3840, () => {
      box.classList.add('settled');
      const unlock = () => {
        if (ticket === transitionId) controls.inert = nav.inert = lingering = false;
      };
      const fades = controls.getAnimations?.() || [];
      if (fades.length) Promise.allSettled(fades.map((a) => a.finished)).then(unlock);
      else unlock();
    });
  }
  async function closeAlbum() {
    if (blocked()) return;
    if (quiet() || !ui.animate) {
      goto('credits', 0);
      return;
    }
    filing = nav.inert = ui.inert = true;
    const page = art.querySelector('.plate');
    const edge = bindAlbum(page);
    const cover = edge.querySelector('.albumCover');
    ui.querySelector('.farewell').classList.add('closing');
    // Let the spine and both boards appear before turning the front one.
    await Promise.allSettled(edge.getAnimations().map((a) => a.finished));
    if (!page.isConnected) return;
    page.classList.add('closing');
    // Hold the closed cover for the final part of its own animation.
    await Promise.allSettled(cover.getAnimations().map((a) => a.finished));
    if (page.isConnected) goto('credits', 0);
  }
  async function turnScene(paint, duration) {
    const before = scene;
    // Keep CSS animations and transform state on the original elements.
    art.removeAttribute('id');
    ui.removeAttribute('id');
    ui.querySelector('#puzzle')?.removeAttribute('id');
    scene = document.createElement('div');
    scene.className = 'scene';
    scene.innerHTML = '<div id="art" class="art"></div><section id="ui" class="ui"></section>';
    screen.append(scene);
    art = scene.querySelector('#art');
    ui = scene.querySelector('#ui');
    scene.inert = true;
    paint();
    const text = ui.querySelector('.passage p') || ui.querySelector('.query p');
    await dissolve(before, scene, duration, (ms) => text && readText(text, current === 'goodbye', ms));
    scene.inert = false;
  }
  function storePrint(i) {
    if (filing || current !== 'photo') return;
    const leave = () => {
      if (replaying) goto('title', 0, 0, { picker: true });
      else if (i === book.length - 1) goto('after', 0);
      else goto('explore', i + 1);
    };
    if (quiet() || !ui.animate) {
      leave();
      return;
    }
    filing = true;
    const scene = $('.develop'),
      print = $('.print'),
      card = $('.flipPhoto');
    const wait = card.classList.contains('flipped') ? 420 : 60;
    scene.inert = nav.inert = true;
    scene.classList.add('filing');
    card.classList.remove('flipped');
    const album = document.createElement('div');
    album.className = 'binding';
    album.setAttribute('aria-hidden', 'true');
    const left = i
      ? shot(i - 1) + '<span>' + book[i - 1].name + '</span>'
      : '<div class="keepsake">' + icon('album') + '<span>' + title + '</span></div>';
    album.innerHTML =
      '<div class="folio verso">' +
      left +
      '</div><div class="folio recto"><div class="socket"></div><span>' +
      book[i].name +
      '</span></div>';
    scene.append(album);

    const a = print.getBoundingClientRect(),
      b = album.querySelector('.socket').getBoundingClientRect();
    const x = b.left + b.width / 2 - a.left - a.width / 2,
      y = b.top + b.height / 2 - a.top - a.height / 2;
    const k = b.width / print.offsetWidth;
    const place = 'translate(' + x + 'px,' + y + 'px) rotate(1.2deg) scale(' + k + ')';
    const opts = { duration: 1150, delay: wait, fill: 'both', easing: 'cubic-bezier(.26,.02,.2,1)' };
    album.animate(
      [
        { opacity: 0, transform: 'translateY(20%) scale(.88)' },
        { opacity: 1, transform: 'none' },
      ],
      { ...opts, duration: 700 }
    );
    $('.under').animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(14px)' }], {
      duration: 290,
      fill: 'forwards',
    });
    print.animate(
      [
        { transform: 'rotate(-1.4deg)', offset: 0 },
        { transform: 'translateY(-3%) rotate(-5deg) scale(.96)', offset: 0.13 },
        {
          transform:
            'translate(' + x + 'px,' + (y - b.height * 0.09) + 'px) rotate(3deg) scale(' + k * 1.03 + ')',
          offset: 0.69,
        },
        { transform: place, offset: 1 },
      ],
      opts
    );
    // Let the viewer see the print settle, without tipping the whole scene.
    print.animate([{ boxShadow: '0 12px 24px #5d331339' }, { boxShadow: '0 2px 6px #5d331322' }], {
      duration: 560,
      delay: wait + 600,
      fill: 'forwards',
    });
    print.style.setProperty('--tuck', wait + 790 + 'ms');
    setTimeout(leave, wait + 1660);
  }

  function startPuzzle(i) {
    AlbumViews.showCard(ui, '<h2>' + book[i].name + '</h2><div id="puzzle"></div>', 'puzzle');
    const pane = ui.querySelector('#puzzle');
    function finish() {
      if (pane.isConnected && current === 'puzzle' && !changing) goto('ending');
    }
    disposePuzzle = window.playPuzzle(pane, i, () => {
      if (modal.open) modal.addEventListener('close', finish, { once: true });
      else finish();
    });
  }

  function renderLine({ s, i, b, isFinal, ticket }) {
    const [speaker, line, , cues = {}] = sequence[b];
    if (speaker === '신문') return AlbumViews.newspaper(ui);
    if (isFinal) return lastMemory(line, ticket);
    const { stress, pause, keywords } = cues;
    const last = b === sequence.length - 1;
    const prompt = last
      ? {
          talk: book[i].prompt,
          intro: '편지 읽기',
          ending: icon('camera') + ' 사진 찍기',
          doll: replaying ? '챕터 선택으로' : '빵집으로',
          after: '첫 사진 보기',
        }[s]
      : '';
    let text = storyText(line, keywords);
    if (stress) text = text.replace(stress, '<strong>' + stress + '</strong>');
    if (pause)
      text = text
        .split('\n')
        .map((t) => '<span class="phrase">' + t + '</span>')
        .join('\n');
    AlbumViews.dialogue(ui, speaker, text, prompt, b, advance);
  }
  function display(route) {
    const { s, i, b, samePage, picker } = route;
    switch (s) {
      case 'title':
        return AlbumViews.home(ui, picker);
      case 'letter':
        return AlbumViews.letterCard(ui);
      case 'explore':
        ui.innerHTML = renderer.chapter(i);
        return;
      case 'puzzle':
        return startPuzzle(i);
      case 'photo':
        return AlbumViews.photo(ui, i);
      case 'interview':
      case 'recall':
        return AlbumViews.questions(ui, s, i, b, samePage);
      case 'credits':
        AlbumProgress.unlock();
        return AlbumViews.credits(ui);
      default:
        return renderLine(route);
    }
  }

  function planRoute(s, i, b, replay, picker) {
    const lines = sceneLines(s, i);
    const [speaker, , illustration] = lines?.[b] || [];
    const artId = speaker === '신문' ? 'news' : illustration;
    const qa = s === 'interview' || s === 'recall';
    const samePage = qa && (current === 'interview' || current === 'recall') && state.i === i && !modal.open;
    const isFinal = s === 'goodbye' && b === lines.length - 1;
    // The cut to black belongs to a boundary. Resume does not cross it.
    const chapterBreak =
      current === s &&
      i === state.i &&
      Math.abs(b - state.b) === 1 &&
      lines?.[Math.max(b, state.b)]?.[3]?.chapterBreak;
    return {
      s,
      i,
      b,
      lines,
      artId,
      speaker,
      samePage,
      isFinal,
      chapterBreak,
      replay,
      picker,
      ticket: ++transitionId,
      reflect: s === 'goodbye',
      animate: !!ui.animate && !quiet(),
    };
  }

  function commit(route) {
    const { s, i, b, artId, lines, replay, samePage } = route;
    disposePuzzle?.();
    disposePuzzle = null;
    if (filing || lingering) {
      filing = lingering = false;
      nav.inert = ui.inert = false;
    }
    body.removeAttribute('aria-busy');
    if (modal.open) modal.close();
    current = s;
    sequence = lines;
    body.dataset.stage = s;
    body.dataset.ch = i;
    // Replays borrow the same scenes but never advance the main bookmark.
    replaying = s !== 'title' && replay;
    if (s === 'title') state = { ...empty(), album: [...cleared()] };
    else {
      Object.assign(state, { s, i, b });
      if (s === 'photo' && !state.album.includes(i)) state.album.push(i);
      if (!replaying) remember(state);
    }
    if (!samePage && !ui.querySelector('.reading')) {
      ui.replaceChildren();
      ui.scrollTop = 0;
    }
    if (s === 'title' || s === 'credits') nav.innerHTML = '';
    else if (!nav.querySelector('[data-go=menu]')) nav.innerHTML = ico('menu', 'menu', '메뉴');
    renderer.show(art, s, i, artId);

    display(route);
    renderer.anticipate(s, i, b, lines, artId);
  }

  // A single navigation lock covers loading, animation and the choices.
  async function goto(s, i = state.i, b = 0, { replay = replaying, picker = false } = {}) {
    if (changing) return;
    changing = true;
    body.classList.add('turning');
    try {
      const route = planRoute(s, i, b, replay, picker);
      const { artId, animate, samePage, lines } = route;
      const waiting = renderer.pending(s, i, artId);
      if (waiting) {
        body.setAttribute('aria-busy', 'true');
        await waiting;
      }
      const paint = () => commit(route);
      const dialogue = lines && artId !== 'news' && !modal.open && ui.querySelector('.textBox');
      if (current === 'loading') paint();
      else if (samePage || dialogue) await turnLine(ui, art, paint, route);
      else await turnScene(paint, animate ? (s === 'credits' ? pace.credits : pace.scene) : 0);
      if (s === 'interview') await revealChoices(ui, animate);
      if (animate && artId === 'sixPrints') await pointAtPhotos(art);
    } finally {
      changing = false;
      body.removeAttribute('aria-busy');
      body.classList.remove('turning');
    }
  }
  function advance() {
    if (!sequence || blocked()) return;
    const { i, b } = state;
    if (b < sequence.length - 1) {
      goto(current, i, b + 1);
      return;
    }
    if (current === 'goodbye') {
      closeAlbum();
      return;
    }
    if (current === 'doll' && replaying) {
      goto('title', 0, 0, { picker: true });
      return;
    }
    const next = { intro: 'letter', doll: 'explore', talk: 'puzzle', ending: 'photo', after: 'interview' }[
      current
    ];
    goto(next, current === 'after' ? 0 : i);
  }

  function restart() {
    state = { ...empty(), album: [...cleared()] };
    goto('intro', 0, 0, { replay: false });
  }
  function answer(index, button) {
    const { i, b } = state;
    if (!button || button.disabled || !ui.contains(button)) return;
    const item = book[i].asks[b];
    // Only the two memories have keys. Leave the third question ungraded.
    if (!item) {
      if (i + 1 < book.length) goto('interview', i + 1);
      else goto('goodbye', 0);
      return;
    }
    if (item.choices[index] === item.answer) {
      goto('recall', i, b);
      return;
    }
    const keyboard = document.activeElement === button && button.matches(':focus-visible');
    button.disabled = true;
    if (keyboard) ui.querySelector('.choice:enabled')?.focus({ preventScroll: true });
  }
  function handle(a, button) {
    if (blocked() || button?.disabled) return;
    const { i, b } = state;
    if (a.startsWith('chapter-')) {
      const k = Number(a.slice(8));
      if (cleared().includes(k)) goto('explore', k, 0, { replay: true });
      return;
    }
    if (a.startsWith('zoom')) {
      albumPhoto(+a.slice(4));
      return;
    }

    if (a.startsWith('answer') && current === 'interview') return answer(Number(a.slice(6)), button);
    switch (a) {
      case 'title':
        goto('title', 0);
        break;

      case 'start':
        if (AlbumProgress.canResume) AlbumViews.confirmRestart();
        else restart();
        break;
      case 'reset':
        restart();
        break;
      case 'resume':
        state = AlbumProgress.resume();
        goto(state.s, state.i, state.b, { replay: false });
        break;
      case 'menu':
        menu();
        break;
      case 'chapters':
        chapters();
        break;
      case 'prologue':
        if (cleared().length) goto('intro', 0, 0, { replay: true });
        break;
      case 'questions':
        if (AlbumProgress.hasReply) goto('after', 0, 0, { replay: true });
        break;
      case 'epilogue':
        if (AlbumProgress.hasReply) goto('goodbye', 0, 0, { replay: true });
        break;
      case 'album':
        AlbumViews.album(current);
        break;

      case 'reply':
        if (AlbumProgress.hasReply) AlbumViews.reply();
        break;
      case 'flip':
        flip(modal.open ? modal : ui);
        break;
      case 'read':
        goto('doll');
        break;
      case 'enter':
        goto('talk');
        break;
      case 'next':
        advance();
        break;
      case 'prev':
        if (b > 0) goto(current, i, b - 1);
        break;
      case 'file':
        storePrint(i);
        break;
      case 'returnQ':
        goto('interview', i, b + 1);
        break;
      case 'close':
        modal.close();
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go]');
    if (t?.isConnected) handle(t.dataset.go, t);
  });
  document.addEventListener('keydown', (e) => {
    if (blocked() || modal.open || e.defaultPrevented || current === 'loading') return;
    if (current === 'recall' && e.key === 'ArrowRight' && !e.repeat) {
      handle('returnQ');
      return;
    }
    if (e.key === 'Escape' && current !== 'title' && current !== 'credits') {
      handle('menu');
      return;
    }
    if (e.key === 'ArrowLeft' && sequence && state.b > 0) {
      handle('prev');
      return;
    }
    if (
      (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') &&
      !e.repeat &&
      !e.target.closest('button') &&
      sequence
    ) {
      e.preventDefault();
      advance();
    }
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal.close();
    }
  });
  renderer.init().then(() => {
    goto('title', 0);
    const launch = $('#launch');
    launch.classList.add('ready');
    setTimeout(() => launch.remove(), 600);
  });
})();
