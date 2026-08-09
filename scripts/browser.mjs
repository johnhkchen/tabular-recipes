/*
 * Serving the build to a real browser, and talking to it.
 *
 * This is the plumbing scripts/check-overflow.mjs invented and scripts/check-touch.mjs needs
 * too: a static file server that understands the build's directory-index shape, a headless
 * Chrome on a throwaway profile, a DevTools client small enough to read, and the one piece of
 * hard-won knowledge in the whole arrangement — how to make a viewport override actually take.
 *
 * It knows about browsers and files. It knows nothing about overflow, tap targets, recipes or
 * this site; each checker keeps its own probe and its own opinions. Nothing here is imported by
 * the site, and `astro build` never sees this file.
 */
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, extname, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdtemp } from 'node:fs/promises';

export const ROOT = resolve(import.meta.dirname, '..');

export const CHROME =
  process.env.CHROME_BIN ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export const BY_HAND = `
To check by hand instead: build, serve dist/, open a page, and in the console run

  document.documentElement.scrollWidth <= document.documentElement.clientWidth

with the device toolbar at 375px. If that is false, this finds the culprit:

  [...document.querySelectorAll('body *')]
    .filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
    .filter(el => !el.closest('.table-scroll'))

An element past the right edge is only a fault if no ancestor scrolls it — check the
computed overflow-x of its parents before believing it.

For a tap target, the same by hand:

  [...document.querySelectorAll('a[href], button, summary, input, label')]
    .filter(el => el.getBoundingClientRect().height < 44)
`;

/* ---- serving the build --------------------------------------------------- */

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

/*
 * astro.config.mjs builds with trailingSlash 'always' and format 'directory', so /list/ is
 * dist/list/index.html. Anything without an extension gets the same treatment.
 */
export async function serve(dir) {
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = extname(path) ? join(dir, path) : join(dir, path, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, port: server.address().port };
}

/** Every built page under a directory, `_astro` skipped. */
export function pages(dir, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '_astro') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) pages(path, found);
    else if (entry.name.endsWith('.html')) found.push(path);
  }
  return found;
}

/**
 * Every route a sweep has to visit, which is not the same as every page it built.
 *
 * T-016-04 gave each dish one page carrying a pane per vessel it was written for, and every pane
 * past the first is `hidden` the moment the page's own script runs. A sweep that visits only
 * `/pot-roast/` therefore never measures the Instant Pot's table — seven columns, the widest in
 * the collection, and so exactly the one worth measuring at 375px. Seventeen of the 58 vessels
 * are wider than the dish they sit under.
 *
 * So a page with more than one pane contributes one route per pane, the first without a fragment
 * because that is the one the page opens on. `src/components/Vessels.astro` reads `location.hash`
 * on load, so the fragment is what selects the pane; the server never sees it.
 *
 * Read off the built HTML rather than off the recipes, so a switcher added later is swept without
 * anybody having to remember this function exists.
 */
export function routes(dir) {
  const out = [];
  for (const file of pages(dir).sort()) {
    const route = '/' + relative(dir, file).replace(/index\.html$/, '');
    out.push(route);
    const panes = [...readFileSync(file, 'utf8').matchAll(/data-vessel-pane="([^"]+)"/g)].map(
      (m) => m[1],
    );
    for (const pane of panes.slice(1)) out.push(`${route}#${pane}`);
  }
  return out;
}

/*
 * A sweep serves files straight off disk, so a build running underneath it swaps pages out
 * mid-run. What that looks like is one page loading without its stylesheet — and an unstyled
 * <pre> has no overflow-x: auto, so it reads as a fault that is not there. Two tickets in S-004
 * chased exactly that ghost.
 *
 * So the newest mtime under the root is taken before the run and compared after it. This cannot
 * prevent the race; it can say the result is not to be believed, which is the difference between
 * a confusing failure and an accurate one.
 */
export function watchBuild(dir) {
  const newest = (at) => {
    let latest = 0;
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      const path = join(at, entry.name);
      latest = Math.max(latest, entry.isDirectory() ? newest(path) : statSync(path).mtimeMs);
    }
    return latest;
  };
  const before = newest(dir);
  return { moved: () => newest(dir) !== before };
}

/* ---- talking to Chrome --------------------------------------------------- */

export async function launch() {
  const profile = await mkdtemp(join(tmpdir(), 'b28-shot-'));
  const child = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const wsUrl = await new Promise((ok, fail) => {
    let said = '';
    const giveUp = setTimeout(() => fail(new Error('Chrome never reported a debugging port')), 20000);
    child.stderr.on('data', (chunk) => {
      said += chunk;
      const found = said.match(/ws:\/\/\S+/);
      if (found) {
        clearTimeout(giveUp);
        ok(found[0]);
      }
    });
    child.on('error', fail);
    child.on('exit', (code) => fail(new Error(`Chrome exited ${code}: ${said.slice(0, 300)}`)));
  });
  return { child, wsUrl };
}

