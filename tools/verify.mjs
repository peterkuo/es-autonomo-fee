import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class ES-only es + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'es']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['es-ES', 'en-US']), 'es');
  assert.equal(detectLanguage(['es-419', 'en']), 'es');
  assert.equal(detectLanguage(['en-GB', 'es']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'es']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'es']), 'en');
  assert.equal(detectLanguage([], 'es'), 'es');
});

test('RETA 15-tier math, 7% generic deduction, Tarifa Plana €80, and quarterly IRPF', () => {
  assert.equal(calc.AUTONOMO_TIERS.length, 15);

  // Tier 1 boundary: gross 600, expenses 0 -> 7% ded -> 558.00 -> Tier 1 (baseMin 653.59 * 31.5% = 205.88)
  const t1 = calc.calculateAutonomo({ grossMonthly: 600, expensesMonthly: 0, plan: 'standard', irpfMode: 'm130', yearRule: '2026' });
  assert.equal(t1.computableNetMonthly, 558);
  assert.equal(t1.tier.tier, 1);
  assert.equal(t1.ssQuotaMonthly, 205.88);

  // Generic 7% deduction places gross 2500, exp 400 -> preNet 2100 -> -7% = 1953 -> Tier 8 (1850.01 - 2030)
  const mid = calc.calculateAutonomo({ grossMonthly: 2500, expensesMonthly: 400, plan: 'standard', irpfMode: 'm130', yearRule: '2026' });
  assert.equal(mid.preNetMonthly, 2100);
  assert.equal(mid.genericDedMonthly, 147);
  assert.equal(mid.computableNetMonthly, 1953);
  assert.equal(mid.tier.tier, 8);
  assert.equal(mid.ssQuotaMonthly, 380.88);
  assert.ok(mid.irpfQuarterly > 0);
  assert.ok(mid.netTakeHomeMonthly > 0 && mid.netTakeHomeMonthly < 2100);

  // Tier 15 top bracket (> 6000 computable net) -> baseMin 1928.10 * 31.5% = 607.35
  const top = calc.calculateAutonomo({ grossMonthly: 8000, expensesMonthly: 500, plan: 'standard', irpfMode: 'ret15', yearRule: '2026' });
  assert.equal(top.computableNetMonthly, 6975);
  assert.equal(top.tier.tier, 15);
  assert.equal(top.ssQuotaMonthly, 607.35);
  assert.equal(top.irpfMonthly, 1200);
  assert.equal(top.irpfQuarterly, 3600);

  // Tarifa Plana €80 overrides SS quota & tracks savings vs standard tier
  const tp = calc.calculateAutonomo({ grossMonthly: 2500, expensesMonthly: 400, plan: 'tarifa_plana', irpfMode: 'ret7', yearRule: '2026' });
  assert.equal(tp.ssQuotaMonthly, 80);
  assert.equal(tp.tarifaSavingsMonthly, 300.88);
  assert.equal(tp.irpfMonthly, 175);
  assert.equal(tp.irpfQuarterly, 525);

  // Societario 3% deduction & 2025 rate (31.4%)
  const soc = calc.calculateAutonomo({ grossMonthly: 2500, expensesMonthly: 400, autonomoType: 'societario', yearRule: '2025' });
  assert.equal(soc.computableNetMonthly, 2037); // 2100 * 0.97 -> Tier 9 (2030.01 - 2330)
  assert.equal(soc.tier.tier, 9);
  assert.equal(soc.ssQuotaMonthly, 400.20); // 1274.51 * 0.314 = 400.196 -> 400.20
});

