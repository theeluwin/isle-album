(() => {
  'use strict';
  const snaps = book.map((chapter) => chapter.photo);
  const desc = {
    classroom: '육지 학교에서 선생님과 함께 베로니카가 보내온 사진을 보는 제이미',
    'me-too': '빵집 사진을 들어 보이며 자기 줄무늬 셔츠를 가리키는 제이미',
    father: '두 손으로 아버지의 카메라를 건네받는 어린 베로니카',
    laughter: '노을이 비치는 창가에서 사진첩을 앞에 두고 함께 웃는 베로니카와 연구자',
    lastTalk: '노을 진 바다를 등지고 서로를 바라보며 미소 짓는 베로니카와 연구자',
    table: '찻잔 두 개와 펼친 사진첩 위의 종이 제이미를 마주한 베로니카와 연구자',
    friends: '카메라를 나눠 든 어린 베로니카와 줄무늬 옷을 입은 제이미',
    '7-1': '섬으로 온 파란 봉투',
    '1-1': '봉투 속에서 나온 종이 제이미',
    '1-2': '베로니카가 종이 제이미를 들고 마을을 바라본다.',
    '2-0': '빵집에서 나란히 앉은 남매 마리와 요한',
    'at-bakery': '종이 제이미를 들고 있는 마리와 옆에서 바라보는 요한',
    '2-1': '복숭아나무 위에서 망을 보는 어린 요한과 마리',
    'p12-bakery': '빈 접시 앞에 나란히 앉은 마리, 제이미, 요한',
    'p12-pies': '마리 앞에 복숭아 파이, 종이 제이미 앞에 설탕꽃 파이, 요한 앞에 밤 파이가 놓였다.',
    '2-2': '선착장의 요한과 주황색 고양이 멸치',
    '7-3': '요한의 두 손에 쏙 들어가는 어린 멸치',
    '2-3': '난간의 멸치에게 카메라를 겨누는 베로니카',
    'p12-catch':
      '하품하는 멸치의 입에 멀리 떠 있는 요한의 배가 쏙 들어간 듯 보인다. 제이미는 멸치 등에 올라탔다.',
    '3-0': '목공소의 테오와 세 전구',
    '3-1': '서랍에 담긴 무지개 그림',
    '7-2': '나무 받침 위에 서 있는 종이 제이미',
    '5-2': '테오와 나무 받침 위의 제이미가 창가의 할머니에게 보여 드린 무지개',
    '6-2': '노란불을 켜고 창가에서 손을 흔드는 할머니',
    '3-2': '별이 뜨는 다락방의 안나와 베로니카',
    '3-3': '등대 앞 젊은 안나와 테오',
    cushion: '제이미를 방석에 앉히는 안나',
    opposite: '작년 여름 서로 반대쪽에 누워 별을 보던 두 친구',
    '5-3': '손잡이가 긴 우산을 닮은 별들 아래 제이미를 들어 올린 안나',
    '4-0': '우체국 책상에서 편지를 쓰는 루카',
    '4-1': '어린 루카와 엘라가 함께 섬을 그리는 모습',
    'p56-fold': '멀리 떨어져 손을 뻗는 두 아이와 양 끝의 꽃밭',
    '6-0': '우편배달부 모자와 가방을 갖춘 제이미와 루카',
    deliver: '베로니카의 손바닥 위에서 편지를 내미는 제이미',
    '4-2': '재봉틀 앞에서 편지를 읽는 엘라',
    '4-3': '서랍에 나란히 놓인 흰 꽃과 편지',
    shoes: '엘라가 내려다본 구두. 왼쪽 빨간 구두 한가운데 흰 데이지가 달려 있다.',
    pocket: '루카의 주머니에 종이 제이미를 넣어 주는 엘라',
    '7-0': '축제 광장에서 인사를 나누는 엘라와 루카',
    step: '루카의 갈색 구두 끝이 엘라의 왼쪽 구두에 달린 꽃에 살짝 닿는다.',
    '6-1': '활짝 웃는 엘라와 윗주머니에 제이미를 꽂은 루카',
    mail: '파란 봉투에 넣은 사진들. 맨 앞에는 빵집에서 찍은 세 사람이 보인다.',
    jamie: '육지에서 빵집 사진을 받아 보고 웃는 제이미',
    reply: '제이미가 색연필로 그린 카메라를 든 베로니카',
    dusk: '종이 제이미를 책갈피로 끼운 사진첩과 노을 지는 섬을 바라보는 베로니카',
    cover: '바닷가에서 종이 제이미를 들어 올린 밀짚모자 소녀',
  };
  const drawings = {
    dusk: () => window.closedAlbumArt(url('dusk'), url('table'), desc.dusk),
    '7-0': () => window.festivalCamera(url('7-0'), desc['7-0']),
    boat: () => window.starBoat(),
    folded: () => window.isleFolded(),
    danced: () => window.isleDanced(),
    sixPrints: () =>
      '<div class="sixPrints">' +
      snaps.map((id, i) => '<span style="--n:' + i + '">' + image(id) + '</span>').join('') +
      '</div>',
  };

  const { url } = AlbumAssets;
  const layers = window.albumLayers;
  const photoUrl = (i) => url(snaps[i]);
  const lowRes = (id) => window.albumSoft[id];
  const cover = () => (matchMedia('(max-aspect-ratio:4/5)').matches ? 'portrait' : 'cover');
  const puzzleArt = [
    ['p12-bakery', 'p12-pieces'],
    ['p12-bay', 'p12-rail', 'p12-pieces'],
    ['p34-garden'],
    ['p34-night'],
    ['p56-fold'],
    ['p56-dance'],
  ];
  const composites = {
    folded: ['p56-fold'],
    danced: ['p56-dance'],
    boat: ['p34-night'],
    news: ['4-1'],
    sixPrints: snaps,
    dusk: ['dusk', 'table'],
  };
  function dependencies(id) {
    return composites[id] || [id, ...layers.dependencies(id).map((n) => snaps[n])];
  }
  function required(s, i, artId) {
    switch (s) {
      case 'title':
        return [cover()];
      case 'credits':
        return composites.dusk;
      case 'puzzle':
        return puzzleArt[i];
      case 'letter':
        return []; // The envelope uses its inline, blurred preview.
      case 'photo':
      case 'interview':
      case 'recall':
        return [snaps[i]];
      default:
        return dependencies(artId || book[i].pic);
    }
  }
  function pending(s, i, artId) {
    return AlbumAssets.pending(required(s, i, artId));
  }
  function init() {
    return Promise.all([AlbumAssets.fontReady(), pending('title')]);
  }
  // No full-resolution preload of the entire island. Look through consecutive
  // lines with the same illustration to find the next two distinct paintings.
  function anticipate(s, i, b, lines, artId) {
    const next = new Set();
    const add = (ids) => ids.forEach((id) => next.add(id));
    if (s === 'title') {
      add(dependencies('table'));
      const mark = AlbumProgress.resume();
      if (mark) add(required(mark.s, mark.i, AlbumProgress.linesFor(mark.s, mark.i)?.[mark.b]?.[2]));
      add(AlbumProgress.cleared().map((n) => snaps[n]));
      if (AlbumProgress.hasReply) add(['reply']);
      add(['friends']);
    } else if (s === 'letter') add(['1-1', '1-2']);
    else if (s === 'explore') add(dependencies(book[i].talk[0][2] || book[i].pic));
    else if (s === 'puzzle') add([...dependencies(book[i].end[0][2]), snaps[i]]);
    else if (s === 'photo') add(book[i + 1] ? [book[i + 1].pic] : ['mail', 'jamie']);
    else if (s === 'interview' || s === 'recall') add(snaps[i + 1] ? [snaps[i + 1]] : dependencies('table'));
    else if (s === 'credits') add([cover(), ...snaps, 'reply']);
    else if (lines) {
      const seen = new Set([artId || book[i].pic]);
      for (let n = b + 1; n < lines.length && seen.size < 3; n++) {
        const id = lines[n][2] || book[i].pic;
        if (!seen.has(id)) {
          seen.add(id);
          add(dependencies(id));
        }
      }
      if (seen.size < 3) {
        if (s === 'intro') add(['1-1']);
        if (s === 'doll') add([book[0].pic]);
        if (s === 'talk') add(puzzleArt[i]);
        if (s === 'ending') add([snaps[i]]);
        if (s === 'after') add([snaps[0]]);
        if (s === 'goodbye') add(composites.dusk);
      }
    }
    AlbumAssets.anticipate(next);
  }
  function image(id, soft = false) {
    if (!soft && drawings[id]) return drawings[id]();
    if (!soft && layers.dependencies(id).length) return layers.draw(id, url(id), photoUrl, desc[id]);
    return (
      '<img draggable="false" decoding="sync" loading="eager" src="' +
      (soft ? lowRes(id) : url(id)) +
      '" alt="' +
      (soft ? '' : desc[id] || '') +
      '">'
    );
  }
  function photo(i) {
    return image(snaps[i]);
  }
  function show(root, s, i, artId) {
    let pic = artId || book[i].pic,
      kind = 'plate';
    if (s === 'title') {
      pic = 'cover';
      kind = 'cover';
    }
    if (s === 'credits') {
      pic = 'dusk';
      kind = 'sunset';
    }
    if (s === 'letter') {
      pic = '7-1';
      kind = 'bleed';
    }
    if (s === 'interview' || s === 'recall') {
      pic = 'table';
      kind = 'bleed';
    }
    if (s === 'photo') {
      pic = snaps[i];
      kind = 'bleed';
    }
    if (s === 'puzzle' || s === 'explore') kind = 'bleed';
    if (artId === 'news') {
      pic = '4-1';
      kind = 'bleed';
    }
    const key = kind + pic;
    if (root.dataset.art === key) return;
    root.dataset.art = key;
    const media =
      kind === 'cover'
        ? '<picture><source media="(max-aspect-ratio:4/5)" srcset="' +
          url('portrait') +
          '">' +
          image(pic) +
          '</picture>'
        : image(pic, kind === 'bleed');
    const layer = document.createElement('div');
    layer.className = kind + (pic === 'p56-fold' ? ' panorama' : '');
    layer.innerHTML = media;
    const painting = document.createElement('div');
    painting.className = 'painting';
    painting.append(layer);
    root.append(painting);
  }
  function chapter(i) {
    const c = book[i];
    return (
      '<div class="escape"><button class="leaf" data-go="enter"><span class="stamp">' +
      image(c.pic) +
      '<i></i></span><span class="place">' +
      c.time +
      '<span>' +
      c.place +
      '</span></span><strong>' +
      c.name +
      '</strong><span class="cast">' +
      storyText(c.role + ' ' + c.who) +
      '</span><span class="line">' +
      storyText(c.open) +
      '</span><span class="opener">' +
      c.enter +
      '</span></button></div>'
    );
  }

  window.art = { url, init, show, chapter, photo, image, pending, anticipate };
})();
