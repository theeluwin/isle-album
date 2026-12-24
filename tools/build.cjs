// Keep src/index.html runnable on its own. Its order also determines the
// cascade and the shared scope of the classic scripts in the production build.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { JSDOM } = require('jsdom');

const src = path.resolve(__dirname, '../src');
const dist = path.resolve(__dirname, '../dist');
const read = (name) => fs.readFileSync(path.join(src, name), 'utf8');
const page = new JSDOM(read('index.html'));
const document = page.window.document;

function bundle(selector, attribute, extension, separator) {
  const files = [...document.querySelectorAll(selector)];
  if (!files.length) throw new Error('No entries for ' + selector);
  const body = files.map((tag) => read(tag.getAttribute(attribute))).join(separator);
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 12);
  const output = 'game.' + hash + '.' + extension;
  fs.writeFileSync(path.join(dist, output), body);
  files[0].setAttribute(attribute, output);
  for (const tag of files.slice(1)) {
    const space = tag.previousSibling;
    if (space?.nodeType === 3 && !space.textContent.trim()) space.remove();
    tag.remove();
  }
}

fs.rmSync(dist, { force: true, recursive: true });
fs.mkdirSync(dist);
bundle('link[rel="stylesheet"]', 'href', 'css', '\n');
bundle('script[defer][src]', 'src', 'js', '\n;\n');
fs.writeFileSync(path.join(dist, 'index.html'), page.serialize());
fs.cpSync(path.join(src, 'ill'), path.join(dist, 'ill'), {
  recursive: true,
  filter: (file) => fs.statSync(file).isDirectory() || file.endsWith('.webp'),
});

// Only a local edition references an embedded font.
const font = document.querySelector('link[as="font"]').getAttribute('href');
if (font.startsWith('type/')) fs.cpSync(path.join(src, 'type'), path.join(dist, 'type'), { recursive: true });
