// What the relay counts as a download-button press. Run with:
//   node --test "scripts/*.test.mjs"
//
// Counting lives in relay/worker.js, which had no tests at all. This file
// covers the one decision that changes a published number.

import test from 'node:test';
import assert from 'node:assert';
import { countsAsPress } from '../relay/worker.js';

// Real strings, from JP Patches' /download/agents fingerprints on 2026-11-04.
// Every mobile agent there pressed BOTH buttons exactly once; the only uneven
// splits were desktop. Nobody takes a .dmg and an .exe on the same phone.
const MOBILE = [
  'Mozilla/5.0 (Linux; Android 4.4.2; 4024D) AppleWebKit/537.36 (KHTML, like Gecko)',
  'Mozilla/5.0 (Linux; Android 10; SM-A715F) AppleWebKit/537.36',
  'Mozilla/5.0 (Linux; Android 9; BND-L21 Build/HONORBND-L21) AppleWebKit/537.36',
  'Mozilla/5.0 (Linux; U; Android 9; it-it; Redmi Note 7 Build/PKQ1) AppleWebKit/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15',
  'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
];

const DESKTOP = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130',
  'Mozilla/5.0 (Windows NT 10.0; WOW64; rv:60.0) Gecko/20100101 Firefox/60.0',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
];

// Not a browser at all. Pressing both buttons on BOTH sites, 2/2 here and 3/2
// on JP, announcing nothing DL_BOT_RE could match. Found 9 Nov 2026 in the
// fingerprints this file's rule was added to collect.
const NOT_BROWSER_SHAPED = [
  'MSH PDFMIN/1',
  'riverbot/1.0 (https://river.ai/bot)',
  'CCBot/2.0 (https://commoncrawl.org/faq)',
  'SomeAgent/3.1',
];

const ANNOUNCED_BOTS = [
  'Googlebot/2.1 (+http://www.google.com/bot.html)',
  'curl/8.4.0',
  'python-requests/2.31.0',
  'HeadlessChrome/120.0.0.0',
];

test('a phone is never a press — neither installer runs there', () => {
  for (const ua of MOBILE) {
    assert.equal(countsAsPress(ua), false, ua);
  }
});

test('anything without a Mozilla/ token is a program, named or not', () => {
  // Every real browser still sends it. Default-deny catches the agents that
  // announce nothing — which is what DL_BOT_RE could never do.
  for (const ua of NOT_BROWSER_SHAPED) {
    assert.equal(countsAsPress(ua), false, ua);
  }
});

test('a desktop browser is a press', () => {
  for (const ua of DESKTOP) {
    assert.equal(countsAsPress(ua), true, ua);
  }
});

test('agents that announce themselves are not presses', () => {
  for (const ua of ANNOUNCED_BOTS) {
    assert.equal(countsAsPress(ua), false, ua);
  }
});

test('no user-agent at all is not a person', () => {
  assert.equal(countsAsPress(''), false);
  assert.equal(countsAsPress(null), false);
  assert.equal(countsAsPress(undefined), false);
});

test('"Mobile" inside a desktop Safari string does not disqualify it', () => {
  // Guard against widening the mobile pattern until it eats desktop traffic.
  // Linux x86_64 is a desktop; the word "Mobile" appears in no part of it.
  assert.equal(
    countsAsPress('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15'),
    true,
  );
});

// ── The wiring, not just the rule ─────────────────────────────────────
// countsAsPress being right is worth nothing if handleDownload stops asking
// it. Deleting `human &&` from the call site leaves every test above green,
// so these drive the handler itself against a fake KV and assert on the keys
// that actually get written.

import { handleDownload } from '../relay/worker.js';

const fakeEnv = () => {
  const store = new Map([['dlurl:mac', 'https://example.test/app.dmg']]);
  return {
    PINGS: {
      get: async (k) => (store.has(k) ? store.get(k) : null),
      put: async (k, v) => { store.set(k, v); },
      list: async () => ({ keys: [], list_complete: true }),
    },
    _store: store,
  };
};

const fakeCtx = () => {
  const waits = [];
  return { waitUntil: (p) => waits.push(p), settle: () => Promise.all(waits) };
};

// A real click: browsers mark it Sec-Fetch-Mode: navigate. Pass null to
// model a script that fakes the user agent but not the navigation.
const req = (ua, mode = 'navigate') => ({
  headers: { get: (h) => ({ 'user-agent': ua, 'sec-fetch-mode': mode })[h.toLowerCase()] ?? null },
  cf: { country: 'SE' },
});

const dlKeys = (env) => [...env._store.keys()].filter((k) => k.startsWith('dl:') || k.startsWith('dlm:'));

test('a phone press goes to the releases page, not the installer, and is not counted', async () => {
  const env = fakeEnv(); const ctx = fakeCtx();
  const res = await handleDownload(req('Mozilla/5.0 (Linux; Android 10; SM-A715F)'), env, ctx, 'mac');
  await ctx.settle();
  assert.equal(res.status, 302, 'nobody is refused');
  assert.match(res.headers.get('location'), /\/releases\/latest$/, 'lands on the releases page');
  assert.notEqual(res.headers.get('location'), 'https://example.test/app.dmg', 'never the asset itself');
  assert.deepEqual(dlKeys(env), [], 'nothing was counted');
});

// Filtered requests must never reach an asset URL: GitHub counts every asset
// fetch with no filter, which is how bots inflated "All downloads".
for (const ua of ['MSH PDFMIN/1', '', 'Mozilla/5.0 (compatible; Barkrowler/0.9; +https://babbar.tech/crawler)']) {
  test(`a filtered agent never gets the installer: ${JSON.stringify(ua)}`, async () => {
    const env = fakeEnv(); const ctx = fakeCtx();
    const res = await handleDownload(req(ua), env, ctx, 'mac');
    await ctx.settle();
    assert.match(res.headers.get('location'), /\/releases\/latest$/);
  });
}

