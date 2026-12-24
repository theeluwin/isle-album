(() => {
  'use strict';
  const games = (window.isleGames ||= []);
  let serial = 0;
  const action = (id, name, picture) =>
    `<g class="p56-touch" data-act="${id}" role="button" aria-label="${name}" tabindex="0">${picture}</g>`;
  const svg = (view, cls, name, content) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" class="${cls}" aria-label="${name}" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
  const at = (x, y, picture) => `<g transform="translate(${x} ${y})">${picture}</g>`;
  const rotate = (a, picture) => `<g transform="rotate(${a})">${picture}</g>`;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const imageUrl = (id) => window.art.url('p56-' + id);
  const heart = `<path d="M0 8C-2 6-12 1-10-5C-8-10-2-9 0-4C3-10 10-9 10-4C11 0 4 6 0 8Z" fill="#c4533d" stroke="#803b2c" stroke-width=".7"/>
    <path d="M-7-4q0-2 2-2" fill="none" stroke="#ffd8b4" stroke-width="1.4"/>`;

  // A common coordinate system for the flat picture, its folds and the invitation.
  // All three creases lie entirely on the sea side of each fingertip.
  const W = 1983,
    H = 793,
    mid = 988;
  const cuts = { l: [549, 694, 839], r: [1137, 1282, 1427] };
  const widths = { l: cuts.l[0], r: W - cuts.r[2] };
  function strip(x, w) {
    const id = 'p56-invite-' + ++serial;
    return `<defs><clipPath id="${id}"><rect width="${w}" height="${H}"/></clipPath></defs>
      <g clip-path="url(#${id})"><image href="${imageUrl('fold')}" x="${-x}" width="${W}" height="${H}"/></g>`;
  }
  window.isleFolded = () =>
    svg(
      '0 0 1189.5 793',
      'draw p56-still',
      '두 아이의 손이 가운데서 맞닿고 양쪽 꽃밭이 보이는 초대장',
      `<rect width="1189.5" height="793" fill="#eee1c8"/>` +
        at(
          42,
          0,
          strip(0, widths.l + 1) +
            at(
              widths.l,
              0,
              strip(cuts.r[2], widths.r) +
                `<path d="M0 0V793" stroke="#745544" stroke-width="3" opacity=".25"/>`
            )
        ) +
        `<text x="594" y="434" text-anchor="middle" transform="rotate(-2 594 434)" font-size="56"
      fill="#3b3b47" stroke="#fff6e2" stroke-width="6" paint-order="stroke">첫 춤, 나랑 출래?</text>`
    );

  // The outside part (child + flowers) stays flat. Only the two equal-width
  // strips of sea rotate, around opposite hinges, into the depth of the page.
  function paper(side, before, now) {
    const left = side === 'l',
      sign = left ? 1 : -1;
    const index = now ?? before;
    const cut = index == null ? mid : cuts[side][index];
    const width = Math.abs(mid - cut) / 2;
    const mode = before === now ? (now == null ? 'open' : 'closed') : now == null ? 'opening' : 'closing';
    function layer(x, w, role, offset = 0, hinge = 0) {
      const pivot = hinge < 0 ? 'right' : 'left';
      return `<div class="p56-panel ${role}" style="left:${(100 * x) / W}%;width:${(100 * w) / W}%;transform-origin:${pivot} center;--shift:${(100 * offset) / w}%;--hinge:${hinge}">
        <img src="${imageUrl('fold')}" alt="" draggable="false" style="left:${(-100 * x) / w}%;width:${(100 * W) / w}%">
      </div>`;
    }
    const actor = layer(left ? 0 : cut, left ? cut : W - cut, 'p56-actor', 2 * sign * width);
    const inset = width
      ? layer(left ? mid - width : mid, width, 'p56-crease', 0, -sign) +
        layer(left ? cut : cut - width, width, 'p56-crease p56-valley', 2 * sign * width, sign)
      : '';
    return `<div class="p56-half p56-${mode}">${inset}${actor}</div>`;
  }

  // A folded half has exactly one way to reopen it. Its tab now points at
  // the exposed edge rather than at a crease hidden behind another panel.
  function tabs(side, before, now) {
    const left = side === 'l',
      dir = left ? 1 : -1,
      folded = now != null;
    const ink = left ? '#3c6683' : '#a94c36',
      tint = left ? '#d8e8eb' : '#ffdfcc';
    const who = left ? '루카' : '엘라';
    return cuts[side]
      .map((x, i) => {
        if (folded && i !== now) return '';
        const tab = folded ? mid - dir * 194 : mid - dir * (135 + 265 * (left ? 2 - i : i));
        const anchor = folded ? mid - dir * 18 : x;
        const face = folded ? ink : '#fffbef',
          line = folded ? '#fffbef' : ink;
        const label = who + ' 쪽 ' + (folded ? '펴기' : ['왼쪽', '가운데', '오른쪽'][i] + ' 점선 접기');
        const guide = folded
          ? `<path d="M${anchor} 793l${tab - anchor} 101" fill="none" stroke="${ink}" stroke-width="7"/>`
          : `<rect x="${x - 71}" width="142" height="795" fill="#fff" fill-opacity="0"/>
        <g class="p56-guide" fill="none" pointer-events="none">
          <path d="M${x} 6V793" stroke="#fffdf3" stroke-width="14" stroke-dasharray="14 20"/>
          <path d="M${x} 6V793" stroke="${ink}" stroke-width="7" stroke-dasharray="14 20"/>
          <path d="M${x} 793L${tab} 894" stroke="${ink}" stroke-width="6"/>
          <path d="M${x - 19} 1h38l-19 28Z" fill="${ink}"/>
        </g>`;
        const tabArt = `<g transform="translate(${tab} 995) scale(${dir} 1)">
        <rect x="-128" y="-126" width="256" height="254" fill="#fff" fill-opacity="0"/>
        <g class="p56-cue" stroke="${ink}" stroke-width="6">
          <circle r="102" fill="${face}"/>
          <path d="M-60 -52H0V51H-60Z" fill="${folded ? tint : '#f5e2c0'}" stroke="${line}"/>
          <path d="M0 -52H56V51H0" fill="${folded ? 'none' : tint}" stroke="${line}" stroke-dasharray="${folded ? '9 12' : 'none'}"/>
          <path d="M0 -48V48" fill="none" stroke="${line}" stroke-dasharray="7 13"/>
          <g transform="scale(${folded ? -1 : 1} 1)">
            <path d="M-38 10Q-18-29 37 4M15 15L40 5L32-21" stroke="${folded ? ink : '#fffaea'}" stroke-width="24" fill="none"/>
            <path d="M-38 10Q-18-29 37 4M15 15L40 5L32-21" stroke="${line}" stroke-width="12" fill="none"/>
          </g>
        </g></g>`;
        return action(
          'fold-' + side + '-' + i,
          label,
          `<g class="${now === before ? '' : 'p56-new-tab'}">${guide}${tabArt}</g>`
        );
      })
      .join('');
  }

  function town() {
    const history = [{ l: null, r: null }];
    let prev = history[0],
      now = prev;
    function act(id) {
      prev = now;
      if (id === 'undo') {
        if (history.length > 1) history.pop();
        now = history[history.length - 1];
        return;
      }
      const match = /^fold-([lr])-([012])$/.exec(id);
      if (!match) return;
      const side = match[1],
        choice = Number(match[2]);
      if (now[side] != null && now[side] !== choice) return;
      now = { ...now, [side]: now[side] === choice ? null : choice };
      history.push(now);
    }
    function draw() {
      const done = now.l === 0 && now.r === 2;
      const sheet = paper('l', prev.l, now.l) + paper('r', prev.r, now.r);
      const controls = done
        ? at(mid, 211, `<g transform="scale(5)"><g class="p56-heart">${heart}</g></g>`)
        : tabs('l', prev.l, now.l) + tabs('r', prev.r, now.r);
      const desc = done ? '꽃밭 사이에서 두 손이 닿았다.' : '양쪽에서 점선을 하나씩 골라 두 손이 닿게 접기';
      return {
        done,
        hold: prev === now ? 0 : 570,
        linger: 1800,
        picture:
          `<div class="p56-fold${done ? ' p56-joined' : ''}"><div class="p56-paper">${sheet}</div>` +
          svg('0 0 1983 1130', 'p56-tools', desc, controls) +
          '</div>',
      };
    }
    return { draw, act };
  }

  // The dancers never rotate with the puzzle. The outer garland is the
  // only movable part. Each flower is drawn once and clipped at the seam.
  const poses = [
    '첫 춤을 청하는 두 사람',
    '나란히 한 발을 내딛는 두 사람',
    '루카가 손을 들고 엘라의 치맛자락이 활짝 펴졌다.',
    '자리를 바꾸어 손을 맞잡은 루카와 엘라',
  ];
  function pose(i) {
    return `<svg width="762" height="508" viewBox="${(i % 2) * 768 + 3} ${Math.floor(i / 2) * 512 + 2} 762 508" overflow="hidden"><image href="${imageUrl('dance')}" width="1536" height="1024"/></svg>`;
  }
  window.isleDanced = () => svg('0 0 762 508', 'draw p56-still', poses[3], pose(3));

  const blossoms = [
    {
      n: 10,
      petal: 'M-3 -5C-8 -19 -3 -28 1 -26C6 -25 7 -17 3 -5Z',
      shade: '#fffcf0',
      ink: '#9f7140',
      center: '#f5b636',
    },
    {
      n: 5,
      petal: 'M-5 -2Q-17 -16 -7 -23Q-2 -26 0 -21Q5 -28 11 -19Q15 -12 4 -2Z',
      shade: '#e98166',
      ink: '#994532',
      center: '#ffdd7f',
    },
    { n: 8, petal: 'M-2 -3Q-11 -16 0 -27Q10 -18 3 -3Z', shade: '#f8cd65', ink: '#a7642e', center: '#a76637' },
    {
      n: 6,
      petal: 'M-4 -3Q-14 -17 -4 -23Q6 -29 10 -17Q11 -9 3 -3Z',
      shade: '#9abed0',
      ink: '#4b6e87',
      center: '#ffedbc',
    },
    { n: 4, petal: 'M-4 -2Q-23 -26 0 -26Q22 -26 4 -2Z', shade: '#c9a5ce', ink: '#845b81', center: '#fbce79' },
    { n: 12, petal: 'M-2 -4Q-6 -19 0 -26Q6 -19 2 -4Z', shade: '#f5b69b', ink: '#ae5840', center: '#a34736' },
  ];
  function flower(type) {
    const { n, petal, shade, ink, center } = blossoms[type];
    return (
      '<g stroke-width="1.05" stroke="' +
      ink +
      '" fill="' +
      shade +
      '">' +
      repeat(n, (k) =>
        rotate((k * 360) / n, `<path d="${petal}"/><path d="M.5 -6L-.2 -15" stroke-opacity=".4"/>`)
      ) +
      `<circle r="7.4" fill="${center}"/><path d="M-4-2h.5M2-4l1 1M0 1v1M-3 4h1M4 2h.6" stroke-width="1.4"/></g>`
    );
  }
  const leaf = `<path d="M-8 1Q-2 -10 9 -4Q6 6 -8 1Z" fill="#97a267" stroke="#687342" stroke-width=".9"/>
    <path d="M-10 1L3 -2" stroke="#687342" stroke-width=".7"/>`;
  const radius = 139,
    paperTint = '#f8ebce';
  // Both halves use a single ring of flowers. The opaque outer edge
  // overlaps the inner one just enough to hide antialiasing at the seam.
  const flowers = [0, 1, 2, 4, 3, 5].map((type, i) => rotate(i * 60, at(0, -radius, flower(type)))).join('');
  function wreath(id, outer) {
    const rim = outer ? `<circle r="${radius + 3}" fill="${paperTint}"/>` : '';
    const vine = outer
      ? at(0, -radius - 11, rotate(18, leaf) + at(13, -3, rotate(-28, leaf)))
      : at(0, -radius + 11, rotate(146, leaf) + at(-15, -4, rotate(210, leaf)));
    const leaves = repeat(6, (i) => rotate(i * 60 + 30, vine));
    return `<g clip-path="url(#${id}-${outer ? 'out' : 'in'})">${rim}<use href="#${id}-flowers"/>${leaves}</g>`;
  }
  const arrow = (dir) =>
    action(
      dir > 0 ? 'spin-r' : 'spin-l',
      dir > 0 ? '꽃을 시계 방향으로 돌리기' : '꽃을 반시계 방향으로 돌리기',
      at(
        180 + dir * 147,
        303,
        `<g transform="scale(${dir} 1)">
      <circle r="31" fill="#fff" fill-opacity="0"/>
      <g class="p56-cue">
        <path d="M-22 -5C-20 -27 15 -29 22 -6C30 24 -13 35 -22 9Q-24 4 -22 -5Z" fill="#fceccd" stroke="#ab7342" stroke-width="1.3"/>
        <path d="M-12 3C-9 -11 10 -12 12 5M4 2L12 7L16 -2" fill="none" stroke="#91452d" stroke-width="3.4"/>
      </g>
    </g>`
      )
    );
  function centre(id, round, crossing) {
    // The same frame includes the outstretched hand and both shoes for
    // every dance pose, so a turn never cuts across the dancers.
    const scene = (n) => `<g transform="scale(.321) translate(-392 -254)">${pose(n)}</g>`;
    const image = round === 0 ? 0 : round === 1 ? 2 : 3;
    const art =
      scene(image) +
      (crossing ? `<g class="p56-dissolve">${scene(crossing > 0 ? (round === 2 ? 2 : 0) : 2)}</g>` : '');
    return `<rect x="-105" y="-86" width="210" height="172" rx="50" fill="#fffbeb" stroke="#bb8b55" stroke-width="1.2"/>
      <g clip-path="url(#${id}-portrait)">${art}</g>`;
  }
  const turnAngle = (n) => 'rotate(' + n * 60 + 'deg)';
  function danceCard(now, move) {
    const id = 'p56-' + ++serial;
    const done = now.round === 2,
      crossing = move.crossing;
    const going = crossing > 0,
      firstWin = going && !done;
    const target = firstWin ? 0 : now.angle;
    const start = turnAngle(target - move.delta);
    const style = `--p56-from:${start};--p56-to:${turnAngle(target)};--p56-rest:${turnAngle(now.angle)}`;
    const defs = `<defs>
      <g id="${id}-flowers">${flowers}</g>
      <clipPath id="${id}-portrait"><rect x="-100" y="-81" width="200" height="162" rx="45"/></clipPath>
      <clipPath id="${id}-in"><circle r="${radius + 1.5}"/></clipPath>
      <clipPath id="${id}-out"><path clip-rule="evenodd" d="M-176 -176h352v352h-352Z M0 -${radius}a${radius} ${radius} 0 1 0 0 ${2 * radius}a${radius} ${radius} 0 1 0 0 -${2 * radius}Z"/></clipPath>
    </defs>`;
    const stage = centre(id, now.round, crossing);
    const wreathArt = `<circle r="169" fill="${paperTint}" stroke="#bf9455" stroke-width="1.4"/>
      <circle r="${radius - 1}" fill="none" stroke="#ae9167" stroke-opacity=".47" stroke-width="1" stroke-dasharray="2 5"/>
      <circle r="151" fill="none" stroke="#7b8346" stroke-width="1.3"/>
      <circle r="127" fill="none" stroke="#7b8346" stroke-width="1.4"/>
      ${stage}
      ${wreath(id, false)}
      <g class="p56-wheel${move.delta || going ? ' p56-turn' : ''}${firstWin ? ' p56-next-ring' : ''}">${wreath(id, true)}</g>`;
    const handle = done
      ? ''
      : `<circle class="p56-drag" fill="none" r="${radius}" stroke="transparent" stroke-width="67"/>`;
    const progress = repeat(2, (i) =>
      at(
        167 + i * 26,
        356,
        i < now.round
          ? `<g class="${going && i === now.round - 1 ? 'p56-beat' : ''}">${heart}</g>`
          : `<circle r="6.8" fill="#f4e6cd" stroke="#b49065" stroke-width="1.1"/>`
      )
    );
    const controls = `<g class="p56-arrows">${arrow(-1) + arrow(1)}</g>`;
    const phase = done ? ' p56-finished' : firstWin ? ' p56-matched' : crossing < 0 ? ' p56-undo' : '';
    return svg(
      '0 0 360 368',
      'p56-stage' + phase,
      done ? poses[3] : '꽃잎이 한 송이가 되도록 바깥 꽃띠 돌리기',
      defs + `<g style="${style}">` + at(180, 173, wreathArt + handle) + controls + progress + '</g>'
    );
  }

  function dance() {
    const history = [{ round: 0, angle: -2 }];
    let now = history[0],
      move = { delta: 0, crossing: 0 },
      dragged = 0;
    const limit = (n) =>
      Math.min(
        Math.ceil(now.angle / 6) * 6 - now.angle,
        Math.max(Math.floor(now.angle / 6) * 6 - now.angle, n)
      );
    function act(id) {
      const prev = now;
      let delta = 0;
      if (id === 'undo') {
        if (history.length > 1) history.pop();
        now = history[history.length - 1];
        delta = now.angle - prev.angle;
        if (Math.abs(delta) > 3) delta -= Math.sign(delta) * 6;
      } else {
        const match = /^spin-(-?\d+)$/.exec(id);
        delta = limit(match ? Number(match[1]) : id === 'spin-r' ? 1 : id === 'spin-l' ? -1 : 0);
        if (delta) {
          const angle = prev.angle + delta;
          const matched = angle % 6 === 0;
          now = { angle: matched && prev.round === 0 ? 3 : angle, round: prev.round + Number(matched) };
          history.push(now);
        }
      }
      move = { delta: delta - dragged, crossing: now.round - prev.round };
      dragged = 0;
    }
    // Wait for the actual CSS timelines, including their delays. A cancelled
    // animation (leaving the scene, changing motion preferences) also settles.
    async function awaitMotion(section) {
      const stage = section.querySelector('.p56-stage');
      if (!stage?.getAnimations) return;
      stage.classList.add('p56-moving');
      const motions = stage
        .getAnimations({ subtree: true })
        .filter((a) => a.animationName?.startsWith('p56-'));
      await Promise.allSettled(motions.map((a) => a.finished));
      stage.classList.remove('p56-moving');
    }
    function draw() {
      const moving = move.delta || move.crossing;
      return {
        picture: danceCard(now, move),
        done: now.round === 2,
        linger: 1200,
        awaitMotion: moving ? awaitMotion : null,
      };
    }
    function bind(el, play) {
      const target = el.querySelector('.p56-drag');
      if (!target) return;
      const wheel = el.querySelector('.p56-wheel');
      let gesture;
      target.onpointerdown = (e) => {
        if (gesture || !e.isPrimary || e.button !== 0) return;
        gesture = new AbortController();
        const { signal } = gesture;
        const rect = target.getBoundingClientRect();
        const dx = (ev) => ev.clientX - rect.left - rect.width / 2;
        const bearing = (ev) => Math.atan2(ev.clientY - rect.top - rect.height / 2, dx(ev));
        let angle = bearing(e),
          total = 0;
        target.setPointerCapture(e.pointerId);
        wheel.style.animation = 'none';
        function rotateWheel(ev) {
          if (ev.pointerId !== e.pointerId) return;
          const next = bearing(ev),
            a = next - angle;
          total += (Math.atan2(Math.sin(a), Math.cos(a)) * 3) / Math.PI;
          angle = next;
          dragged = limit(total);
          wheel.style.transform = turnAngle(now.angle + dragged);
        }
        function finish(ev) {
          if (ev.pointerId !== e.pointerId) return;
          gesture.abort();
          gesture = null;
          const clicks = Math.abs(total) < 0.08 ? Math.sign(dx(e)) : Math.round(dragged);
          play('spin-' + (ev.type === 'pointerup' ? clicks : 0));
        }
        target.addEventListener('pointermove', rotateWheel, { signal });
        target.addEventListener('pointerup', finish, { signal });
        target.addEventListener('pointercancel', finish, { signal });
        target.addEventListener('lostpointercapture', finish, { signal });
      };
      return () => {
        target.onpointerdown = null;
        gesture?.abort();
      };
    }
    return { act, draw, bind };
  }
  games[4] = town;
  games[5] = dance;
})();
