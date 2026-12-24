const assert = require('node:assert/strict');
const test = require('node:test');
const { session } = require('./session.cjs');

// Use public controls instead of calling puzzle solvers or changing game state.
const routes = [
  'pie0 dish0 pie1 dish1 pie2 dish2',
  'left left left left up up',
  '2 0 4 1 5 2 5 3 5 4 r1 r2 r4',
  'e0 e1 e2 e3 e4 e5 e6 e7 e8 e9',
  'fold-l-0 fold-r-2',
  'spin-r spin-r spin-l spin-l spin-l',
];
const memoryAnswers = [
  ['제빵사', '복숭아'],
  ['오빠', '멸치'],
  ['목수', '무지개가 떴어'],
  ['등대', '돛단배'],
  ['우편배달부', '꽃밭'],
  ['재봉사', '왼쪽'],
];

async function intro(g) {
  await g.advance('intro', 'letter');
  await g.go('read');
  await g.advance('doll', 'explore');
}

async function chapter(g, i) {
  g.at('explore', i);
  await g.go('enter');
  await g.advance('talk', 'puzzle');
  const steps = routes[i].split(' ');
  await g.act(steps[0]);
  await g.act('undo');
  await g.act('reset');
  for (const move of steps) await g.act(move);
  await g.advance('ending', 'photo');
  await g.click('.turnPhoto');
  assert.equal(g.find('.postback').getAttribute('aria-hidden'), 'false');
  assert.match(g.find('.postback').textContent, /제이미에게/);
  await g.click('.flipPhoto');
  assert.equal(g.find('.postback').getAttribute('aria-hidden'), 'true');
  await g.go('file');
}

async function interview(g, openChoice) {
  await g.advance('after', 'interview');
  for (const [i, answers] of memoryAnswers.entries()) {
    g.at('interview', i);
    const photo = g.find('.memory');
    for (const answer of answers) {
      const choices = g.all('.options button');
      assert.equal(choices.length, 4);
      const correct = choices.findIndex((option) => option.textContent === answer);
      assert.notEqual(correct, -1, answer);
      if (openChoice === 0) {
        for (const [k, choice] of choices.entries()) {
          if (k === correct) continue;
          await g.go('answer' + k);
          g.at('interview', i);
          assert.equal(choice.disabled, true);
          assert.equal(choices[correct].disabled, false);
        }
      }
      await g.go('answer' + correct);
      g.at('recall', i);
      assert.equal(g.find('.memory'), photo);
      await g.go('returnQ');
    }
    const options = g.all('.options button');
    assert.equal(options.length, 3);
    assert.ok(options.every((button) => !button.disabled));
    await g.go('answer' + openChoice);
  }
  g.at('goodbye');
}

test('처음부터 여섯 퍼즐과 사진, 연구자 문답, 에필로그, 크레딧까지 진행', async (t) => {
  const g = await session(t);
  assert.equal(g.find('[data-go="chapters"]'), null);
  await g.go('start');
  await intro(g);
  for (const i of routes.keys()) {
    await chapter(g, i);
    assert.deepEqual(
      g.saved().album,
      routes.slice(0, i + 1).map((_, index) => index)
    );
  }
  await interview(g, 0);
  await g.advance('goodbye', 'credits');
  assert.ok(g.unlocked());
  await g.go('album');
  assert.equal(g.all('.little').length, 6);
  for (const i of routes.keys()) {
    await g.go('zoom' + i);
    await g.click('.turnPhoto');
    assert.equal(g.find('.postback').getAttribute('aria-hidden'), 'false');
    await g.click('.flipPhoto');
    assert.equal(g.find('.postback').getAttribute('aria-hidden'), 'true');
    await g.go('album');
  }
  await g.go('reply');
  g.checkGallery();
  await g.go('album');
  await g.go('close');
  const saved = g.saved();
  for (const choice of [1, 2]) {
    await g.go('chapters');
    await g.go('questions');
    await interview(g, choice);
    assert.deepEqual(g.saved(), saved);
    await g.go('menu');
    await g.go('title');
  }
});

