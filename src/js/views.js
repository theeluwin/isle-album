const AlbumViews = (() => {
  'use strict';

  // Markup for the story, album and dialogs. The scene controller owns navigation.
  const modal = document.querySelector('#modal'),
    renderer = window.art;
  const { cleared } = AlbumProgress;
  const icons = {
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M5 5l14 14M5 19L19 5"/>',
    back: '<path d="M6 18H5a2.5 2.5 0 0 1-2.5-2.5v-10A2.5 2.5 0 0 1 5 3h14a2.5 2.5 0 0 1 2.5 2.5v10A2.5 2.5 0 0 1 19 18h-7l-6 3.5Z"/><path d="m13.5 7-3.7 3.5 3.7 3.5"/>',
    camera:
      '<path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
    paper: '<path d="M2 7l10-5 10 5v13H2ZM2 7l10 6 10-6M2 20l7-8m13 8-7-8"/>',
    album: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M12 8h4M12 11h4"/>',
    chapters: '<path d="M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1ZM12 6v14M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
    turn: '<path d="M3 13V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9l-5 5h-5M21 14h-5v5M3 9l4-2 5 3 4-2 5 3"/><path d="M4 15c-2 4 2 6 7 5m-2-3 3 3-3 3"/>',
  };
  const icon = (n) =>
    '<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">' +
    icons[n] +
    '</svg>';
  const btn = (id, label, cls = 'pill') =>
    '<button type="button" class="' + cls + '" data-go="' + id + '">' + label + '</button>';
  const ico = (id, n, label) =>
    '<button type="button" class="ico" data-go="' +
    id +
    '" aria-label="' +
    label +
    '" title="' +
    label +
    '">' +
    icon(n) +
    '</button>';
  const pickButton = (cls = 'pill') =>
    cleared().length ? btn('chapters', icon('chapters') + ' 챕터 선택', cls) : '';
  const shot = (i) => '<div class="snapshot">' + renderer.photo(i) + '</div>';
  const backCard = (i) =>
    '<div class="postback"><strong>' +
    storyText('제이미에게') +
    '</strong><span>' +
    storyText(book[i].back) +
    '</span><em>' +
    storyText('베로니카가') +
    '</em></div>';
  const speakerNames = { 노인: '지금의 나', 나: '열 살의 나', 편지: '제이미의 글' };
  const label = (n, role = '') =>
    '<span class="who">' +
    window.faces(n) +
    '<b>' +
    (speakerNames[n] || n) +
    '</b>' +
    (role ? '<small>' + storyText(role) + '</small>' : '') +
    '</span>';
  const roleOf = (n) => book.find((k) => k.who === n)?.role || '';
  const progress = (i) =>
    '<span class="dots" aria-label="' +
    (i + 1) +
    '번째 사진">' +
    book.map((_, k) => '<i class="' + (k === i ? 'here' : k < i ? 'past' : '') + '"></i>').join('') +
    '</span>';
  const showCard = (ui, content, css) => {
    ui.innerHTML = '<div class="shade ' + css + '"><article class="sheet">' + content + '</article></div>';
  };
  const previous = () => ico('prev', 'back', '이전 메시지');
  const albumButton = (cls) => btn('album', icon('album') + ' 사진첩', cls);
  function questions(ui, s, i, b, same) {
    const c = book[i],
      recap = s === 'recall';
    if (!same) {
      ui.innerHTML =
        '<div class="shade desk"><article class="spread"><div class="memory">' +
        shot(i) +
        '<div class="nameplate">' +
        label(c.who) +
        progress(i) +
        '</div></div><div class="query" aria-live="polite"></div></article></div>';
    }
    const q = ui.querySelector('.query');
    const item = c.asks[b];
    if (recap) {
      q.innerHTML =
        '<div class="spoken">' +
        label('노인') +
        '<div class="replySpace"><p>' +
        storyText(item.reply) +
        '</p></div>' +
        btn('returnQ', '계속', 'more') +
        '</div>';
      return;
    }
    const question = item?.question ?? c.sign;
    const opts = (item ? [...item.choices, signChoices[2]] : signChoices)
      .map((v, k) => btn('answer' + k, v, 'choice'))
      .join('');
    q.innerHTML =
      '<div class="spoken">' +
      label('연구자') +
      '<p>' +
      storyText(question) +
      '</p><div class="options">' +
      opts +
      '</div></div>';
    const options = q.querySelector('.options');
    options.style.visibility = 'hidden';
    options.inert = true;
  }
  const flipCard = (i) =>
    '<button class="flipPhoto" type="button" data-go="flip" aria-label="사진을 뒤집어 메모 읽기">' +
    shot(i) +
    backCard(i) +
    '</button>';
  const turnButton = () => btn('flip', icon('turn') + '<span>뒤집어 읽기</span>', 'turnPhoto solid');
  function photo(ui, i) {
    ui.innerHTML =
      '<div class="shade develop"><div class="print">' +
      flipCard(i) +
      '<p>' +
      storyText(book[i].caption) +
      '</p></div><div class="under">' +
      progress(i) +
      '<div class="paperActions">' +
      turnButton() +
      btn('file', icon('album') + ' 사진첩에 넣기', 'filePhoto') +
      '</div></div></div>';
    ui.querySelector('.postback').setAttribute('aria-hidden', 'true');
  }
  function flip(root) {
    const el = root.querySelector('.flipPhoto'),
      back = el.classList.toggle('flipped');
    const turn = root.querySelector('.turnPhoto');
    el.setAttribute('aria-label', back ? '사진 앞면 보기' : '사진 뒷면 보기');
    el.querySelector('.snapshot').setAttribute('aria-hidden', String(back));
    el.querySelector('.postback').setAttribute('aria-hidden', String(!back));
    turn.querySelector('span').textContent = back ? '앞면 보기' : '뒤집어 읽기';
  }
  function albumPhoto(i) {
    dialog(
      '<div class="enlarge">' +
        flipCard(i) +
        '</div><p>' +
        storyText(book[i].caption) +
        '</p><div class="albumActions">' +
        btn('album', '사진첩으로', 'link') +
        turnButton() +
        '</div>',
      'alb viewing'
    );
    modal.querySelector('.postback').setAttribute('aria-hidden', 'true');
  }
  function credits(ui) {
    // Condensed paraphrase of Groce's observation on Martha's Vineyard, p. 108.
    const source =
      '<div class="source"><blockquote class="reflection">“무엇이 장애가 되는지는<br>우리가 사는 사회에 따라 달라진다.”</blockquote><cite lang="en"><span class="author">Nora Ellen Groce</span><i>&lt;Everyone Here Spoke Sign Language&gt;</i><span class="subtitle">Hereditary Deafness on Martha’s Vineyard</span></cite></div>';
    ui.innerHTML =
      '<section class="credits"><div class="creditText"><h2>' +
      title +
      '</h2><p>theeluwin 제작</p>' +
      source +
      '</div><div class="actions">' +
      pickButton('altstart') +
      albumButton('altstart') +
      btn('title', '처음 화면', 'altstart') +
      '</div></section>';
  }
  function dialogue(ui, speaker, text, prompt, b, advance) {
    let box = ui.querySelector('.reading');
    if (!box) {
      ui.innerHTML =
        '<button type="button" class="advance" data-go="next" aria-label="다음 메시지" tabindex="-1"></button><article class="textBox reading"><div class="textInner"><div class="voice"></div><div class="passage" aria-live="polite"></div><div class="lineControls">' +
        previous() +
        btn('next', '계속', 'more') +
        '</div></div></article>';
      box = ui.querySelector('.reading');
      box.addEventListener('click', (e) => {
        if (!e.target.closest('button')) advance();
      });
    }
    // Only replace a portrait when its speaker has changed. The two controls
    // and their row stay in the document, including across a long reply.
    if (box.dataset.actor !== speaker) {
      box.querySelector('.voice').innerHTML = speaker ? label(speaker, roleOf(speaker)) : '';
      box.dataset.actor = speaker;
    }
    const passage = box.querySelector('.passage');
    passage.innerHTML = '<p>' + text + '</p>';
    passage.scrollTop = 0;
    box.querySelector('.ico').hidden = !b;
    const next = box.querySelector('[data-go=next]');
    if (next.dataset.prompt !== prompt) {
      next.className = prompt ? 'nextAct' : 'more';
      next.innerHTML = prompt || '계속';
      next.dataset.prompt = prompt;
    }
  }
  function dialog(content, cl = '') {
    modal.className = cl;
    modal.innerHTML = ico('close', 'close', '닫기') + content;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function menu() {
    dialog(
      '<h2>' +
        title +
        '</h2><div class="menuList">' +
        btn('close', '계속하기', 'solid') +
        pickButton() +
        albumButton('pill') +
        btn('title', '처음 화면') +
        '</div>'
    );
  }
  function chapters() {
    if (!cleared().length) return;
    const cards = book
      .map((c, i) => {
        const number = '<span class="chIndex">' + (i + 1) + '</span>';
        if (!cleared().includes(i))
          return (
            '<button type="button" class="chapterCard" disabled aria-label="' +
            (i + 1) +
            '장 잠김"><span class="sealed">' +
            icon('lock') +
            '</span><span class="chName">' +
            number +
            '잠김</span></button>'
          );
        return btn(
          'chapter-' + i,
          '<span class="chPhoto" aria-hidden="true">' +
            renderer.photo(i) +
            '</span><span class="chName">' +
            number +
            c.name +
            '</span>',
          'chapterCard'
        );
      })
      .join('');
    const chapterLinks =
      btn('prologue', '인트로') +
      (AlbumProgress.hasReply ? btn('questions', '연구자의 질문') + btn('epilogue', '에필로그') : '');
    dialog(
      '<h2>챕터 선택</h2><div class="chapters">' +
        cards +
        '</div><div class="chapterLinks">' +
        chapterLinks +
        '</div>',
      'picker'
    );
  }
  function album(current) {
    const list = cleared()
      .slice()
      .sort((a, b) => a - b);
    const outside = current === 'title' || current === 'credits';
    dialog(
      '<h2>여름 사진첩</h2>' +
        (list.length
          ? '<div class="shelf">' +
            list
              .map((i) =>
                btn('zoom' + i, shot(i) + '<span class="person">' + book[i].who + '</span>', 'little')
              )
              .join('') +
            '</div>'
          : '<p>오늘 찍은 사진을 여기 끼워 두자.</p>') +
        (AlbumProgress.hasReply ? btn('reply', icon('paper') + ' 제이미의 답장', 'replyButton link') : '') +
        btn(outside ? 'close' : 'menu', outside ? '닫기' : '메뉴로', 'link'),
      'alb'
    );
  }
  function home(ui, picker) {
    const live = AlbumProgress.canResume;
    const play = live
      ? btn('resume', '이어하기', 'start') + btn('start', '새 게임', 'altstart')
      : btn('start', '게임 시작', cleared().length ? 'altstart' : 'start');
    ui.innerHTML =
      '<div class="home"><header><h1>' +
      title +
      '</h1><p>theeluwin 제작</p></header><div class="starts">' +
      play +
      pickButton('altstart') +
      (cleared().length ? albumButton('altstart') : '') +
      '</div></div>';
    if (picker) chapters();
  }
  function letterCard(ui) {
    showCard(
      ui,
      '<div class="posthead"><i>육지에서 온 편지</i>' +
        icon('paper') +
        '</div>' +
        letter.map((t) => '<p>' + storyText(t) + '</p>').join('') +
        btn('read', '봉투 안 들여다보기', 'solid'),
      'letter'
    );
  }
  function newspaper(ui) {
    showCard(
      ui,
      '<div class="mast">' +
        clipping[0] +
        '</div><h2>' +
        clipping[1] +
        '</h2><img class="cutting" src="' +
        renderer.url('4-1') +
        '" alt="어린 루카와 엘라가 함께 그림을 그리는 모습"><p>' +
        storyText(clipping[2]) +
        '</p><p>' +
        storyText(clipping[3]) +
        '</p><div class="lineControls">' +
        previous() +
        btn('next', '계속', 'more') +
        '</div>',
      'news'
    );
  }
  function confirmRestart() {
    dialog(
      '<h2>새 게임을 시작할까요?</h2><p>이야기는 첫 장으로 돌아가고<br>모은 사진은 남아요.</p>' +
        btn('reset', '게임 시작', 'solid') +
        btn('close', '취소', 'link')
    );
  }
  function reply() {
    dialog(
      '<div class="enlarge snapshot">' +
        renderer.image('reply') +
        '</div><p class="replyNote">' +
        storyText(replyLines.join('\n')) +
        '</p>' +
        btn('album', '사진첩으로', 'link'),
      'alb'
    );
  }
  return {
    icon,
    btn,
    ico,
    shot,
    previous,
    photo,
    flip,
    questions,
    albumPhoto,
    dialogue,
    credits,
    home,
    letterCard,
    newspaper,
    showCard,
    menu,
    chapters,
    album,
    confirmRestart,
    reply,
  };
})();
