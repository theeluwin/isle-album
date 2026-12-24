// The same album appears in two shots. Measurements for masks are in the
// coordinates of each source illustration. Paper, binding and mounts share
// a local 400 × 150 coordinate system, independent of the camera position.
window.openAlbumArt = (() => {
  'use strict';
  const shots = {
    table: {
      origin: [236, 303],
      paperCenter: [448.5, 384.5],
      scale: 0.77,
      cloth: '#fdedd5',
      wall: '#fce2c4',
      visible: 'M234 300H643V436Q613 438 613 454L615 464V481H244L247 460Q263 442 236 435Z',
      figure:
        'M415 352Q414 341 425 337Q431 326 447 326Q457 320 470 328Q483 328 487 342Q494 351 487 360Q487 365 481 369L492 369Q505 370 504 381Q504 392 491 393L474 395Q477 403 473 407Q478 417 471 424Q478 431 474 439Q469 447 452 445Q444 445 440 438Q434 446 418 443Q402 442 404 432Q405 424 414 420Q409 412 416 403L418 393L404 390Q391 388 392 377Q394 363 408 364L422 365Q415 362 415 352Z',
    },
    laughter: {
      origin: [218, 313],
      paperCenter: [419.5, 393],
      scale: 0.83,
      cloth: '#fde8ca',
      wall: '#fbe1c3',
      visible: 'M212 302H628V446Q595 451 599 466L603 476V488H244L248 469Q258 450 216 445Z',
      figure:
        'M384 363Q383 353 393 347Q397 337 412 338Q425 331 434 339Q447 338 450 349Q461 358 454 366Q454 372 449 376L462 376Q474 377 474 388Q474 399 447 402L448 411Q454 422 448 429Q458 435 455 443Q451 452 434 450Q423 450 419 443Q414 451 397 450Q382 449 382 439Q382 432 390 428Q386 422 390 412L391 402Q364 401 365 387Q365 376 377 376L392 376Q384 371 384 363Z',
    },
  };
  let serial = 0;
  function mount(url, x, angle) {
    return `<g transform="translate(${x} 77) rotate(${angle}) scale(.945)" stroke-width="1.25">
   <rect x="-45" y="-29" width="90" height="62" rx="1.5" fill="#aa6435" opacity=".19" stroke="none"/>
   <rect x="-45" y="-31" width="90" height="62" rx="1.5" fill="#fff8e9" stroke="#af7b4d"/>
   <image x="-39" y="-26" width="78" height="52" href="${url}"/>
   <rect x="-39" y="-26" width="78" height="52" fill="none" stroke="#734529" stroke-opacity=".58"/>
  </g>`;
  }
  // Reuse the original paper figure. Only the part beyond the exposed
  // edge of the page block can be seen from the window side of the desk.
  window.closedAlbumArt = (background, doll, alt) => {
    const id = 'bookmark' + ++serial,
      figure = shots.table.figure;
    return (
      '<svg class="windowView" role="img" aria-label="' +
      alt +
      '" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMax slice">' +
      '<defs><clipPath id="' +
      id +
      '"><path d="' +
      figure +
      '"/></clipPath>' +
      '<clipPath id="' +
      id +
      'Edge"><path d="M1171 749L1097 923H1240V749Z"/></clipPath></defs>' +
      '<image href="' +
      background +
      '" width="1536" height="1024"/>' +
      // Match the gold title to the plane of the cover within its ruled border.
      '<text class="albumLettering" text-anchor="middle" dominant-baseline="central" transform="matrix(1 .046 -.46 .68 933 795)" font-size="40" fill="#ffde9a" stroke="#f8d693" stroke-width=".6">' +
      title +
      '</text>' +
      '<g clip-path="url(#' +
      id +
      'Edge)"><g transform="matrix(-.315 .84 -.875 -.12 1116 865) translate(-448 -405)">' +
      '<path d="' +
      figure +
      '" transform="translate(8 -4)" fill="#844d29" fill-opacity=".22"/>' +
      '<image href="' +
      doll +
      '" width="756" height="504" clip-path="url(#' +
      id +
      ')"/>' +
      '<path d="' +
      figure +
      '" fill="none" stroke="#512d14" stroke-width="3.3"/></g></g></svg>'
    );
  };
  return function openAlbumArt(id, background, source) {
    const {
      origin: [x, y],
      paperCenter: [cx, cy],
      scale,
      cloth,
      wall,
      visible,
      figure,
    } = shots[id];
    const key = 'openAlbum' + ++serial;
    return `<defs>
   <clipPath id="${key}Edge"><path d="${visible}"/></clipPath>
   <clipPath id="${key}Figure"><path d="${figure}"/></clipPath>
   <linearGradient id="${key}Leaf">
    <stop stop-color="#fde7c4"/><stop offset=".35" stop-color="#ffedce"/>
    <stop offset=".46" stop-color="#fce4bf"/><stop offset=".50" stop-color="#e5ba8a"/>
    <stop offset=".54" stop-color="#fce4bf"/><stop offset=".65" stop-color="#ffedce"/>
    <stop offset="1" stop-color="#fde7c4"/>
   </linearGradient>
  </defs>
  ${id === 'laughter' ? '<path fill="#fff1c1" d="M348 191.5A21.8 21.8 0 1 1 366 191.5Z"/>' : ''}
  <g clip-path="url(#${key}Edge)">
   <g transform="translate(${x} ${y})" stroke-linejoin="round" stroke-linecap="round">
    <path fill="${cloth}" d="M12 145H390V167H12Z"/>
    <path fill="${wall}" d="M179 20H248V48H179Z"/>
    <g stroke="#512d14" stroke-width="2.6">
     <path fill="#995736" d="M1 133L63 42Q150 9 200 36Q258 9 362 39L400 134V159L216 160Q200 166 184 160L1 158Z"/>
     <path fill="#f2ce9e" d="M1 132L58 48L200 55L350 47L400 133V151Q277 145 208 154Q200 158 192 154Q123 144 1 151Z"/>
     <path fill="none" stroke="#9c6033" stroke-width="1.55" d="M3 141Q134 110 196 152M4 146Q135 124 191 153M397 141Q268 110 204 152M396 146Q267 124 209 153"/>
     <path fill="url(#${key}Leaf)" d="M1 134L63 41C119 19 169 11 200 37C233 11 294 17 362 38L400 134C332 112 239 117 200 152C161 117 68 112 1 134Z"/>
     <path fill="none" stroke="#93592c" stroke-width="1.5" d="M200 37V151"/>
    </g>
    ${mount(source(0), 106, -6)}${mount(source(5), 294, 6)}
    <g transform="translate(200 88) scale(${scale}) translate(${-cx} ${-cy})">
     <path transform="translate(.7 3)" d="${figure}" fill="#8a4e26" opacity=".21"/>
     <image width="756" height="504" href="${background}" clip-path="url(#${key}Figure)"/>
     <path d="${figure}" fill="none" stroke="#5e3419" stroke-width="1.9"/>
    </g>
   </g>
  </g>`;
  };
})();
