// The body of Veronica's camera hides the base of its short lens.
// Keep the painted fingers in front, in the original drawing's coordinates.
window.festivalCamera = (() => {
  let serial = 0;
  return (src, alt) => {
    const mask = 'cameraGrip' + ++serial;
    const grip =
      'M252.5 468C256 455 259.6 451 259.4 435.6C259.4 426 268.8 426.4 272.5 433Q276.2 438.8 274.9 465.7Q283.4 463.8 300 444.4C306.9 438.5 313.7 446.6 307.8 459.5Q315 459.5 315.6 469';
    return `<svg class="draw" viewBox="0 0 1080 720" role="img" aria-label="${alt}">
   <image href="${src}" width="1080" height="720"/>
   <defs><clipPath id="${mask}"><path d="${grip}L320 482H341V391H239V483H249Z"/></clipPath></defs>
   <g stroke="#341c0c" stroke-linecap="round" stroke-linejoin="round">
    <g clip-path="url(#${mask})">
     <path d="M312 418L327 415Q334 416 335 434Q336 452 329 455L311 459Z" fill="#6d5749" stroke-width="2.6"/>
     <path d="M325 415Q332 416 333 434Q334 451 327 456L331 455Q337 452 336 434Q335 415 329 414Z" fill="#f5e2cc" stroke-width="1.9"/>
     <path d="M319 417C326 420 328 449 321 457M322 416C329 419 331 448 324 456" fill="none" stroke-width="1.5"/>
     <path d="M249 406L264 403Q280 402.5 314 403.4Q320 403.4 320 409L322 463Q322 468 318 468L302 471L251 468Q248 468 248 464L245 411Q245 407 249 406Z" fill="#d6bfa5" stroke-width="2.5"/>
     <path d="M250 406L298 407Q304 407 304 412L306 467Q306 471 301 471L251 469Q248 469 248 465L245 412Q245 406 250 406Z" fill="#f2e3d3" stroke-width="2.2"/>
     <path d="M247 420L304 421L320 417L321 461L306 465L249 463Z" fill="#716158" stroke-width="1.5"/>
     <path d="M304 420L320 417L321 461L306 465Z" fill="#57473f" stroke-width="1.5"/>
     <path d="M302 408L317 405" stroke-width="1.3"/>
     <rect x="250" y="410" width="13.5" height="7" rx="1.8" fill="#53453c" stroke-width="1.6"/>
     <path d="M253 414L255 412" stroke="#dfccbb" stroke-width="1.6"/>
     <circle cx="294" cy="414" r="2.5" fill="#a58d73" stroke-width="1.5"/>
    </g>
    <path d="${grip}" fill="none" stroke-width="2.55"/>
   </g>
  </svg>`;
  };
})();
