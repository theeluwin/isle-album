(() => {
  'use strict';

  const games = (window.isleGames ||= []);
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const line = (d, c, width = 1, more = '') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const at = (x, y, content, attrs = '') => `<g transform="translate(${x} ${y})" ${attrs}>${content}</g>`;
  const hit = (action, label, body, cls = '') =>
    `<g class="${cls}" data-act="${action}" role="button" aria-label="${label}" tabindex="0"><title>${label}</title>${body}</g>`;
  const art = (name, y = 0) =>
    `<image x="0" y="${y}" href="${window.art.url('p34-' + name)}" width="360" height="240" preserveAspectRatio="none" pointer-events="none"/>`;
  const frame = (body, h, desc, cls) =>
    `<svg class="${cls}" viewBox="0 0 360 ${h}" aria-label="${desc}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // One pointer gesture can move a board or trace several stars. A tap is left
  // alone, so the same puzzle can be played using buttons or just the keyboard.
  function drag(svg, selector, start) {
    // Only listen outside this board during a gesture. Undo, reset or a
    // chapter change can replace it even before the final pointerup.
    let gesture;
    svg.onpointerdown = (e) => {
      const target = e.target.closest(selector);
      if (!target || !e.isPrimary || e.button !== 0) return;
      if (gesture) return;
      gesture = new AbortController();
      const { signal } = gesture;
      const matrix = svg.getScreenCTM().inverse();
      const point = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix);
      const origin = point(e);
      let action = null;
      const move = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        const p = point(ev);
        if (!action && Math.hypot(p.x - origin.x, p.y - origin.y) > 5) {
          svg.setPointerCapture(ev.pointerId);
          action = start(target, origin);
        }
        action?.move(p);
      };
      const finish = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        gesture.abort();
        gesture = null;
        if (!action) return;
        // Captured pointerup targets the board, never the underlying control.
        if (ev.type === 'pointerup') action.move(point(ev));
        action.end(ev.type === 'pointerup' && svg.isConnected);
      };
      window.addEventListener('pointermove', move, { signal });
      window.addEventListener('pointerup', finish, { signal });
      window.addEventListener('pointercancel', finish, { signal });
      window.addEventListener('blur', () => finish({ pointerId: e.pointerId, type: 'pointercancel' }), {
        signal,
      });
    };
    return () => {
      svg.onpointerdown = null;
      gesture?.abort();
    };
  }

  // The five boards have a common painted curve. Each carries one clipped
  // fragment of that curve, including its brush strokes, in its own coordinates.
  const wood =
    'M-29 -56Q-19 -57 -1 -56.6L28 -57Q30 -55 29.4 -45L29 13L29.6 52Q29 57 26 57H-27Q-30 56 -29.6 49L-29 9Z';
  const colors = ['#cf644b', '#eca941', '#7994b0', '#889259'];
  const arc = (i) => {
    const r = 147 - 12 * i,
      h = 101 - 12 * i;
    return `M${-r} 4 C${-r + 5} ${-h * 0.59} ${-r * 0.43} ${-h} 0 ${-h} S${r - 6} ${-h * 0.56} ${r} 4`;
  };
  const stripe = colors
    .map(
      (c, i) =>
        line(arc(i), c, 10, 'opacity=".94"') +
        line(arc(i), c, 10.9, 'opacity=".21" stroke-dasharray="3 6 1 5"')
    )
    .join('');
  const slot = (i) => (i < 5 ? [54 + 63 * i, 81] : [136 + (i - 5) * 74, 234]);
  const peg = `<g transform="rotate(4)">
 <path d="M-3.5 -11L3.7 -12L4.2 11L-3.4 10Z" fill="#e1b988" stroke="#64442e" stroke-width="1.1"/>
 ${line('M-3 -4L3 -4M-3 -1L3 -1M.8 -9L.7 -6M-1 5L-1 9', '#714328', 0.65)}
 <circle cy="-2.5" r="1.6" fill="#fff4d6" stroke="#65452d" stroke-width=".8"/>
</g>`;
  const rotationIcon = `
 <circle r="19" fill="#fff" fill-opacity="0"/>
 <path class="p34-disc" d="M-2 -14C6 -15.3 13 -10 14.1 -2Q15.3 4 11 9C5 16 -6 15.9 -11 9Q-15 4 -14 -2C-13.4 -9 -8 -13 -2 -14Z" fill="#fff1d1" stroke="#92603d" stroke-width="1.05"/>
 <g class="p34-arrows">
   ${line('M-8 -1C-7 -7.5 -.2 -10 5.5 -6L7 -4.1M6.4 -8.5L7.3 -3.7L2.6 -3.4', '#b74b33', 2.05)}
   ${line('M8 1C7 7.8 .2 10 -5.5 6L-7 4.1M-6.4 8.5L-7.3 3.7L-2.6 3.4', '#43685b', 2.05)}
 </g>
`;
  function slat(id) {
    const dx = (2 - [0, 1, 2, 3, 4, 0, 2][id]) * 61;
    const dy = id === 5 ? 84 : id === 6 ? 30 : 54;
    const knot = [23, 37, 29, -24, 37, -28, 23][id];
    return `
    <path d="${wood}" fill="#fdebcf"/>
    <g clip-path="url(#p34-slat)">
      ${repeat(5, (j) => {
        const x = -24 + j * 11 + Math.sin(j * id) * 1.4;
        return line(
          `M${x} -58q-1.5 17 0 35t0 40t.6 45`,
          '#aa794d',
          0.58,
          'opacity=".10" stroke-dasharray="12 5 4 8 2 3"'
        );
      })}
      ${at(id % 2 ? -14 : 13, knot, line('M-2 -29Q-2 -14 -4 -6T-2 6T-1 24M1 -17Q7 0 2 15M-1 -4Q-5 3 0 5Q3 -2 -1 -4Z', '#b38252', 0.7, 'opacity=".18"'))}
      ${at(dx, dy, stripe)}
    </g>
    ${line(wood, '#674931', 1.2)}
  `;
  }
  function rainbow() {
    const panels = Array.from({ length: 7 }, (_, i) => slat(i));
    let pieces = [3, 6, 0, 4, 1, 2, 5],
      turns = [0, 1, 1, 0, 1, 0, 1];
    let selected = -1,
      movement = null;
    const history = [];
    const save = () => history.push({ pieces: pieces.slice(), turns: turns.slice() });
    function swap(a, b, manual = false) {
      if (a === b) return;
      save();
      movement = { a, b, manual };
      [pieces[a], pieces[b]] = [pieces[b], pieces[a]];
      selected = -1;
    }
    function act(action) {
      action = String(action);
      movement = null;
      if (action === 'undo') {
        if (selected === -1 && history.length) ({ pieces, turns } = history.pop());
        selected = -1;
      } else if (/^r[0-6]$/.test(action)) {
        const pos = Number(action[1]);
        save();
        movement = { rotate: pos };
        turns[pieces[pos]] ^= 1;
        selected = -1;
      } else if (/^drag[0-6][0-6]$/.test(action)) {
        swap(+action[4], +action[5], true);
      } else if (/^[0-6]$/.test(action)) {
        const pos = Number(action);
        if (selected === -1) selected = pos;
        else if (selected === pos) act('r' + pos);
        else swap(selected, pos);
      }
    }
    function draw(quiet = false) {
      const done = pieces.slice(0, 5).every((p, i) => p === i && !turns[p]);
      const moved = quiet ? null : movement;
      movement = null;
      const board = (i) => {
        const [x, y] = slot(i),
          id = pieces[i],
          active = selected === i;
        const [ox, oy] = slot(moved?.a === i ? moved.b : moved?.b === i ? moved.a : i);
        const tilt = turns[id] * 180;
        const spin =
          moved?.rotate === i
            ? `<animateTransform attributeName="transform" type="rotate" values="${180 - tilt};${360 - tilt}" dur="0.4s" calcMode="spline" keySplines=".41 0 .24 1"/>`
            : '';
        const shift =
          !moved?.manual && (ox !== x || oy !== y)
            ? `<animateTransform attributeName="transform" type="translate" from="${ox - x} ${oy - y}" to="0 0" dur=".32s" calcMode="spline" keySplines=".35 .01 .25 1"/>`
            : '';
        const marker = active
          ? at(
              0,
              0,
              `
        <circle r="13" fill="#40645d" stroke="#fffcf3" stroke-width="1.3"/>
        ${line('M-8 -3H6L3 -6M8 3H-6L-3 6', '#fffcf3', 2)}
      `
            )
          : '';
        const plate = `
        <g class="p34-panel">
          <g>${shift}<g transform="rotate(${tilt})">
            ${spin}
            <path d="${wood}" transform="translate(1.2 2.4)" fill="#80562e" opacity=".24"/>
            ${panels[id]}
            <path class="p34-mark" d="${wood}" fill="none" stroke="#376258" stroke-width="2.5" opacity="${active ? 1 : 0}"/>
          </g></g>
          ${marker}
        </g>`;
        const label = (i < 5 ? '빨랫줄의 ' + (i + 1) + '번째' : '아래 ' + (i - 4) + '번째') + ' 나무판';
        const button = done
          ? plate
          : hit(
              i,
              label + (active ? ' 선택함' : selected >= 0 ? '과 자리 바꾸기' : ' 옮기기'),
              plate,
              'p34-board'
            );
        return at(
          x,
          y,
          button +
            (i < 5 ? at(0, -58, peg, 'pointer-events="none"') : '') +
            (done ? '' : at(0, 69, hit('r' + i, label + ' 돌리기', rotationIcon, 'p34-rotate'))),
          `data-pos="${i}" class="p34-piece${done && i > 4 ? ' p34-away' : ''}"`
        );
      };
      const order = [0, 1, 2, 3, 4, 5, 6];
      if (moved?.rotate !== undefined) order.push(order.splice(moved.rotate, 1)[0]);
      const scene = `
      <defs><clipPath id="p34-slat"><path d="${wood}"/></clipPath></defs>
      <rect width="360" height="326" fill="#ffedd5"/>
      <svg width="360" height="87" overflow="hidden">${art('garden')}</svg>
      ${art('garden', 86)}
      ${line('M-1 16Q164 28 361 16', '#835530', 1.75)}
      ${order.map(board).join('')}`;
      return {
        done,
        linger: 1200,
        picture: frame(scene, 326, '빨랫줄의 나무판 다섯 개로 무지개 잇기', 'pz-scene p34-garden'),
      };
    }
    function bind(el, play) {
      const svg = el.querySelector('.p34-garden');
      if (!svg) return;
      return drag(svg, '.p34-board', (target, p) => {
        const from = +target.dataset.act;
        const piece = target.closest('.p34-piece');
        const pieces = [...svg.querySelectorAll('[data-pos]')];
        const panel = piece.querySelector('.p34-panel');
        svg.append(piece);
        piece.classList.add('p34-moving');
        let to = -1;
        return {
          move(q) {
            panel.setAttribute('transform', `translate(${q.x - p.x} ${q.y - p.y})`);
            to = -1;
            for (const piece of pieces) {
              const i = +piece.dataset.pos,
                [x, y] = slot(i);
              const here = i !== from && Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 72;
              if (here) to = i;
              piece.classList.toggle('p34-under', here);
            }
          },
          end(valid) {
            piece.classList.remove('p34-moving');
            panel.removeAttribute('transform');
            pieces.forEach((piece) => piece.classList.remove('p34-under'));
            if (valid && to !== -1) play('drag' + from + to);
          },
        };
      });
    }
    return { act, draw, bind };
  }

  // A single open trail. The canopy is a loop and its centre joins the shaft.
  // Looking from Jamie's end of the sheet changes no star and adds no edge.
  const points = [
    [174, 84],
    [86, 69],
    [134, 36],
    [188, 28],
    [244, 46],
    [277, 100],
    [167, 138],
    [161, 189],
    [125, 177],
    [109, 128],
  ];
  const trail = [0, 1, 2, 3, 4, 5, 0, 6, 7, 8, 9];
  const edges = trail.slice(1).map((b, i) => [trail[i], b]);
  const through = (ids) => 'M' + ids.map((i) => points[i].join(' ')).join('L');
  const starlight = '#ffe7a3';
  const starShape = 'M-.2 -10L2.7 -3.4L9.7 -3.1L4.3 1.7L6.1 8.6L0 4.6L-5.9 8.3L-4.3 1.7L-9.5 -3L-2.8 -3.5Z';
  const distantStars = [
    [23, 46],
    [53, 23],
    [72, 111],
    [113, 82],
    [149, 11],
    [211, 65],
    [274, 27],
    [326, 43],
    [37, 132],
    [41, 77],
    [123, 216],
    [215, 173],
    [263, 151],
    [303, 132],
    [337, 93],
    [301, 183],
  ]
    .map(
      ([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="${[0.72, 1, 0.58, 0.82][i % 4]}" fill="#fff8d7" opacity=".75"/>`
    )
    .join('');

  function sky({ chosen = -1, links, fresh = -1, reverse = false, still = false }) {
    const lit = (i) => links.includes(i);
    const done = links.length === edges.length;
    const turning = done && !still;
    const nodes = points
      .map(([x, y], id) => {
        const open = edges.flatMap(([a, b], i) =>
          !lit(i) && (a === id || b === id) ? [id === a ? b : a] : []
        );
        const selected = id === chosen;
        const next = open.includes(chosen);
        const blink = selected || next;
        const scale =
          [1, 1, 0.77, 1.13, 0.83, 1, 0.84, 1.06, 0.77, 1][id] * (blink ? 1.06 : open.length ? 0.93 : 0.75);
        const star = `
      ${open.length ? '<circle r="19.5" fill="#fff" fill-opacity="0"/>' : ''}
      <circle r="20" fill="url(#p34-glow)" opacity="${blink ? 1 : 0.66}"/>
      ${blink ? `<circle r="15.4" fill="none" stroke="#ffe9a8" stroke-width="1.25" ${next ? 'stroke-dasharray="1.5 3" class="p34-linkable"' : ''}/>` : ''}
      <path d="${starShape}" fill="${blink ? '#ffcc66' : open.length ? '#fff8de' : starlight}" stroke="#fff4ce" stroke-linejoin="round" stroke-width=".68" transform="rotate(${id % 2 ? 8 : -5}) scale(${scale})"/> `;
        return at(
          x,
          y,
          open.length
            ? hit(id, '별 ' + (id + 1) + (selected ? ' 선택함' : next ? ' 잇기' : ''), star, 'p34-star')
            : star,
          open.length ? '' : 'pointer-events="none"'
        );
      })
      .join('');
    const lines = edges
      .map(([a, b], i) => {
        const d = through([a, b]);
        if (lit(i)) {
          if (fresh !== i) return line(d, starlight, 1.75);
          return line(
            reverse ? through([b, a]) : d,
            starlight,
            1.75,
            'pathLength="1" class="p34-thread" stroke-dasharray="1"'
          );
        }
        const here = a === chosen || b === chosen;
        const dots = line(d, here ? '#ffe28d' : '#fbe6bd', here ? 2 : 1.4, 'stroke-dasharray="1.1 5"');
        return hit(
          'e' + i,
          `별 ${a + 1}에서 별 ${b + 1}까지 잇기`,
          line(d, '#fff', 24, 'stroke-opacity="0"') + dots,
          'p34-dots'
        );
      })
      .join('');
    // These two washes follow the same outline as the path. Only their light
    // changes as the paper turns, revealing a hull and a wind-filled sail.
    const wash = done
      ? `
    <path class="p34-hull" d="${through(trail.slice(0, 7))}Z" fill="#f79a6a" opacity=".24"/>
    <path class="p34-sail" d="${through(trail.slice(7))}Z" fill="#ffe4a4" opacity=".36"/>`
      : '';
    const reflections = done
      ? line(
          'M103 176q7 -2 17 0M134 195q11 -2 26 0M177 202q19 -3 36 0t31 0M235 186q9 -2 19 0M255 189q5 1 12 0M279 166q8 -2 18 0',
          '#fbe8b3',
          1.12,
          'opacity=".66" class="p34-reflections"'
        )
      : '';
    const chart = at(
      180,
      110,
      `<g class="p34-chart" transform="rotate(${done ? 180 : 0})">
    ${at(
      -180,
      -110,
      wash +
        lines +
        '<g class="p34-trace" pointer-events="none">' +
        line('', starlight, 1.75) +
        line('', starlight, 1.3, 'opacity=".75"') +
        '</g>' +
        nodes
    )}
  </g>`
    );
    const view = `
    <defs><radialGradient id="p34-glow">
      <stop stop-color="#ffe596" stop-opacity=".46"/>
      <stop offset="1" stop-color="#ffd490" stop-opacity="0"/>
    </radialGradient></defs>
    <rect width="360" height="240" fill="#1b2b49"/>
    ${art('night')}${distantStars}${reflections}${chart}`;
    return frame(
      view,
      240,
      done ? '제이미의 자리에서 보이는 돛단배 별자리' : '별들을 눌러 잇거나 손끝으로 따라 그리기',
      (still ? 'draw' : 'pz-scene') + ' p34-sky' + (turning ? ' p34-turning' : '')
    );
  }

  function stars() {
    let chosen = -1,
      fresh = -1,
      reverse = false;
    const links = [];
    const open = (i) => i >= 0 && i < edges.length && !links.includes(i);
    const active = (p) => edges.some(([a, b], i) => open(i) && (a === p || b === p));
    const between = (u, v) =>
      edges.findIndex(([a, b], i) => open(i) && ((u === a && v === b) || (v === a && u === b)));
    function add(i, animate = true) {
      if (!open(i)) return;
      links.push(i);
      fresh = animate ? i : -1;
      reverse = chosen === edges[i][1];
      chosen = -1;
    }
    function act(action) {
      action = String(action);
      fresh = -1;
      if (action === 'undo') {
        chosen = -1;
        links.pop();
      } else if (/^e\d+$/.test(action)) add(+action.slice(1));
      else if (/^path:\d+(,\d+)*$/.test(action))
        action
          .slice(5)
          .split(',')
          .forEach((id) => add(+id, false));
      else if (/^\d$/.test(action)) {
        const p = +action;
        if (!active(p)) return;
        const i = between(chosen, p);
        if (i !== -1) add(i);
        chosen = p === chosen || !active(p) ? -1 : p;
      }
    }
    function draw() {
      const picture = sky({ chosen, links, fresh, reverse });
      fresh = -1;
      return { picture, done: links.length === edges.length, linger: 3200 };
    }
    function bind(el, play) {
      const svg = el.querySelector('.p34-sky');
      if (!svg) return;
      return drag(svg, '.p34-star', (target, origin) => {
        const [trace, tip] = svg.querySelectorAll('.p34-trace path');
        let from = +target.dataset.act,
          last = origin;
        const route = [];
        return {
          move(p) {
            // Sample long pointer jumps too, so tracing fast across the shaft
            // reaches the intermediate star even at a low event rate.
            const dx = p.x - last.x,
              dy = p.y - last.y;
            const steps = Math.ceil(Math.hypot(dx, dy) / 9);
            const previousLength = route.length;
            for (let j = 1; j <= steps; j++) {
              const x = last.x + (dx * j) / steps,
                y = last.y + (dy * j) / steps;
              const dest = points.findIndex(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < 19 ** 2);
              if (dest < 0 || dest === from) continue;
              const i = between(from, dest);
              if (i < 0 || route.includes(i)) continue;
              route.push(i);
              from = dest;
            }
            last = p;
            // The completed path changes only on contact with a new star.
            if (route.length !== previousLength)
              trace.setAttribute('d', route.map((i) => through(edges[i])).join(''));
            tip.setAttribute('d', `M${points[from].join(' ')}L${p.x} ${p.y}`);
          },
          end(valid) {
            trace.removeAttribute('d');
            tip.removeAttribute('d');
            if (valid && route.length) play('path:' + route.join(','));
          },
        };
      });
    }
    return { act, draw, bind };
  }
  window.starBoat = () => sky({ links: edges.map((_, i) => i), still: true });
  games[2] = rainbow;
  games[3] = stars;
})();
