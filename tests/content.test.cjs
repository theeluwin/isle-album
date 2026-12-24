const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const root = path.join(__dirname, '../src');
const read = (id) => fs.readFileSync(path.join(root, 'js', id + '.js'), 'utf8');
const game = vm.createContext({});
game.window = game;
for (const id of ['story', 'art/faces', 'art/backgrounds', 'art/layers']) vm.runInContext(read(id), game);
const { book, intro, doll, after, goodbye, signChoices, storyText } = vm.runInContext(
  '({book,intro,doll,after,goodbye,signChoices,storyText})',
  game
);
const lines = [...intro, ...doll, ...book.flatMap((c) => [...c.talk, ...c.end]), ...after, ...goodbye];
const file = (id) => path.join(root, 'ill', id + '.webp');

test('모든 대사의 화자, 강조 구절, 줄바꿈과 장면 경계를 검사한다', () => {
  const text = vm.runInContext(
    'JSON.stringify({book,intro,letter,doll,clipping,after,goodbye,signChoices})',
    game
  );
  assert.doesNotMatch(text, /[\uFFFD\u0000]|undefined|<br>|[ \t]\\n|\\n[ \t]/);
  assert.equal(text, text.normalize('NFC'));
  for (const [speaker, line, id, cue = {}] of lines) {
    if (speaker === '신문') {
      assert.equal(id, '4-1');
      continue;
    }
    if (speaker) assert.match(game.faces(speaker), /^<svg/, speaker);
    assert.ok(line.trim() === line && line.length > 0);
    if (cue.stress) assert.ok(line.includes(cue.stress));
    for (const word of cue.keywords || []) {
      assert.ok(storyText(line, cue.keywords).includes('<em class="memoryWord">' + word + '</em>'), word);
    }
    assert.equal(storyText(line, cue.keywords).replace(/<[^>]*>/g, ''), line);
  }
  assert.equal(lines.filter((row) => row[3]?.chapterBreak).length, 2);
  assert.equal(goodbye.at(-1)[1].split('\n').length, 2);
});
test('사진마다 정답이 하나인 회상 질문 두 개와 채점하지 않는 질문 하나가 있다', () => {
  assert.equal(book.length, 6);
  assert.equal(new Set(book.map((c) => c.who)).size, book.length);
  assert.equal(new Set(book.map((c) => c.photo)).size, book.length);
  assert.equal(signChoices.length, 3);
  for (const chapter of book) {
    assert.equal(chapter.asks.length, 2);
    assert.match(chapter.sign, /청인.*농인/);
    for (const { question, choices, answer, reply } of chapter.asks) {
      assert.ok(question && reply);
      assert.equal(choices.length, 3);
      assert.equal(new Set([...choices, signChoices.at(-1)]).size, 4);
      assert.ok(choices.includes(answer));
    }
  }
});

// Read the canvas dimensions without an image processing dependency.
function webp(data) {
  assert.equal(data.toString('ascii', 0, 4), 'RIFF');
  assert.equal(data.readUInt32LE(4) + 8, data.length);
  assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  switch (data.toString('ascii', 12, 16)) {
    case 'VP8 ':
      return [data.readUInt16LE(26) & 16383, data.readUInt16LE(28) & 16383];
    case 'VP8X':
      return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
    case 'VP8L':
      return [(data.readUInt16LE(21) & 16383) + 1, ((data.readUInt32LE(21) >>> 14) & 16383) + 1];
    default:
      assert.fail('Unknown WebP format');
  }
}
test('웹 리소스의 WebP 크기, 사진 비율, 레이어, 배경과 대사별 삽화가 일치한다', () => {
  const catalog = new Map();
  for (const name of fs.readdirSync(path.join(root, 'ill'))) {
    const id = path.basename(name, '.webp');
    const [width, height] = webp(fs.readFileSync(file(id)));
    assert.ok(width > 0 && height > 0, id);
    catalog.set(id, [width, height]);
  }
  const groups = book.flatMap((c) => [c.pic, c.photo]);
  const backgrounds = [...groups, 'table', '4-1', '7-1'];
  assert.deepEqual(Object.keys(game.albumSoft).sort(), backgrounds.sort());
  for (const id of backgrounds) {
    const uri = game.albumSoft[id];
    assert.match(uri, /^data:image\/webp;base64,/);
    const [w, h] = webp(Buffer.from(uri.split(',')[1], 'base64'));
    assert.ok(w > 0 && h > 0 && catalog.has(id), id);
  }
  for (const { photo } of book) {
    const [w, h] = catalog.get(photo);
    assert.equal(2 * w, 3 * h, photo);
  }
  const compositions = new Set(['sixPrints', 'folded', 'danced', 'boat']);
  for (const [, , id] of lines) {
    if (!id || compositions.has(id)) continue;
    assert.ok(catalog.has(id), id);
    for (const n of game.albumLayers.dependencies(id)) assert.ok(book[n], id);
  }
});

test('첫 방문에는 화면 비율에 맞는 표지와 다음 장면에 필요한 그림만 요청한다', async () => {
  for (const portrait of [false, true]) {
    const requests = new Set();
    const env = vm.createContext({
      matchMedia: () => ({ matches: portrait }),
      Image: class {
        set src(url) {
          requests.add(url);
          queueMicrotask(() => this.onload());
        }
      },
    });
    env.window = env;
    for (const id of ['story', 'progress', 'assets', 'art/layers', 'renderer'])
      vm.runInContext(read(id), env);
    await env.art.init();
    assert.deepEqual([...requests], [env.art.url(portrait ? 'portrait' : 'cover')]);
    env.art.anticipate('title', 0, 0);
    await new Promise((resolve) => setImmediate(resolve));
    const expected = [
      portrait ? 'portrait' : 'cover',
      'table',
      'friends',
      ...env.albumLayers.dependencies('table').map((i) => book[i].photo),
    ];
    assert.deepEqual(requests, new Set(expected.map(env.art.url)));
  }
});
