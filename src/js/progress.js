// Preserve the published save keys and dialogue indices across releases.
// A replay always gets a copy of the bookmark. Only the main story may write it.
const AlbumProgress = (() => {
  'use strict';
  const key = 'summer-island-v2-A';
  const replyKey = 'summer-island-reply-v3';
  const edition = 6;
  const scenes = { intro, doll, after, goodbye };
  const stages = new Set([
    ...Object.keys(scenes),
    'letter',
    'explore',
    'talk',
    'puzzle',
    'ending',
    'photo',
    'interview',
    'recall',
    'credits',
  ]);
  const empty = () => ({ s: 'intro', i: 0, b: 0, album: [], edition });
  const copy = (state) => ({ ...state, album: [...state.album] });
  function linesFor(s, i) {
    if (s === 'talk') return book[i].talk;
    if (s === 'ending') return book[i].end;
    return scenes[s];
  }
  function migrateLine(old) {
    let line = Number.isSafeInteger(old.b) ? old.b : 0;
    if (old.edition === 3 && old.s === 'talk' && old.i === 0 && line >= 8) line++;
    if (![3, 4, 5, edition].includes(old.edition) && linesFor(old.s, old.i)) line = 0;
    if (old.s === 'goodbye' && old.edition !== edition) {
      line = [0, 0, 0, 1, 2, 2][line] ?? (old.edition === 5 ? line - 3 : 2);
    }
    return line;
  }
  function restore(old) {
    const validIndex = (i) => Number.isInteger(i) && i >= 0 && i < book.length;
    if (!old || !stages.has(old.s) || !validIndex(old.i) || !Array.isArray(old.album)) return null;
    const { s, i } = old;
    const questions = book[i].asks.length;
    const limit = linesFor(s, i)?.length ?? ({ interview: questions + 1, recall: questions }[s] || 1);
    const b = Math.min(limit - 1, Math.max(0, migrateLine(old)));
    return { s, i, b, album: [...new Set(old.album.filter(validIndex))], edition };
  }
  function read(name) {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  }
  function write(name, value) {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* The in-memory bookmark still works. */
    }
  }
  let saved = null;
  try {
    saved = restore(JSON.parse(read(key)));
  } catch {
    /* Damaged saves start at the title. */
  }
  let hasReply = read(replyKey) === '1';
  function unlock() {
    if (hasReply) return;
    hasReply = true;
    write(replyKey, '1');
  }
  if (saved?.s === 'credits') unlock();
  if (hasReply) {
    saved ??= { ...empty(), s: 'credits' };
    saved.album = book.map((_, i) => i);
  }
  function remember(state) {
    saved = copy(state);
    write(key, JSON.stringify(saved));
  }
  const cleared = () => saved?.album || [];
  return {
    empty,
    linesFor,
    cleared,
    remember,
    unlock,
    resume: () => (saved ? copy(saved) : null),
    get hasReply() {
      return hasReply;
    },
    get canResume() {
      return saved !== null && saved.s !== 'credits';
    },
  };
})();
