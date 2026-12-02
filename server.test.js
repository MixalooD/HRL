import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp, isBlockedPath } from './server.js';

test('isBlockedPath rejects server, package, hidden, and tooling files', () => {
  assert.equal(isBlockedPath('/server.js'), true);
  assert.equal(isBlockedPath('/server.test.js'), true);
  assert.equal(isBlockedPath('/site.test.js'), true);
  assert.equal(isBlockedPath('/package.json'), true);
  assert.equal(isBlockedPath('/package-lock.json'), true);
  assert.equal(isBlockedPath('/node_modules/express/package.json'), true);
  assert.equal(isBlockedPath('/tools/build_pwa.py'), true);
  assert.equal(isBlockedPath('/.nojekyll'), true);
  assert.equal(isBlockedPath('/.git/config'), true);
  assert.equal(isBlockedPath('/index.html'), false);
  assert.equal(isBlockedPath('/pushkin.html'), false);
  assert.equal(isBlockedPath('/hrl-theme.js'), false);
  assert.equal(isBlockedPath('/reader/index.html'), false);
  assert.equal(isBlockedPath('/manifest.webmanifest'), false);
});

test('Express static server serves app pages and blocks internal files', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const home = await fetch(`${baseUrl}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type') || '', /text\/html/);
    const homeHtml = await home.text();
    assert.match(homeHtml, /История русской литературы/);

    const pushkin = await fetch(`${baseUrl}/pushkin.html`);
    assert.equal(pushkin.status, 200);
    assert.match(pushkin.headers.get('content-type') || '', /text\/html/);

    const reader = await fetch(`${baseUrl}/reader/`);
    assert.equal(reader.status, 200);
    assert.match(reader.headers.get('content-type') || '', /text\/html/);

    const themeScript = await fetch(`${baseUrl}/hrl-theme.js`);
    assert.equal(themeScript.status, 200);
    assert.match(themeScript.headers.get('content-type') || '', /javascript/);

    const godunovScript = await fetch(`${baseUrl}/pushkin-godunov-data.js`);
    assert.equal(godunovScript.status, 200);
    assert.match(godunovScript.headers.get('content-type') || '', /javascript/);

    const godunovBook = await fetch(`${baseUrl}/reader/data/b-godunov.js`);
    assert.equal(godunovBook.status, 200);
    assert.match(godunovBook.headers.get('content-type') || '', /javascript/);

    const godunovPlate = await fetch(`${baseUrl}/reader/data/art/godunov-plate.webp`);
    assert.equal(godunovPlate.status, 200);
    assert.match(godunovPlate.headers.get('content-type') || '', /image\/webp/);

    const manifest = await fetch(`${baseUrl}/manifest.webmanifest`);
    assert.equal(manifest.status, 200);
    assert.match(
      manifest.headers.get('content-type') || '',
      /application\/manifest\+json/,
    );

    const sw = await fetch(`${baseUrl}/sw.js`);
    assert.equal(sw.status, 200);
    assert.match(sw.headers.get('cache-control') || '', /no-cache/);

    const svg = await fetch(`${baseUrl}/gb/book.svg`);
    assert.equal(svg.status, 200);
    assert.match(svg.headers.get('content-type') || '', /image\/svg\+xml/);

    const blockedServer = await fetch(`${baseUrl}/server.js`);
    assert.equal(blockedServer.status, 404);

    const blockedTest = await fetch(`${baseUrl}/site.test.js`);
    assert.equal(blockedTest.status, 404);

    const blockedPkg = await fetch(`${baseUrl}/package.json`);
    assert.equal(blockedPkg.status, 404);

    const blockedTools = await fetch(`${baseUrl}/tools/build_pwa.py`);
    assert.equal(blockedTools.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
