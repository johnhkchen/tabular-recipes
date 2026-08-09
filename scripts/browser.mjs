/*
 * Serving the build to a real browser, talking to it, and walking every page of it once.
 *
 * This is the plumbing scripts/check-overflow.mjs invented and scripts/check-touch.mjs needs
 * too: a static file server that understands the build's directory-index shape, a headless
 * Chrome on a throwaway profile, a DevTools client small enough to read, the one piece of
 * hard-won knowledge in the whole arrangement — how to make a viewport override actually take —
 * and, since T-017-02, the traversal itself.
 *
 * The traversal is here because it was written twice and run twice. Both checkers walked the same
 * 778 routes at the same three widths to ask one question each, and the page load is what a sweep
 * costs — the probe is under a millisecond of it. `sweep()` at the bottom of this file walks once
 * and asks whichever questions it was handed.
 *
 * It knows about browsers and files. It still knows nothing about overflow, tap targets, recipes
 * or this site; each checker keeps its own probe, its own words and its own opinions, and this
 * file cannot tell them apart. Nothing here is imported by the site, and `astro build` never sees
 * this file.
 */
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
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

/**
 * How long a reply may take before this stops waiting for one, in milliseconds.
 *
 * MEASURED, NOT CHOSEN. Two full sweeps were run with every `send()` timed — 14,197 calls without
 * `--shots` and 16,531 with — and **the slowest legitimate call in either was 544.51 ms**: the one
 * `Target.attachToTarget` that opens the page. Nothing else came close. `Runtime.evaluate` peaked
 * at 34.02 ms across 7,009 calls, `Page.navigate` at 18.00 ms across 2,511, and
 * `Emulation.setDeviceMetricsOverride` at 11.16 ms across 4,674. Medians are under a millisecond.
 *
 * `Page.captureScreenshot` is the one call whose cost is a function of the page rather than of a
 * message round trip, and it measures that way: median 53.10 ms, 99th percentile 90.95 ms, **peak
 * 201.01 ms** over 2,334 shots, on `/menu/bowl-shop/` and `/menu/bakery/` — the longest documents
 * in the collection. Six times the slowest `evaluate`, so it gets its own budget; it is a debugging
 * mode, and a false timeout there is worse than a slow one.
 *
 * **10 seconds is 18× the slowest call ever observed and 294× the slowest `evaluate`; 30 seconds is
 * 149× the slowest screenshot.** A CI runner is about three times slower than the machine those
 * numbers came from — T-015-04's green sweep did 4,260 page views in 422s where this does 2,334 in
 * 75 — and the headroom survives that with a factor of six still in hand.
 *
 * These are not patience and they are not a retry. Past this, the reply is not late: it is not
 * coming. §7 of docs/knowledge/what-the-checks-cost.md is the run that established that.
 */
export const REPLY_BUDGET = { default: 10000, 'Page.captureScreenshot': 30000 };

const budgetFor = (method) => REPLY_BUDGET[method] ?? REPLY_BUDGET.default;