test('완료한 장과 인트로를 다시 보아도 원래 저장 위치를 유지', async (t) => {
  const save = { s: 'talk', i: 1, b: 3, album: [0], edition: 6 };
  const g = await session(t, { save, reduced: true });
  await g.go('chapters');
  const cards = g.all('.chapterCard');
  assert.equal(cards.length, 6);
  assert.ok(cards.slice(1).every((card) => card.disabled));
  assert.equal(g.find('[data-go="epilogue"]'), null);
  await g.go('prologue');
  await g.advance('intro', 'letter');
  await g.go('read');
  await g.advance('doll', 'title');
  await g.go('chapter-0');
  await chapter(g, 0);
  g.at('title');
  assert.deepEqual(g.saved(), save);
  await g.go('close');
  await g.go('resume');
  g.at('talk', 1);
  assert.equal(g.saved().b, 3);
  await g.go('prev');
  assert.equal(g.saved().b, 2);
});

test('잘못된 저장 데이터는 무시하고 이전 판의 대사 위치는 변환', async (t) => {
  const broken = await session(t, { save: '{' });
  assert.equal(broken.find('[data-go="resume"]'), null);
  await broken.go('start');
  broken.at('intro');
  const old = await session(t, { save: { s: 'talk', i: 0, b: 8, album: [], edition: 3 } });
  await old.go('resume');
  old.at('talk', 0);
  assert.equal(old.saved().b, 9);
});

test('새 게임을 취소하면 진행하던 퍼즐로 돌아갈 수 있고 시작해도 사진은 남는다', async (t) => {
  const save = { s: 'puzzle', i: 2, b: 0, album: [0, 1], edition: 6 };
  const g = await session(t, { save });
  await g.go('start');
  await g.go('close');
  assert.deepEqual(g.saved(), save);
  await g.go('resume');
  g.at('puzzle', 2);
  await g.act(routes[2].split(' ')[0]);
  await g.go('menu');
  await g.go('title');
  await g.go('start');
  await g.go('reset');
  g.at('intro', 0);
  assert.deepEqual(g.saved().album, save.album);
  assert.equal(g.unlocked(), false);
});

test('두 장면의 사진 암전과 연구자 문답의 표시 순서', async (t) => {
  async function resumeAt(s, b, selector) {
    const times = [];
    const g = await session(t, {
      save: { s, i: 0, b, album: s === 'intro' ? [] : [0, 1, 2, 3, 4, 5], edition: 6 },
      onMotion(node, timing) {
        if (node.matches(selector)) times.push(timing);
      },
    });
    await g.go('resume');
    return { game: g, times };
  }
  const markers = await resumeAt('intro', 7, '.darkroom');
  await markers.game.go('next');
  assert.equal(markers.times.length, 2);
  assert.ok(markers.times[0].end < markers.times[1].start);

  const query = await resumeAt('interview', 0, '.query p, .options');
  assert.equal(query.times.length, 2);
  assert.ok(query.times[0].end < query.times[1].start);
  const pauses = await resumeAt('goodbye', 2, '.phrase, .darkroom');
  assert.equal(pauses.times.length, 2);
  assert.ok(pauses.times[0].end < pauses.times[1].start);
  assert.match(pauses.game.find('.passage').textContent, /나도 그게 참 가물가물해요/);
  await pauses.game.advance('goodbye', 'credits');
  assert.equal(pauses.times.length, 4);
  assert.ok(pauses.times[2].end < pauses.times[3].start);
});

test('폰트 서버에 연결할 수 없어도 게임을 시작할 수 있다', async (t) => {
  const g = await session(t, { offline: true, site: new URL('https://example.test/') });
  await g.go('start');
  g.at('intro');
  assert.ok(g.find('.passage').textContent.trim());
});

test('저장을 차단한 환경에서는 같은 세션 안에서 이어하기가 가능하다', async (t) => {
  const g = await session(t, { noStorage: true });
  await g.go('start');
  await g.go('next');
  const line = g.find('.passage').textContent;
  await g.go('menu');
  await g.go('title');
  await g.go('resume');
  g.at('intro');
  assert.equal(g.find('.passage').textContent, line);
});
