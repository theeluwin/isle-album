// The same 3:2 print at every scale, with the drawing's hands in front.
// Placement is [chapter index, centre x, centre y, image width, rotation].
// Original scene coordinates keep the silhouettes independent of viewport size.
window.albumLayers = (() => {
  'use strict';
  const album = { size: [756, 504], album: true, prints: [[0], [5]] };
  const scenes = {
    table: album,
    laughter: album,
    mail: {
      size: [756, 504],
      prints: [[0, 296.7, 264, 299, -6.9]],
      envelope: true,
      opening: 'M117 140L447 108L468 243L370 346H212L120 257Z',
    },
    jamie: {
      size: [756, 504],
      prints: [
        [3, 304, 411, 100, 6],
        [1, 192, 388, 100, -4],
        [5, 438, 425, 100, -8],
        [0, 315, 228.5, 155, -11],
      ],
      desk: [
        261,
        465,
        106,
        36,
        'M119 433L134 350L238 342L248 363L261 357L374 367V391L494 376L536 451L494 466L383 481L366 424L360 466L213 449L225 426Z',
      ],
      front:
        'M219 275C237 253 266 254 268 269Q280 270 277 282Q284 288 278 294L275 308L234 312Z M421 245Q404 238 390 246Q378 250 385 261Q379 266 386 276Q376 282 389 288L410 306L429 277Z',
    },
    classroom: {
      size: [900, 600],
      prints: [
        [2, 183, 532, 146, -2],
        [0, 418, 531, 146, -1],
        [5, 655, 534, 146, 1.5],
      ],
      desk: [
        803,
        524,
        94,
        73,
        'M58 598L87 480L267 471L296 568L317 455H502L523 521L524 480L650 486L745 488L810 598Z',
      ],
      front:
        'M205 442L322 428Q349 424 360 450Q384 510 375 510Q364 514 350 494Q341 502 331 497Q322 505 312 500Q288 506 271 464L205 470Z M593 434L754 421L752 488C715 478 720 495 668 475C655 472 630 494 624 475Q609 478 608 467Z',
    },
    'me-too': {
      size: [762, 508],
      prints: [[0, 573, 177, 213, -5]],
      front: 'M559 289Q553 268 570 257C563 233 603 228 625 248Q644 264 634 288Z',
    },
  };
  let serial = 0;
  function print([index, x, y, width, angle], source, envelope) {
    // A single uniform scale governs image, mat, border and shadow together.
    return (
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') rotate(' +
      angle +
      ') scale(' +
      width / 300 +
      ')">' +
      (envelope
        ? ''
        : '<rect x="-171" y="-119" width="344" height="246" rx="6" fill="#6f3619" opacity=".19"/>' +
          '<rect x="-172" y="-123" width="344" height="246" rx="6" fill="#ffeed6" stroke="#643318" stroke-width="4"/>') +
      '<image x="-150" y="-100" width="300" height="200" preserveAspectRatio="xMidYMid slice" href="' +
      source(index) +
      '"/>' +
      '<rect x="-150" y="-100" width="300" height="200" fill="none" stroke="#774528" stroke-width="2"/></g>'
    );
  }
  function mounted(scene, background, source, w, h) {
    const key = 'print' + ++serial;
    const drawing = '<image href="' + background + '" width="' + w + '" height="' + h + '"/>';
    let under = '',
      over = '';
    // Continue the table grain under relocated prints using an empty area
    // of that very same desk. Restore the original fingers above the paper.
    if (scene.desk) {
      const [x, y, tw, th, path] = scene.desk;
      under =
        '<defs><pattern id="' +
        key +
        'Desk" width="' +
        tw +
        '" height="' +
        th +
        '" patternUnits="userSpaceOnUse" viewBox="' +
        [x, y, tw, th].join(' ') +
        '">' +
        drawing +
        '</pattern></defs>' +
        '<path fill="url(#' +
        key +
        'Desk)" d="' +
        path +
        '"/>';
    }
    if (scene.front)
      over =
        '<defs><clipPath id="' +
        key +
        'Hand"><path d="' +
        scene.front +
        '"/></clipPath></defs><g clip-path="url(#' +
        key +
        'Hand)">' +
        drawing +
        '</g>';
    const paper = scene.prints.map((p) => print(p, source, scene.envelope)).join('');
    if (scene.opening)
      return (
        '<defs><clipPath id="' +
        key +
        'Flap"><path d="' +
        scene.opening +
        '"/></clipPath></defs><g clip-path="url(#' +
        key +
        'Flap)">' +
        paper +
        '</g>'
      );
    return under + paper + over;
  }
  return {
    dependencies(id) {
      return scenes[id]?.prints.map(([i]) => i) || [];
    },
    draw(id, background, source, label) {
      const scene = scenes[id];
      if (!scene) return '';
      const [w, h] = scene.size;
      return (
        '<svg class="draw" role="img" aria-label="' +
        label +
        '" viewBox="0 0 ' +
        w +
        ' ' +
        h +
        '">' +
        '<image href="' +
        background +
        '" width="' +
        w +
        '" height="' +
        h +
        '"/>' +
        (scene.album
          ? window.openAlbumArt(id, background, source)
          : mounted(scene, background, source, w, h)) +
        '</svg>'
      );
    },
  };
})();