test('one portable file with same version, full license, and R053/moreApps placement', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=es-autonomo-fee&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'es-autonomo-fee');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=es'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/es-autonomo-fee/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=es&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/es-autonomo-fee/');
    assert.equal(u.searchParams.get('t'), 'es-autonomo-fee');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///es-autonomo-fee/index.html', 'http://localhost/es-autonomo-fee/',
    'https://example.org/es-autonomo-fee/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:es-autonomo-fee:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit runtime, LAW_META reviewDue, and independent oracles match exactly', () => {
  const page = read('index.html');
  assert.match(page, /<script defer src="\.\/calc-kit\.js"><\/script>\s*<script defer src="\.\/calc-descriptor\.js"><\/script>\s*<script defer src="\.\/calc\.js"><\/script>/);
  assert.ok(calc.LAW_META && calc.LAW_META.region === 'ES');
  for (const key of ['region', 'taxYear', 'effectiveFrom', 'reviewDue', 'authority', 'officialUrl']) {
    assert.ok(calc.LAW_META[key], 'LAW_META missing ' + key);
  }
  assert.equal(calc.checkLawReviewNotice(new Date('2027-01-10T12:00:00Z')).due, false);
  assert.equal(calc.checkLawReviewNotice(new Date('2027-01-20T12:00:00Z')).due, true);

  const ck = createRequire(import.meta.url)('../calc-kit.js');
  const cd = createRequire(import.meta.url)('../calc-descriptor.js');
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const engine = ck.createCalculatorEngine(cd);

  for (const oc of oracleDoc.cases) {
    const res = engine.evaluate(oc.input, { evaluationDate: oc.evaluationDate });
    assert.equal(res.actionsAllowed, true, oc.id);
    for (const [k, v] of Object.entries(oc.expected)) {
      const got = typeof res.snapshot.outputs[k] === 'bigint' ? res.snapshot.outputs[k].toString() : res.snapshot.outputs[k];
      assert.equal(got, v, `${oc.id}.${k}`);
    }
    const viaAdapter = calc.calculateAutonomo({
      grossMonthly: Number(oc.input.grossMonthly),
      expensesMonthly: Number(oc.input.expensesMonthly),
      plan: oc.input.plan,
      irpfMode: oc.input.irpfMode,
      autonomoType: oc.input.autonomoType,
      yearRule: oc.input.yearRule
    }, { evaluationDate: oc.evaluationDate });
    assert.equal(Math.round(viaAdapter.ssQuotaMonthly * 100), Number(res.snapshot.outputs.ssQuotaMonthly), `${oc.id}.adapter.ss`);
    assert.equal(Math.round(viaAdapter.netTakeHomeMonthly * 100), Number(res.snapshot.outputs.netTakeHomeMonthly), `${oc.id}.adapter.net`);
  }

  // Conservation properties across key scenarios
  for (const s of [
    { grossMonthly: 2500, expensesMonthly: 400, plan: 'standard', irpfMode: 'm130', autonomoType: 'individual', yearRule: '2026' },
    { grossMonthly: 34288.70, expensesMonthly: 9781.65, plan: 'standard', irpfMode: 'ret15', autonomoType: 'individual', yearRule: '2025' },
    { grossMonthly: 48899.38, expensesMonthly: 48303.88, plan: 'tarifa_plana', irpfMode: 'ret15', autonomoType: 'societario', yearRule: '2025' },
    { grossMonthly: 0, expensesMonthly: 400, plan: 'standard', irpfMode: 'm130', autonomoType: 'individual', yearRule: '2026' }
  ]) {
    const r = calc.calculateAutonomo(s);
    assert.equal(Math.round((r.preNetMonthly - r.genericDedMonthly) * 100), Math.round(r.computableNetMonthly * 100));
    assert.equal(Math.round((r.ssQuotaMonthly + r.irpfMonthly) * 100), Math.round(r.totalContribMonthly * 100));
    assert.equal(Math.round((r.netTakeHomeMonthly + r.totalContribMonthly + s.expensesMonthly) * 100), Math.round(s.grossMonthly * 100));
    assert.equal(Math.round(r.quarterlyReserve * 100), Math.round(r.totalContribMonthly * 300));
  }

  // Legacy state.v1 normalization + corrupt storage resilience
  const migrated = calc.normalizeConfig({ grossMonthly: '3250.50', expensesMonthly: 400, plan: 'tarifa_plana', irpfMode: 'ret7', autonomoType: 'societario', yearRule: '2025', inspectTier: 9 });
  assert.deepEqual(migrated, { grossMonthly: 3250.5, expensesMonthly: 400, plan: 'tarifa_plana', irpfMode: 'ret7', autonomoType: 'societario', yearRule: '2025', inspectTier: 9 });
  const fallback = calc.normalizeConfig({ grossMonthly: -5, expensesMonthly: 'bad', plan: 'unknown', irpfMode: 'bad', inspectTier: 0 });
  assert.equal(fallback.grossMonthly, 0);
  assert.equal(fallback.expensesMonthly, 400);
  assert.equal(fallback.plan, 'standard');
  assert.equal(fallback.irpfMode, 'm130');
  assert.equal(fallback.inspectTier, 0);
});
