// Serve the editable game locally. The Pages workflow publishes only the build output.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '../src');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
function inside(file) {
  const relative = path.relative(root, file);
  return !relative.startsWith('..') && !path.isAbsolute(relative);
}
async function serve(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
    const type = types[path.extname(file)];
    if (!type || !inside(file) || !inside(await fs.realpath(file))) return res.writeHead(404).end();
    const data = await fs.readFile(file);
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': data.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    res.writeHead(error instanceof URIError ? 400 : 404).end();
  }
}
if (require.main === module) {
  const server = http.createServer(serve);
  server.listen(Number(process.env.PORT || 8080), '127.0.0.1', () => {
    console.log('우리가 살던 섬  http://127.0.0.1:' + server.address().port + '/');
  });
}
module.exports = serve;
