// Speaker portraits are independent of the dialogue and stay with their names.
window.faces = (() => {
  const p = (d, f = 'none', w = 1.5) => '<path d="' + d + '" fill="' + f + '" stroke-width="' + w + '"/>';
  const c = (x, y, r, f = 'none', w = 1.5) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke-width="' + w + '"/>';
  const ink = '#42362e',
    cream = '#fff8df',
    ocean = '#405975';
  const glasses = c(22, 35, 6.3) + c(40, 35, 6.3) + p('M28 35Q31 33 34 35M12 32L16 34M46 34L50 32');
  const hat =
    p('M12 24Q17 0 34 6Q47 6 50 24Z', '#ebca7a') +
    p('M14 16Q31 11 49 17L50 23L12 25Z', '#bd513d') +
    p('M13 26C-22 22 20 13 42 19Q79 26 51 28Q35 25 13 26Z', '#f3d681');
  const knit =
    p('M12 22Q10 6 31 5T52 22L48 26L13 27Z', ocean) +
    p('M10 26L10 20Q29 13 53 21L52 27Q32 20 10 26Z', '#435574') +
    p('M17 19L18 24M26 18V22M36 18L35 22M45 19L43 24', '#63718d', 1);
  const cap =
    p('M12 25C-3 17 20 7 25 6C45 -3 64 9 50 25Z', '#638ab1') +
    p('M12 25C12 15 43 16 51 23Q49 31 12 25Z', '#33485d') +
    c(33, 14, 3, '#efc972');
  const beard = p(
    'M14 34Q19 43 31 40Q41 43 48 34Q55 46 48 51Q48 61 39 59Q28 67 22 59Q12 59 14 52Q6 47 14 34Z',
    '#624131'
  );
  const bun = c(25, 11, 10, '#c56c40') + p('M19 14Q18 7 26 6M24 15Q23 9 32 8');
  const curly =
    'M12 35Q4 31 9 25Q4 19 12 16Q12 7 20 11Q26 2 33 9Q42 3 45 13Q58 13 52 20Q58 25 50 34L46 29Q40 31 39 24Q33 31 27 24Q20 30 17 25Z';
  const wave =
    'M13 38Q-2 32 10 20Q7 10 25 10Q38 1 48 13Q60 16 53 33L48 39Q48 25 40 21Q21 31 25 20Q21 29 13 31Z';
  const bob =
    'M11 46Q3 19 15 15Q27 1 42 12Q56 15 53 44Q53 47 47 50L46 29L39 29L37 24L36 29L19 29L15 22L16 42L15 47Z';
  const curls = 'M14 32Q4 30 9 21Q8 12 18 14Q21 5 30 11C39 2 53 13 50 22L50 30Q39 27 35 18Q25 29 16 28Z';
  const long = 'M13 34C5 15 19 7 28 10C46 1 58 24 50 33C48 29 46 27 40 26Q30 24 26 17Q24 25 15 28Z';
  const specs = {
    노인: ['#f2e6d2', '#cc984a', wave, '', p('M15 41l4 -1M43 40l4 1M25 49Q32 52 38 49', '#f2e6d2', 0.8)],
    연구자: ['#725039', '#8f9f82', curly, '', glasses],
    나: ['#6a4633', '#eac35f', bob, hat, ''],
    편지: ['#674331', '#c4654e', curly, '', ''],
    마리: ['#c76a43', '#92a07a', curls, '', p('M13 31Q8 19 19 14M20 21Q24 15 33 14', '#c76a43', 1.1)],
    요한: ['#644632', '#5f7993', curly, knit, beard],
    테오: ['#936748', '#88956a', wave, '', glasses],
    안나: ['#c6bdc2', '#4a617c', wave, '', p('M13 29Q9 19 24 14M42 15Q50 20 51 29', 'none', 0.9)],
    루카: ['#eac575', '#698baa', curly, cap, ''],
    엘라: [
      '#814554',
      '#c4634b',
      long,
      '',
      p('M28 15Q34 23 45 23M10 42Q5 56 13 59M51 38Q62 53 52 59', 'none', 1),
    ],
  };
  return (n) => {
    if (!specs[n]) return '';
    const [hair, shirt, style, top, f] = specs[n],
      back = ['엘라', '나', '안나', '노인'].includes(n);
    return (
      '<svg class="cameo" aria-hidden="true" viewBox="0 0 64 66" stroke="' +
      ink +
      '" stroke-linejoin="round" stroke-linecap="round">' +
      (n === '엘라'
        ? p('M11 24Q9 34 6 42C-4 62 13 67 25 58Q39 58 51 63Q68 60 58 40L51 23Z', hair)
        : back
          ? p('M14 23Q-2 36 7 47Q3 60 29 54Q60 62 54 45Q61 38 46 17Z', hair)
          : '') +
      p('M12 61Q13 50 31 49Q48 50 51 61', shirt) +
      p(
        'M14 31Q6 30 11 38Q12 40 15 39C16 58 45 58 48 39Q55 41 53 33Q52 30 48 31C47 5 14 6 14 31Z',
        '#f9d9b7'
      ) +
      (n === '마리' ? bun : '') +
      p(style, hair) +
      top +
      c(23, 35, 2.1, '#322a27', 0) +
      c(39, 35, 2.1, '#322a27', 0) +
      p('M31 36l-1 3h2', 'none', 1.1) +
      f +
      p('M26 44Q31 49 36 44', 'none', 1.7) +
      (n === '요한' ? p('M27 44Q31 49 36 44', cream) : '') +
      '</svg>'
    );
  };
})();
