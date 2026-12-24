const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function cache() {
  const requests = [];
  class Image {
    set src(url) {
      this.url = url;
      requests.push(this);
    }
    async decode() {}
  }
  const filename = path.join(__dirname, '../src/js/assets.js');
  const source = fs.readFileSync(filename, 'utf8');
  const assets = vm.runInNewContext(source + '\nAlbumAssets', { Image }, { filename });
  return { assets, requests };
}

test('중복 요청은 공유하고 챕터가 바뀌면 이전 예열 대기열을 비운다', async () => {
  const { assets, requests } = cache();
  assets.anticipate(['table', 'friends', 'classroom']);
  assert.equal(requests.length, 2);
  const wanted = assets.pending(['table', 'table']);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].fetchPriority, 'high');
  assets.anticipate(['dusk']);
  await requests[0].onload();
  await wanted;
  assert.deepEqual(
    requests.map((r) => r.url),
    ['table', 'friends', 'dusk'].map(assets.url)
  );
  await Promise.all(requests.slice(1).map((img) => img.onload()));
  assert.equal(assets.pending(['table', 'dusk']), null);
});

test('불러오기 실패 후 다시 요청할 수 있고 오래된 이미지부터 캐시에서 빠진다', async () => {
  const { assets, requests } = cache();
  const failed = assets.pending(['table']);
  requests[0].onerror();
  await failed;
  async function fetchOne(name) {
    const load = assets.pending([name]);
    assert.ok(load, 'Expected a request for ' + name);
    await requests.at(-1).onload();
    await load;
  }
  await fetchOne('table');
  await fetchOne('friends');
  for (let i = 0; i < 20; i++) {
    assert.equal(assets.pending(['table']), null);
    await fetchOne('page-' + i);
  }
  assert.equal(assets.pending(['table']), null);
  await fetchOne('friends');
});