test('a desktop press is counted', async () => {
  const env = fakeEnv(); const ctx = fakeCtx();
  const res = await handleDownload(req('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605'), env, ctx, 'mac');
  await ctx.settle();
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://example.test/app.dmg', 'a person gets the installer');
  assert.deepEqual(dlKeys(env).sort(), ['dl:' + new Date().toISOString().slice(0,10).replace(/-/g,'') + ':mac:SE',
                                        'dlm:' + new Date().toISOString().slice(0,7) + ':mac:SE'].sort());
});

test('every press is fingerprinted, counted or not', async () => {
  const env = fakeEnv(); const ctx = fakeCtx();
  await handleDownload(req('Mozilla/5.0 (Linux; Android 10; SM-A715F)'), env, ctx, 'mac');
  await ctx.settle();
  const ua = [...env._store.keys()].filter((k) => k.startsWith('ua:'));
  assert.equal(ua.length, 1, 'the excluded press is still visible');
  assert.match(ua[0], /:filtered:mac:/);
});

test('a desktop browser on Tor is treated as filtered: releases page, not counted', async () => {
  const env = fakeEnv(); const ctx = fakeCtx();
  const torReq = { ...req('Mozilla/5.0 (Windows NT 10.0; rv:128.0) Gecko/20100101 Firefox/128.0'), cf: { country: 'T1' } };
  const res = await handleDownload(torReq, env, ctx, 'mac');
  await ctx.settle();
  assert.match(res.headers.get('location'), /\/releases\/latest$/);
  assert.deepEqual(dlKeys(env), [], 'nothing was counted');
});

test('a desktop agent without a real click gets the releases page and is not counted', async () => {
  const env = fakeEnv(); const ctx = fakeCtx();
  const res = await handleDownload(req('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', null), env, ctx, 'mac');
  await ctx.settle();
  assert.match(res.headers.get('location'), /\/releases\/latest$/);
  assert.deepEqual(dlKeys(env), [], 'nothing was counted');
});

// ── New installs: first: true on the app's first-ever ping ────────────
import { handlePing, handlePingStats } from '../relay/worker.js';

const pingReq = (body) => ({
  json: async () => body,
  headers: { get: () => null },
  cf: { country: 'SE' },
  url: 'https://relay.test/ping/stats',
});
const inKeys = (env) => [...env._store.keys()].filter((k) => k.startsWith('in:') || k.startsWith('inm:'));

test('a first ping counts one new install, daily and monthly', async () => {
  const env = fakeEnv();
  const res = await handlePing(pingReq({ platform: 'mac', version: '1.6.0', first: true }), env, fakeCtx());
  assert.equal(res.status, 200);
  assert.equal(inKeys(env).length, 2);
  for (const k of inKeys(env)) assert.equal(env._store.get(k), '1');
});

test('an ordinary ping, or a first that is not literally true, counts no install', async () => {
  for (const first of [undefined, false, 'true', 1]) {
    const env = fakeEnv();
    await handlePing(pingReq({ platform: 'win', version: '1.6.0', first }), env, fakeCtx());
    assert.deepEqual(inKeys(env), [], `first=${JSON.stringify(first)}`);
  }
});

// ── Pressed both buttons (2026-12-26) ──────────────────────────────────
const DESK = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15';
const fromIp = (ip, ua = DESK) => ({
  headers: { get: (h) => ({ 'user-agent': ua, 'sec-fetch-mode': 'navigate', 'cf-connecting-ip': ip })[h.toLowerCase()] ?? null },
  cf: { country: 'US' },
});
const counts = (env) => Object.fromEntries([...env._store].filter(([k]) => k.startsWith('dl:')).map(([k, v]) => [k.split(':')[2], v]));

test('Mac then PC from one visitor: neither counted, the second gets the releases page', async () => {
  const env = fakeEnv(); env._store.set('dlurl:pc', 'https://example.test/app.exe');
  const ctx = fakeCtx();
  const a = await handleDownload(fromIp('1.2.3.4'), env, ctx, 'mac'); await ctx.settle();
  assert.equal(a.headers.get('location'), 'https://example.test/app.dmg', 'the first press gets its file');
  const b = await handleDownload(fromIp('1.2.3.4'), env, ctx, 'pc'); await ctx.settle();
  assert.match(b.headers.get('location'), /\/releases\/latest$/);
  assert.deepEqual(counts(env), { mac: '0' }, 'the first press is uncounted too');
});

test('two different visitors pressing different buttons both count', async () => {
  const env = fakeEnv(); env._store.set('dlurl:pc', 'https://example.test/app.exe');
  const ctx = fakeCtx();
  await handleDownload(fromIp('1.1.1.1'), env, ctx, 'mac'); await ctx.settle();
  await handleDownload(fromIp('2.2.2.2'), env, ctx, 'pc'); await ctx.settle();
  assert.deepEqual(counts(env), { mac: '1', pc: '1' });
});

test('the same button twice is not a pair', async () => {
  const env = fakeEnv(); const ctx = fakeCtx();
  await handleDownload(fromIp('3.3.3.3'), env, ctx, 'mac'); await ctx.settle();
  await handleDownload(fromIp('3.3.3.3'), env, ctx, 'mac'); await ctx.settle();
  assert.deepEqual(counts(env), { mac: '2' });
});
