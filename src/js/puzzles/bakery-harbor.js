// Interactive layers of the bakery and harbour illustrations.
(() => {
  'use strict';
  const games = (window.isleGames ||= []);
  const cuts = [
    [95, 79, 462, 452],
    [695, 79, 462, 452],
    [97, 713, 462, 452],
    [639, 649, 570, 542],
  ];
  const imageUrl = (id) => window.art.url('p12-' + id);
  const pic = (id, label) =>
    '<img class="p12-scene" draggable="false" src="' + imageUrl(id) + '" alt="' + label + '">';
  const crop = (rect, cls) =>
    '<svg class="' +
    cls +
    '" viewBox="' +
    rect.join(' ') +
    '" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
    '<image href="' +
    imageUrl('pieces') +
    '" x="0" y="0" width="1254" height="1254"/></svg>';
  const sprite = (i, cls = 'p12-item') => crop(cuts[i], cls);
  const action = (key, cls, label, inside, extra = '') =>
    '<button type="button" data-act="' +
    key +
    '" class="' +
    cls +
    '" aria-label="' +
    label +
    '" ' +
    extra +
    '>' +
    inside +
    '</button>';
  const shine =
    '<svg viewBox="0 0 70 56" aria-hidden="true" class="p12-shine"><path d="M43 3Q43 21 60 21Q43 21 43 40Q43 21 27 21Q43 21 43 3M17 29Q17 40 27 40Q17 40 17 51Q17 40 7 40Q17 40 17 29" fill="#ffe194" stroke="#935a2d" stroke-width="1.7" stroke-linejoin="round"/></svg>';

  // Paint just the topping onto each empty plate. All three motifs come from the pie art.
  const motifs = [
    [[157, 85, 330, 306], 'M157 85H487V231H462C475 310 413 382 334 382C249 382 192 314 213 234H157Z'],
    [
      [761, 123, 331, 296],
      'M766 120H1091L1090 277C1088 310 1064 321 1031 315C1079 367 1011 421 968 367C962 421 891 426 884 360C830 413 777 366 816 313C790 318 768 299 767 277Z',
    ],
    [
      [194, 730, 278, 284],
      'M194 730H470L465 843L453 871C480 946 433 1007 335 1007C240 1007 185 950 212 873L195 839Z',
    ],
  ];
  const motif = (i) => {
    const [view, path] = motifs[i];
    const id = 'p12-order-' + i;
    return (
      '<svg class="p12-symbol" viewBox="' +
      view.join(' ') +
      '" aria-hidden="true" focusable="false"><defs><clipPath id="' +
      id +
      '"><path d="' +
      path +
      '"/></clipPath></defs><image width="1254" height="1254" href="' +
      imageUrl('pieces') +
      '" clip-path="url(#' +
      id +
      ')"/></svg>'
    );
  };

  games[0] = function pie() {
    const names = ['마리', '제이미', '요한'];
    const flavours = ['복숭아', '설탕꽃', '밤'];
    const tray = [2, 0, 1];
    const served = [];
    let chosen = '',
      fresh = -1,
      miss = -1,
      tossed = false;
    const free = (i) => i >= 0 && i < 3 && !served.includes(i);

    function pair(pie, plate) {
      if (!free(pie) || !free(plate)) return;
      if (pie === plate) {
        served.push(pie);
        fresh = pie;
        chosen = '';
      } else {
        miss = plate;
        chosen = 'pie' + pie;
      }
    }
    function act(id) {
      fresh = miss = -1;
      tossed = false;
      if (id === 'undo') {
        if (chosen) chosen = '';
        else served.pop();
        return;
      }
      const dropped = /^serve([012])([012])$/.exec(id);
      if (dropped) {
        pair(+dropped[1], +dropped[2]);
        return;
      }
      if (!/^(pie|dish)[012]$/.test(id) || !free(+id.slice(-1))) return;
      if (chosen && chosen[0] !== id[0]) {
        const [p, d] = id[0] === 'p' ? [id, chosen] : [chosen, id];
        tossed = true;
        pair(+p.slice(-1), +d.slice(-1));
      } else chosen = chosen === id ? '' : id;
    }

    const pressed = (id) => 'aria-pressed="' + (chosen === id) + '"';
    function plate(name, i) {
      const id = 'dish' + i;
      if (!free(i))
        return (
          '<div class="p12-plated p12-d' +
          i +
          (fresh === i ? ' p12-fresh' + (tossed ? ' p12-from-tray' : '') : '') +
          '" role="img" aria-label="' +
          name +
          '의 ' +
          flavours[i] +
          ' 파이">' +
          sprite(i) +
          (fresh === i ? shine : '') +
          '</div>'
        );
      const state = chosen === id ? ' p12-chosen' : miss === i ? ' p12-miss' : '';
      return action(
        id,
        'p12-dish p12-d' + i + state,
        name + '의 접시, ' + flavours[i],
        '<span class="p12-mark">' + motif(i) + '</span>',
        pressed(id)
      );
    }
    function pastry(i) {
      const id = 'pie' + i;
      const body = free(i)
        ? action(
            id,
            'p12-pie' + (chosen === id ? ' p12-chosen' : ''),
            flavours[i] + ' 파이',
            sprite(i),
            pressed(id)
          )
        : '';
      return '<div class="p12-slot">' + body + '</div>';
    }
    function draw() {
      const done = served.length === 3;
      const message =
        fresh >= 0 ? names[fresh] + '의 접시에 파이를 담았다.' : miss >= 0 ? '다른 접시를 골라 보자.' : '';
      return {
        done,
        linger: 1100,
        picture:
          '<div class="p12 p12-bakery" role="group" aria-label="파이와 같은 그림이 있는 접시를 짝지어 주세요.">' +
          '<div class="p12-table">' +
          pic('bakery', '식탁에 모인 마리와 종이 인형 제이미, 요한') +
          names.map(plate).join('') +
          '</div><div class="p12-tray">' +
          tray.map(pastry).join('') +
          '</div>' +
          '<span class="p12-sr" role="status">' +
          message +
          '</span></div>',
      };
    }

    function bind(container, play) {
      const board = container.querySelector('.p12-bakery');
      const table = board.querySelector('.p12-table');
      let drag, dropped;
      // A short tap is handled by the shell. A drag can land anywhere in the
      // correct person's column, and works in either direction.
      function destination(ev) {
        const r = table.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width;
        const y = (ev.clientY - r.top) / r.height;
        if (x < -0.04 || x > 1.04 || y < -0.04) return null;
        const column = x < 0.346 ? 0 : x < 0.653 ? 1 : 2;
        if (drag.pie && y <= 1.03) return board.querySelector('.p12-d' + column + '.p12-dish');
        if (!drag.pie && y >= 0.97 && ev.clientY < board.getBoundingClientRect().bottom + 10) {
          return board.querySelector('[data-act="pie' + tray[column] + '"]');
        }
        return null;
      }
      // Ignore only the synthetic click after a drop outside the plates.
      // A fresh press or keyboard action must work immediately.
      board.onclick = (ev) => {
        if (ev.detail && dropped?.contains(ev.target)) ev.preventDefault();
        dropped = null;
      };
      board.onpointerdown = (ev) => {
        dropped = null;
        const source = ev.target.closest('button[data-act]');
        if (!source || drag || ev.button !== 0 || !ev.isPrimary) return;
        drag = {
          x: ev.clientX,
          y: ev.clientY,
          pointer: ev.pointerId,
          source,
          pie: source.classList.contains('p12-pie'),
          moved: false,
          target: null,
        };
        source.setPointerCapture(ev.pointerId);
      };
      board.onpointermove = (ev) => {
        if (!drag || drag.pointer !== ev.pointerId) return;
        const dx = ev.clientX - drag.x,
          dy = ev.clientY - drag.y;
        if (!drag.moved && dx * dx + dy * dy < 25) return;
        drag.moved = true;
        drag.source.classList.add('p12-dragging');
        if (drag.pie) drag.source.style.translate = dx + 'px ' + dy + 'px';
        const target = destination(ev);
        if (target !== drag.target) {
          drag.target?.classList.remove('p12-over');
          target?.classList.add('p12-over');
          drag.target = target;
        }
      };
      const clear = () => {
        drag.source.classList.remove('p12-dragging');
        drag.source.style.translate = '';
        drag.target?.classList.remove('p12-over');
        drag = null;
      };
      board.onpointerup = (ev) => {
        if (!drag || drag.pointer !== ev.pointerId) return;
        const target = destination(ev);
        const { source, pie, moved } = drag;
        clear();
        if (!moved) return;
        if (!target) {
          dropped = source;
          return;
        }
        const [p, d] = pie ? [source, target] : [target, source];
        play('serve' + p.dataset.act.slice(-1) + d.dataset.act.slice(-1));
      };
      board.onpointercancel = board.onlostpointercapture = (ev) => {
        if (drag?.pointer === ev.pointerId) clear();
      };
    }
    return { act, draw, bind };
  };

  games[1] = function harbour() {
    // Painting coordinates. The ship moves across the distant bay. Changing
    // the photographer's height shifts the near railing against the horizon.
    const W = 1536,
      H = 1024,
      mouth = 766,
      height = 354;
    const shipX = (x) => (x <= mouth + 58 ? mouth : Math.min(1410, Math.round(x)));
    const railY = (y) => (y <= 46 ? 0 : Math.min(226, Math.round(y)));
    const percent = (v, n) => (v / n) * 100 + '%';
    const history = [];
    let pos = { x: mouth + 440, y: 168 },
      from = pos,
      measure;
    const shifts = { left: [-110, 0], right: [110, 0], up: [0, -84], down: [0, 84] };

    function act(id) {
      const move = /^(drag|tap):(\d+):(\d+)$/.exec(id);
      from = measure?.() || pos;
      if (id === 'undo') {
        pos = history.pop() || pos;
        return;
      }
      let next;
      if (move) {
        next = { x: shipX(+move[2]), y: railY(+move[3]) };
      } else if (Object.hasOwn(shifts, id)) {
        const [dx, dy] = shifts[id];
        next = { x: shipX(pos.x + dx), y: railY(pos.y + dy) };
      } else return;
      if (next.x !== pos.x || next.y !== pos.y) history.push(pos);
      pos = next;
    }

    const frame =
      '<svg class="p12-camera" aria-hidden="true" viewBox="0 0 1536 1024"><path d="M50 145V52H148M1388 52H1486V145M1486 879V972H1388M148 972H50V879" stroke-linecap="round" stroke-linejoin="round" stroke-width="8" stroke="currentColor" fill="none"/></svg>';
    const cat =
      '<svg viewBox="446 109 374 374" class="p12-mini" aria-hidden="true"><image href="' +
      imageUrl('rail') +
      '" width="1536" height="1024"/></svg>';
    function arrow(key, label, angle, edge) {
      const icon =
        '<svg viewBox="0 0 32 32" aria-hidden="true" width="27" height="27"><path d="M24 16H7M15 7L6 16L15 25" transform="rotate(' +
        angle +
        ' 16 16)" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      return action(key, 'p12-move', label, icon, edge ? 'disabled' : '');
    }

    function draw() {
      const done = pos.x === mouth && pos.y === 0;
      const style =
        '--p12-ship:' +
        percent(height, H) +
        ';--p12-x:' +
        percent(pos.x, W) +
        ';--p12-y:' +
        percent(pos.y, H) +
        ';--p12-x0:' +
        percent(from.x, W) +
        ';--p12-y0:' +
        percent(from.y, H);
      return {
        done,
        linger: 1250,
        picture:
          '<div class="p12 p12-harbour' +
          (done ? ' p12-caught' : '') +
          '" role="group" aria-label="배는 좌우로, 멸치가 앉은 난간은 위아래로 움직여 하품하는 입에 배를 맞춰 보세요.">' +
          '<div class="p12-view" style="' +
          style +
          '">' +
          pic('bay', '멀리 등대가 보이는 바다') +
          '<div class="p12-far"><div class="p12-boat" role="img" aria-label="손을 흔드는 요한 아저씨의 배">' +
          sprite(3) +
          '</div></div>' +
          '<div class="p12-foreground">' +
          pic('rail', '난간에서 하품하는 멸치와 등에 올라탄 종이 인형 제이미') +
          '</div>' +
          frame +
          (done ? shine : '') +
          '</div>' +
          '<div class="p12-rail"><div class="p12-axis p12-vertical">' +
          arrow('up', '멸치를 위로', 90, pos.y === 0) +
          cat +
          arrow('down', '멸치를 아래로', 270, pos.y === 226) +
          '</div><div class="p12-axis p12-horizontal">' +
          arrow('left', '배를 왼쪽으로', 0, pos.x === mouth) +
          sprite(3, 'p12-mini') +
          arrow('right', '배를 오른쪽으로', 180, pos.x === 1410) +
          '</div></div></div>',
      };
    }

    function bind(container, play) {
      const board = container.querySelector('.p12-harbour');
      const view = board.querySelector('.p12-view');
      const far = view.querySelector('.p12-far');
      const near = view.querySelector('.p12-foreground');
      // Keep a second click or drag continuous even mid-transition.
      measure = () => {
        const r = view.getBoundingClientRect();
        return r.width && r.height
          ? {
              x: ((far.getBoundingClientRect().left - r.left) * W) / r.width,
              y: ((near.getBoundingClientRect().top - r.top) * H) / r.height,
            }
          : pos;
      };
      board.onkeydown = (ev) => {
        const key = ev.key.match(/^Arrow(Left|Right|Up|Down)$/)?.[1].toLowerCase();
        if (!key) return;
        ev.preventDefault();
        ev.stopPropagation();
        const active = ev.target.dataset.act;
        play(key);
        const focus = (selector) => container.querySelector('[data-act="' + selector + '"]:enabled');
        (focus(active) || focus(key) || container.querySelector('.p12-move:enabled'))?.focus({
          preventScroll: true,
        });
      };
      let drag;
      function point(ev, r = drag?.rect || view.getBoundingClientRect()) {
        return { x: ((ev.clientX - r.left) * W) / r.width, y: ((ev.clientY - r.top) * H) / r.height };
      }
      const onCat = (p) => p.x < mouth - 75 || p.y >= 730 + pos.y;
      function preview(p) {
        view.style.setProperty('--p12-x', percent(p.x, W));
        view.style.setProperty('--p12-y', percent(p.y, H));
        view.classList.toggle('p12-near', shipX(p.x) === mouth && railY(p.y) === 0);
      }
      view.onpointerdown = (ev) => {
        if (drag || ev.button !== 0 || !ev.isPrimary) return;
        const rect = view.getBoundingClientRect();
        const p = point(ev, rect);
        drag = { rect, start: p, axisY: onCat(p), pointer: ev.pointerId, moved: false, origin: measure() };
        view.setPointerCapture(ev.pointerId);
      };
      function target(p) {
        return drag.axisY
          ? { x: pos.x, y: Math.max(0, Math.min(226, drag.origin.y + p.y - drag.start.y)) }
          : { x: Math.max(mouth, Math.min(1410, drag.origin.x + p.x - drag.start.x)), y: pos.y };
      }
      view.onpointermove = (ev) => {
        const p = point(ev);
        if (!drag) {
          view.classList.toggle('p12-over-cat', onCat(p));
          return;
        }
        if (drag.pointer !== ev.pointerId) return;
        if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 12) return;
        drag.moved = true;
        view.classList.add('p12-sliding');
        preview(target(p));
      };
      view.onpointerup = (ev) => {
        if (drag?.pointer !== ev.pointerId) return;
        const p = point(ev),
          moving = drag.moved;
        const to = moving
          ? target(p)
          : drag.axisY
            ? { x: pos.x, y: railY(p.y - height) }
            : { x: shipX(p.x), y: pos.y };
        drag = null;
        play((moving ? 'drag:' : 'tap:') + Math.round(to.x) + ':' + Math.round(to.y));
      };
      view.onpointercancel = view.onlostpointercapture = (ev) => {
        if (drag?.pointer !== ev.pointerId) return;
        drag = null;
        preview(pos);
        view.classList.remove('p12-sliding');
      };
    }
    return { draw, act, bind };
  };
})();