/* A DevTools client small enough to read: send by id, resolve by id, fan events out by method. */
export class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.waiting = new Map();
    this.watchers = new Map();
    /* The sentence that explains every rejection after the socket goes; null while it is alive. */
    this.lost = null;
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
    /*
     * THE SOCKET IS WATCHED FOR ITS WHOLE LIFE, NOT ONLY WHILE IT IS BEING OPENED.
     *
     * These two listeners are the whole of §7's fix. Without them a CDP socket that goes away
     * mid-run leaves every pending send unsettled and every later one too, the event loop empties,
     * and the process sits at 0.0% CPU until somebody kills it — three of nine sweeps, and on an
     * agent's machine somebody arrives an hour later.
     *
     * §7 also records the distinction worth keeping: when the browser goes away in a way the client
     * NOTICES, this file already behaves correctly — sweep() catches, prints `Could not finish:`
     * and the by-hand instructions, and exits 2. So the bug was specifically silent failure, and
     * watching the socket turns the silent case into the case that already worked.
     */
    socket.addEventListener('close', (event) =>
      this.lose(`the browser's DevTools socket closed (${event.code}${event.reason ? `: ${event.reason}` : ''})`),
    );
    socket.addEventListener('error', () => this.lose(`the browser's DevTools socket errored`));
  }
  /*
   * The socket has gone. Every caller waiting on a reply is told so now, and every caller after
   * this one is told so immediately — rather than each waiting out a budget of its own for a reply
   * this already knows is not coming.
   *
   * Once only: a socket usually errors and then closes, and the first sentence is the true one.
   * NOT A RECONNECT. Whatever went wrong is diagnosable exactly once, and reconnecting turns that
   * into an intermittent fault, which is the condition this defect was hardest to find under.
   */
  lose(why) {
    if (this.lost) return;
    this.lost = why;
    const pending = [...this.waiting.values()];
    this.waiting.clear();
    for (const one of pending) one.fail(new Error(why));
  }
  static async connect(url) {
    const socket = new WebSocket(url);
    /* A handshake that never completes is the same hour as a reply that never arrives, so it gets
     * the same budget. `launch()` above has already waited up to 20s for Chrome to name this URL. */
    await new Promise((ok, fail) => {
      const giveUp = setTimeout(() => {
        socket.close();
        fail(new Error(`the DevTools socket at ${url} did not open within ${REPLY_BUDGET.default / 1000}s`));
      }, REPLY_BUDGET.default);
      const settle = (go, value) => {
        clearTimeout(giveUp);
        go(value);
      };
      socket.addEventListener('open', () => settle(ok), { once: true });
      socket.addEventListener(
        'error',
        () => settle(fail, new Error(`the DevTools socket at ${url} errored while opening`)),
        { once: true },
      );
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
  /*
   * EVERY SEND SETTLES. There are exactly four ways out of here and no fifth:
   *
   *   - a reply carrying this id, which is the message handler above;
   *   - an error carrying this id, same handler, which is what a CDP -32001 already did;
   *   - the socket closing or erroring, which is lose() above;
   *   - the budget, which is the timer here.
   *
   * The timer is the backstop rather than the mechanism. §7's socket vanished without anything
   * noticing — `lsof` showed the node process holding no connection to Chrome's debugging port at
   * all — so a watched socket is what turns that into an error, and this is what catches the case
   * where even the watch says nothing. A send that reaches its budget names its own method, because
   * §7's whole diagnosis rested on knowing which call stopped.
   */
  send(method, params = {}, sessionId) {
    if (this.lost) return Promise.reject(new Error(`${method} was not sent: ${this.lost}`));
    const id = ++this.nextId;
    const budget = budgetFor(method);
    return new Promise((ok, fail) => {
      const giveUp = setTimeout(() => {
        this.waiting.delete(id);
        fail(new Error(`${method} did not answer within ${budget / 1000}s`));
      }, budget);
      /* A reply that arrives after the timer finds nothing waiting, which the handler above
       * already tolerates: it returns rather than settling a promise twice. */
      this.waiting.set(id, {
        ok: (result) => {
          clearTimeout(giveUp);
          ok(result);
        },
        fail: (problem) => {
          clearTimeout(giveUp);
          fail(problem);
        },
      });
      try {
        this.socket.send(JSON.stringify({ id, method, params, sessionId }));
      } catch (problem) {
        clearTimeout(giveUp);
        this.waiting.delete(id);
        fail(new Error(`${method} could not be sent: ${problem.message}`));
      }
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

/* ---- the walk both questions used to make separately --------------------- */

/**
 * The three widths this site is checked at, in one place because two files reach them.
 *
 * They used to be reached by two mechanisms: `check-overflow.mjs` defaulted to `375` and was
 * handed the other two on the command line by `package.json`, while `check-touch.mjs` defaulted to
 * all three and was handed none. The same three widths either way, and no reader could see that
 * from either file. T-015-01 had to count navigations to find the third one; `3956ace` put it in
 * `check-touch`'s default; this puts both defaults in the same line of code.
 *
 * 375 is the narrowest phone worth drawing for and 390 is the common one. 768 is on the far side
 * of `snug` (44rem), which is where check-touch's fourth claim lives: the pinned ingredient column
 * is a narrow-width behaviour and a width above the breakpoint is the only way to catch it
 * leaking. Drop it and that claim stops being made — check-touch says so out loud when it is gone.
 */
export const WIDTHS = [375, 390, 768];

/**
 * The flags a sweep takes, parsed the same way for whichever question is asked.
 *
 * `flag` comes back with it because `--shots` belongs to one question and nothing here should
 * pretend otherwise.
 */
export function options(argv) {
  const flag = (name, fallback) => {
    const i = argv.indexOf(`--${name}`);
    return i === -1 ? fallback : argv[i + 1];
  };
  return {
    flag,
    root: resolve(ROOT, flag('root', 'dist')),
    widths: String(flag('width', WIDTHS.join(','))).split(',').map(Number),
    also: String(flag('also', '')).split(',').filter(Boolean),
    only: argv.filter((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--')),
  };
}

/*
 * A build that changed underneath the sweep serves some pages with their stylesheet and some
 * without, and an unstyled page has neither an overflow-x: auto nor a 44px control on it.
 * Whatever this run found, it is not evidence — in either direction. Two tickets in S-004 chased a
 * page reported by exactly this race, so it is named rather than left to be rediscovered a third
 * time.
 *
 * One sentence, said from one place. It was already written twice, identically, in the two
 * checkers; now there is one walk, so there is one copy of it.
 */
const notEvidence = (root) => {
  console.error(
    `\n${relative(ROOT, root)}/ changed while this was reading it — a build running alongside, ` +
      `most likely. Nothing above is evidence either way. Re-run against a build standing still.`,
  );
};

/**
 * ONE TRAVERSAL, HOWEVER MANY QUESTIONS ARE BEING ASKED OF IT.
 *
 * Every page in this collection used to be loaded twice: `check-overflow` walked 778 routes at
 * three widths and exited, then `check-touch` launched a second Chrome and walked the same 2,334
 * loads to ask its own question. The two runs came within 0.9% of one another, which is the whole
 * argument — the load is the cost and the probe is not. §6 of `what-the-checks-cost.md` priced one
 * load at 184.37 ms of which the probe was 0.97 ms. So the second sweep bought one extra
 * `evaluate` per page and paid for a whole second navigation to get it.
 *
 * This walks once and asks each question in turn on the page that is already open. Nothing is
 * dropped: the same routes, the same widths, the same probes, the same words, the same exit codes.
 *
 * A QUESTION is an object the checkers own; this file never learns what any of them mean:
 *
 *   name       what it is called on the command line
 *   probe      one expression, evaluated once per page view, returning everything it needs
 *   look       (seen, at) — say what is wrong, in its own vocabulary, and count it
 *   faults     () — how many it has found, so the exit code can be the pair's
 *   summary    ({ widths, skipped }) — its own last line
 *   start?     (widths) — anything to say or make before the walk begins
 *   prepare?   (page, at) — for a question whose page is not the page that loaded. May navigate
 *              again; `false` means it could not get there and this page is dropped
 *   after?     (page, at) — anything to do with the page once this question has looked
 *   finish?    ({ poisoned }) — anything to write once the walk is over
 *
 * `at` is `{ route, width, metrics, url }`. Questions are asked in the order they were named, and
 * each one gets the page as the one before it left it — so a question that re-navigates (seeding
 * `/list/`) does it after the questions in front of it have had their look at the page as loaded.
 *
 * Returns the exit code, and the caller exits with it: 0 nothing found, 1 something found, 2 could
 * not look. `2` is the one that has to survive a merge, because `ci.yml` and a dozen ticket
 * criteria read it: no build, no browser, a CDP error, or a build that moved mid-walk.
 */
export async function sweep({ root, widths, only = [], questions }) {
  if (!existsSync(root)) {
    console.error(`No build at ${relative(ROOT, root)}/. Run: npm run build`);
    console.error(BY_HAND);
    return 2;
  }
  if (!existsSync(CHROME)) {
    console.error(`No browser at ${CHROME}. Set CHROME_BIN to one, or install Chrome.`);
    console.error(BY_HAND);
    return 2;
  }

  const walking = only.length ? only : routes(root);
  for (const question of questions) await question.start?.(widths);

  const build = watchBuild(root);
  const { server, port } = await serve(root);
  let chrome;
  let visited = 0;
  let skipped = 0;
  let poisoned = false;
  /*
   * Which page view this is on, counted from the attempt rather than from the success, so a run
   * that stops can say where. §7's diagnosis rested entirely on knowing it was load 1,463 — a
   * failure that only says the browser went away is a failure nobody can look into afterwards.
   */
  let opened = 0;
  let where = null;

  try {
    chrome = await launch();
    const page = await open(chrome.wsUrl);
    const base = `http://127.0.0.1:${port}`;

    walk: for (const width of widths) {
      const metrics = viewport(width);
      for (const route of walking) {
        const url = `${base}${route}`;
        opened++;
        where = `${route} at ${width}px, page view ${opened} of ${walking.length * widths.length}`;
        /*
         * The viewport has to be re-asserted after the navigation and checked, or the page
         * measures itself at Chrome's 980px fallback and reads as an overflow that is not there.
         * page.go() does that and says whether it held.
         */
        if (!(await page.go(url, metrics))) {
          console.error(`could not hold ${route} at ${width}px — skipped`);
          skipped++;
          continue;
        }

        const at = { route, width, metrics, url };
        let dropped = false;
        for (const question of questions) {
          if (question.prepare && (await question.prepare(page, at)) === false) {
            dropped = true;
            break;
          }
          question.look(await page.evaluate(question.probe), at);
          if (question.after) await question.after(page, at);
        }
        if (dropped) continue;

        visited++;
        /* The build is asked here, not only at the end: a run reading a moving build is not
         * evidence, and there is no reason to spend two more minutes finding that out. Every
         * hundred pages, so a poisoned run stops in seconds rather than after the full walk. */
        if (visited % 100 === 0) {
          console.error(`  …${visited} pages`);
          if (build.moved()) {
            poisoned = true;
            break walk;
          }
        }
      }
    }

    for (const question of questions) await question.finish?.({ poisoned });
  } catch (problem) {
    /*
     * A TIMEOUT IS NOT A VERDICT ON ANYBODY'S MARKUP. This is the *could not look* path — 2, the
     * same code as a missing build, a missing browser and the CDP errors this already caught — and
     * nothing that lands here is counted as a fault or printed in a question's vocabulary. What is
     * added is where it stopped, because the message alone says which call and that is half a
     * diagnosis.
     */
    console.error(`Could not finish: ${problem.message}${where ? ` — ${where}` : ''}`);
    console.error(BY_HAND);
    chrome?.child.kill();
    server.close();
    return 2;
  }

  chrome.child.kill();
  server.close();

  if (poisoned || build.moved()) {
    notEvidence(root);
    return 2;
  }

  for (const question of questions) console.log(question.summary({ widths, skipped }));
  const faults = questions.reduce((n, question) => n + question.faults(), skipped);
  return faults === 0 ? 0 : 1;
}

/**
 * The other half of a checker's `main`: which questions were asked, in the order they were named.
 *
 * `--also touch` on check-overflow, or `--also overflow` on check-touch, loads the other file for
 * its question and nothing else — the loaded file starts no walk of its own, because it is not the
 * one node was given. Asking for a question twice gets it once.
 */
export async function asked(own, names, elsewhere) {
  const questions = [own];
  for (const name of names) {
    if (!(name in elsewhere)) {
      console.error(`No question called "${name}". There is ${Object.keys(elsewhere).join(' and ')}.`);
      process.exit(2);
    }
    const question = (await import(elsewhere[name])).question;
    if (!questions.includes(question)) questions.push(question);
  }
  return questions;
}
