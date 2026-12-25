import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';

async function freePort() {
  const reservation = createServer();
  reservation.listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const { port } = reservation.address();
  await new Promise((done) => reservation.close(done));
  return port;
}

/** Starts the production Community server this test owns, with only the given environment. */
async function startCommunity(t, env = {}) {
  const port = await freePort();
  const server = spawn(process.execPath, [
    resolve('node_modules/next/dist/bin/next'), 'start',
    '--hostname', '127.0.0.1', '--port', String(port),
  ], {
    windowsHide: true,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      // Never contact a deployed backend from these tests.
      ATOMIC_SERVER_URL: '',
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  for (const stream of [server.stdout, server.stderr]) {
    stream.on('data', (chunk) => { output = (output + chunk).slice(-12000); });
  }
  const stopped = once(server, 'exit');
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) server.kill();
    await stopped;
  });
  const base = `http://127.0.0.1:${port}`;
  const request = (path, options = {}) => fetch(base + path, {
    redirect: 'manual', ...options, signal: AbortSignal.timeout(10000),
  });
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null) throw new Error(output);
    try {
      ready = (await request('/robots.txt')).ok;
      if (ready) break;
    } catch { /* Wait for the owned server to start. */ }
    await delay(250);
  }
  assert.ok(ready, `Production server did not become ready:\n${output}`);
  return { base, request };
}

test('production routes preserve public content', { timeout: 90000 }, async (t) => {
  const { base, request } = await startCommunity(t);

  for (const path of ['/', '/support-atomic-notes', '/blog', '/updates']) {
    await t.test(`R23 content boundaries cover ${path}`, async () => {
      const response = await request(path);
      assert.equal(response.status, 200);
      const policy = response.headers.get('content-security-policy') ?? '';
      const directives = new Map(policy.split(';').filter((part) => part.trim()).map((part) => {
        const [name, ...values] = part.trim().split(/\s+/);
        return [name, values];
      }));
      assert.deepEqual(directives.get('default-src'), ["'self'"], path);
      assert.deepEqual(directives.get('object-src'), ["'none'"], path);
      assert.deepEqual(directives.get('base-uri'), ["'self'"], path);
      assert.deepEqual(directives.get('form-action'), ["'self'"], path);
      assert.deepEqual(directives.get('frame-ancestors'), ["'none'"], path);
      assert.deepEqual(directives.get('connect-src'), ["'self'"], path);
      assert.ok(directives.get('script-src')?.includes("'self'"), path);
      assert.ok(!directives.get('script-src')?.includes("'unsafe-eval'"), 'production does not allow eval');
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff', path);
      assert.equal(response.headers.get('x-frame-options'), 'DENY', path);
    });
  }

  await t.test('the controller document and privileged routes are absent', async () => {
    assert.equal((await request('/controller')).status, 404);
    for (const route of ['session', 'health', 'stats', 'user', 'coins', 'notifications', 'energy', 'login', 'logout']) {
      const method = ['energy', 'login', 'logout'].includes(route) ? 'POST' : 'GET';
      const response = await request('/api/controller/' + route, { method });
      assert.equal(response.status, 404, route);
    }
  });

  await t.test('Community links to the WebApp without running a second notes workspace', async () => {
    const target = 'https://atomic-notes-webapp-staging.vercel.app/';
    for (const path of ['/app', '/app?next=https://example.invalid/&draft=synthetic']) {
      const res = await request(path);
      assert.equal(res.status, 307);
      assert.equal(res.headers.get('location'), target);
      assert.equal(res.headers.get('cache-control'), 'no-store');
      assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    }
    for (const path of ['/', '/features', '/support']) {
      const res = await request(path);
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes('href="' + target + '"'), path);
      assert.ok(!html.includes('href="/app"'), path);
    }
    assert.doesNotMatch(await (await request('/sitemap.xml')).text(), /\/app<\/loc>/);
    const updates = await (await request('/updates')).text();
    assert.match(updates, /Resolved notices listed/);
    assert.doesNotMatch(updates, /Days without a listed event|Daily sync &amp; notification availability/);
    assert.equal((await request('/api/updates/incidents?days=0')).status, 400);
  });

  await t.test('Story is removed from routes, navigation and sitemap', async () => {
    const retired = await request('/story');
    assert.equal(retired.status, 404);
    const home = await request('/');
    assert.doesNotMatch(await home.text(), /href="\/story(?:[/"?#])/);
    const sitemap = await request('/sitemap.xml');
    assert.equal(sitemap.status, 200);
    assert.doesNotMatch(await sitemap.text(), /\/story<\/loc>/);
  });

  await t.test('static article, missing article and RSS feed remain available', async () => {
    const article = await request('/blog/atomic-notes-v1-18-2');
    assert.equal(article.status, 200);
    const html = await article.text();
    assert.match(html, /<title>[^<]*Atomic/i);
    assert.match(html, /rel="canonical" href="https:\/\/atomic-notes-community\.vercel\.app\/blog\/atomic-notes-v1-18-2"/);
    assert.equal((await request('/blog/nonexistent-smoke-test-article')).status, 404);
    const feed = await request('/feed.xml');
    assert.equal(feed.status, 200);
    const xml = await feed.text();
    assert.match(xml, /<rss[\s>]/);
    assert.match(xml, /https:\/\/atomic-notes-community\.vercel\.app\/blog\//);
    assert.equal(xml.includes('atomic-notes.vercel.app'), false);
    const sitemap = await (await request('/sitemap.xml')).text();
    assert.match(sitemap, /<loc>https:\/\/atomic-notes-community\.vercel\.app<\/loc>|<loc>https:\/\/atomic-notes-community\.vercel\.app\/<\/loc>/);
  });

  await t.test('download links point at the App repository, not a tag that may not exist', async () => {
    const home = await (await request('/')).text();
    // Unless NEXT_PUBLIC_APK_URL was set when the site was built, the button uses the default.
    const apkLink = /href="(https:\/\/github\.com\/DevBehindYou\/[^"]+\/releases\/latest)"/.exec(home);
    assert.ok(apkLink, 'a GitHub releases/latest download link');
    assert.equal(home.includes('ci-latest'), false);
    assert.equal(home.includes('Project-Atomic-Notes'), false, 'the old repository name is gone');
    assert.match(home, /href="https:\/\/github\.com\/DevBehindYou\/Atomic-Notes-App-V0\.2"/);
  });
});


