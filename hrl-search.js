(() => {
  'use strict';
  const SKIP_KEYS = new Set(['id', 'poet', 'link', 'href', 'url', 'full', 'mode', 'lang', 'kind']);

  function normalize(text) {
    return String(text || '').toLocaleLowerCase('ru').replaceAll('ё', 'е');
  }

  function extractPlainText(value, out = []) {
    if (value == null) return out;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed && !/^https?:\/\//i.test(trimmed)) out.push(trimmed);
      return out;
    }
    if (Array.isArray(value)) {
      for (const item of value) extractPlainText(item, out);
      return out;
    }
    if (typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        if (SKIP_KEYS.has(k)) continue;
        extractPlainText(v, out);
      }
    }
    return out;
  }

  function toSearchableText(value) {
    return extractPlainText(value).join('\n');
  }

  function findExcerpt(text, key) {
    if (!text || !key) return null;
    const normText = normalize(text);
    const index = normText.indexOf(key);
    if (index < 0) return null;
    const start = Math.max(0, index - 55);
    const end = Math.min(text.length, index + key.length + 110);
    const slice = text.slice(start, end).replace(/\s+/g, ' ');
    const matchPos = normalize(slice).indexOf(key);
    return {
      prefix: start > 0 ? '…' : '',
      suffix: end < text.length ? '…' : '',
      text: slice,
      matchPos,
      matchLen: key.length,
    };
  }

  if (typeof globalThis !== 'undefined') {
    globalThis.HRLSearch = { normalize, extractPlainText, toSearchableText, findExcerpt };
  }

  if (typeof document === 'undefined') return;

  const form = document.getElementById('hrl-search-form');
  const result = document.getElementById('hrl-search-results');
  const query = document.getElementById('hrl-query');
  const clearBtn = document.getElementById('hrl-search-clear');
  if (!form || !result || !query) return;

  let booksRequest;
  let generation = 0;

  function stripHtml(text) {
    return String(text || '')
      .replace(/<a class="(?:nr|ed-ref)"[^>]*>.*?<\/a>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ');
  }

  function parseBookBlocks(js, marker) {
    const pos = js.indexOf(marker);
    if (pos < 0) return [];
    const start = js.indexOf('{"b":', pos);
    const end = js.indexOf(';\n', start);
    const jsonSlice = end > start ? js.slice(start, end) : js.slice(start, js.lastIndexOf(';'));
    return JSON.parse(jsonSlice).b || [];
  }

  function loadBooks() {
    booksRequest ??= Promise.all([
      fetch('./reader/data/b-lotman.js').then(async response => {
        if (!response.ok) throw new Error('Lotman unavailable');
        return { id: 'lotman', prefix: 'Лотман', fallback: 'Беседы о русской культуре', blocks: parseBookBlocks(await response.text(), '__BOOKS.lotman') };
      }),
      fetch('./reader/data/b-godunov.js').then(async response => {
        if (!response.ok) throw new Error('Godunov unavailable');
        return { id: 'godunov', prefix: 'Борис Годунов', fallback: 'Борис Годунов', blocks: parseBookBlocks(await response.text(), '__BOOKS.godunov') };
      }),
    ]).catch(error => { booksRequest = undefined; throw error; });
    return booksRequest;
  }

  function syncClearButton() {
    if (!clearBtn) return;
    clearBtn.hidden = !query.value.trim() && !result.childElementCount && !result.textContent;
  }

  function appendHighlighted(container, excerpt) {
    if (excerpt.prefix) container.append(document.createTextNode(excerpt.prefix));
    if (excerpt.matchPos >= 0) {
      const before = excerpt.text.slice(0, excerpt.matchPos);
      const hit = excerpt.text.slice(excerpt.matchPos, excerpt.matchPos + excerpt.matchLen);
      const after = excerpt.text.slice(excerpt.matchPos + excerpt.matchLen);
      if (before) container.append(document.createTextNode(before));
      const mark = document.createElement('mark');
      mark.className = 'hrl-mark';
      mark.textContent = hit;
      container.append(mark);
      if (after) container.append(document.createTextNode(after));
    } else {
      container.append(document.createTextNode(excerpt.text));
    }
    if (excerpt.suffix) container.append(document.createTextNode(excerpt.suffix));
  }

  function add(label, excerpt, href) {
    const link = document.createElement('a');
    link.className = 'hrl-result';
    link.href = href;
    const title = document.createElement('strong');
    const text = document.createElement('small');
    title.textContent = label;
    appendHighlighted(text, excerpt);
    link.append(title, text);
    result.append(link);
  }

  function createMetaBar() {
    const meta = document.createElement('div');
    meta.className = 'hrl-search-meta';
    result.append(meta);
    return meta;
  }

  function clearSearch() {
    generation++;
    query.value = '';
    result.replaceChildren();
    syncClearButton();
    query.focus();
  }

  if (clearBtn) clearBtn.addEventListener('click', clearSearch);
  query.addEventListener('input', () => {
    if (!query.value.trim()) {
      generation++;
      result.replaceChildren();
    }
    syncClearButton();
  });
  query.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (query.value || result.childElementCount)) {
      event.preventDefault();
      clearSearch();
    }
  });
  syncClearButton();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const run = ++generation;
    const key = normalize(query.value.trim());
    if (!key) {
      result.replaceChildren();
      syncClearButton();
      return;
    }
    result.replaceChildren();
    const meta = createMetaBar();
    let count = 0;

    for (const poem of window.hrlStudy?.poems || []) {
      const excerpt = findExcerpt(poem.text, key);
      if (excerpt) { add(poem.title, excerpt, poem.href); count++; }
    }
    for (const poem of window.PUSHKIN_DATA || []) {
      const excerpt = findExcerpt([poem.title, ...poem.lines, ...poem.comments].join('\n'), key);
      if (excerpt) { add('Пушкин · ' + poem.title, excerpt, './pushkin.html#poems/' + poem.id); count++; }
    }
    for (const [i, chapter] of (window.PUSHKIN_NOTES || []).entries()) {
      const full = [chapter.title, chapter.source, ...(chapter.paragraphs || []).map(p => p.text)].filter(Boolean).join('\n');
      const excerpt = findExcerpt(full, key);
      if (excerpt) { add('Пушкин · ' + chapter.title, excerpt, './pushkin.html#theses/thesis-' + i); count++; }
    }
    for (const scholar of window.PUSHKIN_GODUNOV?.scholars || []) {
      for (const sec of scholar.sections || []) {
        for (const item of sec.items || []) {
          const full = [scholar.author, scholar.biblio, sec.title, item.title, item.pages, item.text].filter(Boolean).join('\n');
          const excerpt = findExcerpt(full, key);
          if (excerpt) {
            add(`Пушкин · «Борис Годунов» · ${scholar.author} · ${item.title}`, excerpt, `./pushkin.html#godunov/${item.id}`);
            count++;
          }
        }
      }
    }
    for (const record of [...(window.hrlStudy?.theses || []), ...(window.hrlStudy?.sources || [])]) {
      const excerpt = findExcerpt(record.text, key) || findExcerpt(record.title, key);
      if (excerpt) { add(record.title, excerpt, record.href); count++; }
    }
    for (const panel of document.querySelectorAll('#study > .panel:not(#poems, #theses, #sources), #reading')) {
      const text = panel.textContent;
      const excerpt = findExcerpt(text, key);
      if (excerpt) {
        const label = document.querySelector(`#tab-${panel.id}`)?.textContent || 'Дополнительная литература';
        add(label, excerpt, `#${panel.id}`);
        count++;
      }
    }

    meta.textContent = count > 0
      ? `Найдено: ${count} · поиск по текстам в читалке…`
      : 'Идёт поиск по текстам в читалке…';
    syncClearButton();

    try {
      const loadedBooks = await loadBooks();
      if (run !== generation) return;
      let truncated = false;
      for (const book of loadedBooks) {
        let chapter = book.fallback;
        for (const [i, [kind, rawText]] of book.blocks.entries()) {
          const plain = stripHtml(rawText);
          if (kind === 'h1' || kind === 'h2') chapter = plain;
          const excerpt = findExcerpt(plain, key);
          if (excerpt) {
            add(`${book.prefix} · ${chapter}`, excerpt, `./reader/#${book.id}@${i}`);
            count++;
          }
          if (count >= 60) { truncated = true; break; }
        }
        if (truncated) break;
      }
      if (!count) {
        meta.textContent = 'Совпадений нет.';
      } else {
        meta.textContent = truncated
          ? `Показаны первые ${count} совпадений (уточните запрос)`
          : `Найдено: ${count}`;
      }
    } catch {
      if (run === generation) {
        meta.textContent = count > 0
          ? `Найдено: ${count} (тексты читалки сейчас недоступны)`
          : 'Тексты читалки сейчас недоступны для поиска.';
      }
    }
    syncClearButton();
  });
})();
