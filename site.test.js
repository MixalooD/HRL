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

test('sw.js precache manifest includes hrl-theme.js and has no typo in pushkin.js', () => {
  const sw = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  assert.match(sw, /hrl-theme\.js/);

  const pushkinJs = fs.readFileSync(new URL('./pushkin.js', import.meta.url), 'utf8');
  assert.doesNotMatch(pushkinJs, /посрочная/);
  assert.match(pushkinJs, /построчная/);
});
