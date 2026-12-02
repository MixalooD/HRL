import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadBrowserScript(relativePath) {
  const code = fs.readFileSync(new URL(relativePath, import.meta.url), 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: relativePath });
  return sandbox;
}

test('HRLTheme.nextThemeMode cycles smartly for both light and dark system preferences', () => {
  const { HRLTheme } = loadBrowserScript('./hrl-theme.js');
  assert.ok(HRLTheme);

  // Light system: auto -> dark -> light -> auto
  assert.equal(HRLTheme.nextThemeMode('auto', false), 'dark');
  assert.equal(HRLTheme.nextThemeMode('dark', false), 'light');
  assert.equal(HRLTheme.nextThemeMode('light', false), 'auto');

  // Dark system: auto -> light -> dark -> auto
  assert.equal(HRLTheme.nextThemeMode('auto', true), 'light');
  assert.equal(HRLTheme.nextThemeMode('light', true), 'dark');
  assert.equal(HRLTheme.nextThemeMode('dark', true), 'auto');

  // Invalid mode falls back to auto transition
  assert.equal(HRLTheme.nextThemeMode('unknown', false), 'dark');
});

test('HRLSearch.toSearchableText strips technical keys and URLs without JSON artifacts', () => {
  const { HRLSearch } = loadBrowserScript('./hrl-search.js');
  assert.ok(HRLSearch);

  const sample = {
    id: 'zh-kladbische',
    poet: 'zh',
    href: '#poems/zh-kladbische',
    url: 'https://example.org/poem',
    title: 'Сельское кладбище',
    text: ['Уже бледнеет день, скрываясь за горою;'],
    notes: {
      full: 'https://rvb.ru/zhukovsky/01text/01text/0001.htm',
      comment: 'Вольный перевод элегии Томаса Грея.',
    },
  };

  const searchable = HRLSearch.toSearchableText(sample);
  assert.match(searchable, /Сельское кладбище/);
  assert.match(searchable, /Вольный перевод элегии Томаса Грея\./);
  assert.doesNotMatch(searchable, /zh-kladbische/);
  assert.doesNotMatch(searchable, /https?:\/\//);
  assert.doesNotMatch(searchable, /[{"}\[\]]/);
});

test('HRLSearch.findExcerpt normalizes ё/е and calculates accurate highlight offsets', () => {
  const { HRLSearch } = loadBrowserScript('./hrl-search.js');
  const text = 'Уже бледнеет день, скрываясь за горою; шумящие стада толпятся над рекой; усталый селянин идёт к себе домой.';
  const key = HRLSearch.normalize('идет');
  const excerpt = HRLSearch.findExcerpt(text, key);

  assert.ok(excerpt);
  assert.ok(excerpt.matchPos >= 0);
  assert.equal(
    excerpt.text.slice(excerpt.matchPos, excerpt.matchPos + excerpt.matchLen),
    'идёт',
  );
  assert.equal(excerpt.prefix, '…');
});

test('sw.js precache manifest includes Boris Godunov assets and pushkin.js has no typo', () => {
  const sw = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  assert.match(sw, /hrl-theme\.js/);
  assert.match(sw, /pushkin-godunov-data\.js/);
  assert.match(sw, /reader\/data\/b-godunov\.js/);
  assert.match(sw, /reader\/data\/art\/godunov-plate\.webp/);

  const pushkinJs = fs.readFileSync(new URL('./pushkin.js', import.meta.url), 'utf8');
  assert.doesNotMatch(pushkinJs, /посрочная/);
  assert.match(pushkinJs, /построчная/);
});

test('PUSHKIN_GODUNOV includes all 4 scholars, 56 verbatim items, cross-linked themes, comparison, seminar, and quiz', () => {
  const code = fs.readFileSync(new URL('./pushkin-godunov-data.js', import.meta.url), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: 'pushkin-godunov-data.js' });
  const data = sandbox.window.PUSHKIN_GODUNOV;
  assert.ok(data);
  assert.equal(data.scholars.length, 4);
  assert.deepEqual(
    Array.from(data.scholars, (s) => s.id),
    ['karpov', 'rassadin', 'gukovsky', 'khalizev'],
  );

  const allItemIds = new Set();
  for (const scholar of data.scholars) {
    assert.equal(scholar.plan.length, 6);
    assert.equal(scholar.sections.length, 3);
    for (const sec of scholar.sections) {
      for (const item of sec.items) {
        assert.ok(item.id && item.title && item.pages && item.text.length > 80);
        allItemIds.add(item.id);
      }
    }
  }
  assert.equal(allItemIds.size, 56);

  assert.equal(data.themes.length, 7);
  const covered = new Set();
  for (const theme of data.themes) {
    assert.ok(theme.refs.length > 0);
    for (const ref of theme.refs) {
      assert.ok(allItemIds.has(ref.itemId), `Broken theme ref: ${ref.itemId}`);
      covered.add(ref.itemId);
    }
  }
  assert.equal(covered.size, 56);

  assert.equal(data.compare.length, 6);
  assert.equal(data.seminar.length, 8);
  assert.equal(data.quiz.length, 12);
});

test('reader/data/b-godunov.js provides complete tragedy text, commentary links, 59 characters, and 58 graph edges', () => {
  const code = fs.readFileSync(new URL('./reader/data/b-godunov.js', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /#push_s002001@/);
  assert.match(code, /#godunov@3125/);

  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: 'reader/data/b-godunov.js' });
  const book = sandbox.window.__BOOKS?.godunov;
  const sch = sandbox.window.__SCH?.godunov;
  assert.ok(book);
  assert.ok(sch);
  assert.equal(book.b.length, 3216);
  assert.equal(book.c.length, 59);
  assert.equal(Object.keys(book.n).length, 8);
  assert.equal(book.commentary['3125'], 3190);
  assert.equal(sch.nodes.length, 59);
  assert.equal(sch.edges.length, 58);

  const nodeIds = new Set(Array.from(sch.nodes, (n) => n[0]));
  for (const edge of sch.edges) {
    assert.ok(nodeIds.has(edge[0]) && nodeIds.has(edge[1]), `Edge references missing node: ${edge}`);
  }
});

