const test = require('node:test');
const assert = require('node:assert/strict');
const serve = require('../tools/serve.cjs');

async function request(url, method = 'GET') {
  const response = {
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers;
      return this;
    },
    end(body) {
      this.body = body;
    },
  };
  await serve({ method, url }, response);
  return response;
}

test('개발 서버는 src의 정적 파일만 올바른 형식으로 제공한다', async () => {
  for (const [url, type] of [
    ['/', 'text/html'],
    ['/js/main.js', 'text/javascript'],
    ['/css/base.css', 'text/css'],
    ['/ill/cover.webp?test=1', 'image/webp'],
  ]) {
    const res = await request(url);
    assert.equal(res.status, 200, url);
    assert.ok(res.headers['Content-Type'].startsWith(type));
    assert.equal(res.body.length, res.headers['Content-Length']);
  }
  assert.equal((await request('/', 'HEAD')).body, undefined);
  assert.equal((await request('/', 'POST')).status, 405);
  assert.equal((await request('/%')).status, 400);
  for (const url of [
    '/package.json',
    '/dist/index.html',
    '/..%2Fdist/index.html',
    '/.gitignore',
    '/nonexistent.webp',
  ]) {
    assert.equal((await request(url)).status, 404);
  }
});