test('Community reads only the public notification API', async (t) => {
  const seen = [];
  const server = createHttpServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    seen.push({ path: url.pathname, key: req.headers['x-admin-api-key'] ?? null });
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ rows: url.pathname.endsWith('/active') ? [{
      id: '3f0a1c9e-6c1b-4a41-9a0f-6d2f0e7b1a11', type: 'maintenance', subject: 'Contract test subject',
      description: 'From the fake Server', priority: 'high', status: 'active',
      created_at: '2026-09-15T00:00:00.000Z', expires_at: null,
    }] : [] }));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((done) => { server.close(done); server.closeAllConnections(); }));
  const { request } = await startCommunity(t, { ATOMIC_SERVER_URL: 'http://127.0.0.1:' + server.address().port });
  await t.test('public pages render notifications fetched from the Server without an admin key', async () => {
    const before = seen.length;
    for (const path of ['/', '/updates']) {
      const html = await (await request(path)).text();
      assert.match(html, /Contract test subject/, path);
    }
    const calls = seen.slice(before);
    assert.ok(calls.length >= 2);
    const paths = new Set(calls.map((call) => call.path));
    assert.deepEqual(paths, new Set(['/api/public/notifications/active', '/api/public/notifications/resolved']));
    assert.ok(calls.every((call) => call.key === null));
  });

  const down = await startCommunity(t, { ATOMIC_SERVER_URL: 'http://127.0.0.1:' + await freePort() });
  assert.equal((await down.request('/updates')).status, 200);

  await t.test('CT55 /api/health reports local liveness with no Server dependency', async () => {
    const before = seen.length;
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.match(res.headers.get('content-type') ?? '', /^application\/json\b/i);
    assert.deepEqual(await res.json(), { status: 'ok', service: 'atomic-notes-community' });
    assert.equal(seen.length, before, '/api/health must not query Server or notice feeds');

    const headRes = await request('/api/health', { method: 'HEAD' });
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');
    assert.equal(headRes.headers.get('x-content-type-options'), 'nosniff');

    // Still returns 200 even when ATOMIC_SERVER_URL is unreachable.
    const downHealth = await down.request('/api/health');
    assert.equal(downHealth.status, 200);
    assert.deepEqual(await downHealth.json(), { status: 'ok', service: 'atomic-notes-community' });
  });
});