/* A DevTools client small enough to read: send by id, resolve by id, fan events out by method. */
export class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.waiting = new Map();
    this.watchers = new Map();
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id != null) {
        const pending = this.waiting.get(message.id);
        this.waiting.delete(message.id);
        if (!pending) return;
        if (message.error) pending.fail(new Error(JSON.stringify(message.error)));
        else pending.ok(message.result);
      } else {
        /* A copy, so a watcher that removes itself in here cannot shift the list under the loop. */
        for (const watcher of [...(this.watchers.get(message.method) ?? [])]) watcher(message.params);
      }
    });
  }
  static async connect(url) {
    const socket = new WebSocket(url);
    await new Promise((ok, fail) => {
      socket.addEventListener('open', ok, { once: true });
      socket.addEventListener('error', fail, { once: true });
    });
    return new Cdp(socket);
  }
  on(method, watcher) {
    if (!this.watchers.has(method)) this.watchers.set(method, []);
    this.watchers.get(method).push(watcher);
  }
  /*
   * The other half of on(), and the reason it exists: a listener registered per navigation and
   * never removed means load event N invokes N closures. Nothing goes wrong that a caller can see
   * — each resolves a promise that has already settled — so a sweep simply gets slower the longer
   * it runs, which looks like Chrome getting tired and is very hard to diagnose later.
   */
  off(method, watcher) {
    const watchers = this.watchers.get(method);
    if (!watchers) return;
    const at = watchers.indexOf(watcher);
    if (at !== -1) watchers.splice(at, 1);
    if (watchers.length === 0) this.watchers.delete(method);
  }
  /* How many are registered right now, so a long run can show the count rather than assert it. */
  listeners(method) {
    return (this.watchers.get(method) ?? []).length;
  }
  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    return new Promise((ok, fail) => {
      this.waiting.set(id, { ok, fail });
      this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
}

/**
 * One attached page, with the three verbs a checker needs.
 *
 * `go` carries the knowledge: an Emulation.setDeviceMetricsOverride issued while a navigation is
 * in flight is quietly dropped, and the page then measures itself at Chrome's 980px fallback —
 * which reads as an overflow that is not there. So the override is re-asserted after the load
 * and checked until it holds. `go` returns false when it never did; a caller that ignores that
 * is measuring a lie.
 *
 * The ladder is five rungs deep and stays that way. What changed under T-015-03 is only the order
 * inside a rung: assert, **read**, and sleep only if the read was wrong. The load event has
 * already fired by then, so the override has usually taken by the first read and the sleep is
 * never reached — measured at 121.76ms and two thirds of a page load, so the reorder is the
 * cheapest thing this file could stop doing. A page that does need a second rung gets the same
 * 120ms between attempts and the same 600ms of patience before `go` gives up.
 */
export async function open(wsUrl) {
  const browser = await Cdp.connect(wsUrl);
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);
  await send('Page.enable');

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };

  /*
   * One navigation, and both of the things it holds are given back afterwards: the load watcher is
   * removed and the fallback timer cleared, in a `finally` so a throw out of Page.navigate cannot
   * leak either. Between navigations the Page.loadEventFired count is 0; during one it is 1.
   *
   * WHEN ONLY THE FRAGMENT MOVES, THERE IS NO LOAD TO WAIT FOR. `/carnitas/` to
   * `/carnitas/#vessel-instant-pot` is a same-document navigation: the browser fires hashchange
   * and moves the scroll position, and never fires `load`. Waiting for one costs the whole
   * 8-second fallback, and routes() emits those fragments directly after the page they belong
   * to — 58 of them, at three widths, which is 23 minutes of sitting still. So the URL on screen
   * is remembered, and a move that only changes the fragment goes via about:blank, which makes
   * the next one a real navigation with a real load event. Two extra loads of an empty document
   * per fragment; the alternative was a sweep three times as long.
   */
  let showing = null;

  const navigate = async (url) => {
    const sameDocument =
      showing !== null && showing.split('#')[0] === url.split('#')[0] && showing !== url;
    if (sameDocument) await navigateTo('about:blank');
    await navigateTo(url);
    showing = url;
  };

  const navigateTo = async (url) => {
    let watcher;
    let fallback;
    const loaded = new Promise((done) => {
      watcher = () => done();
      browser.on('Page.loadEventFired', watcher);
      fallback = setTimeout(done, 8000);
    });
    try {
      await send('Page.navigate', { url });
      await loaded;
    } finally {
      browser.off('Page.loadEventFired', watcher);
      clearTimeout(fallback);
    }
  };

  const go = async (url, metrics) => {
    await send('Emulation.setDeviceMetricsOverride', metrics);
    await navigate(url);
    for (let tries = 0; tries < 5; tries++) {
      await send('Emulation.setDeviceMetricsOverride', metrics);
      if ((await evaluate('document.documentElement.clientWidth')) === metrics.width) return true;
      await new Promise((r) => setTimeout(r, 120));
    }
    return false;
  };

  return {
    send,
    evaluate,
    navigate,
    go,
    on: (m, w) => browser.on(m, w),
    off: (m, w) => browser.off(m, w),
    listeners: (m) => browser.listeners(m),
  };
}

/** The metrics object every checker wants: a width, a tall window, no device pretence. */
export const viewport = (width, height = 1200) => ({
  width,
  height,
  deviceScaleFactor: 1,
  mobile: false,
});
