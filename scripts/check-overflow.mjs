/*
 * Opens the built site in a real browser at a phone's width and says which pages scroll
 * sideways. Writes nothing.
 *
 *   npm run build
 *   node scripts/check-overflow.mjs                        # every page, at 375px, 390px and 768px
 *   node scripts/check-overflow.mjs --width 375            # one width
 *   node scripts/check-overflow.mjs / /list/ /miso-ramen/  # a few pages
 *   node scripts/check-overflow.mjs --shots shots/before   # PNGs + hashes, for a before/after
 *   node scripts/check-overflow.mjs --also touch           # both questions, one traversal
 *
 * Exits 0 if nothing scrolls, 1 if something does, 2 if it could not look (no build, no
 * browser, or the build moved underneath the run) — in which case it prints how to check by
 * hand instead.
 *
 * Why a script and not a test: it needs a browser to measure real layout, and adding one to
 * package.json is both a dependency this project does not otherwise have and something a CI
 * container may not be able to run. So it uses the Chrome already on the machine, talks to it
 * over the DevTools protocol with node's built-in WebSocket, and stays out of `npm run verify`.
 * `npm run verify:mobile` is where it and its sibling live. Nothing here is imported by the
 * site; the build never sees this file.
 *
 * The serving, the browser talk and the walk itself live in scripts/browser.mjs, shared with
 * check-touch.mjs. THIS FILE IS A QUESTION, NOT A SWEEP: the probe below, the words it prints and
 * the shots are all it owns. Run it and it asks its question over one traversal; add
 * `--also touch` and check-touch's question is asked on the same page loads, which is what
 * `npm run verify:mobile` does. Either way the walk is the same walk.
 *
 * The rule it enforces, from S-004: no horizontal scroll on <body>, anywhere, at any width. A
 * surface that must scroll sideways does it inside its own container — the table already does,
 * via .table-scroll.
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, asked, options, sweep } from './browser.mjs';

/* ---- arguments ----------------------------------------------------------- */

/* Widths, root and routes are parsed for every question the same way — browser.mjs's options().
 * `--shots` is this question's alone, so it is read here. */
const { flag, root, widths, also, only } = options(process.argv.slice(2));
const shots = flag('shots', null);

/*
 * Everything one page has to say, in a single evaluate.
 *
 * Two distinctions the numbers are useless without:
 *
 *   - Left is not right. The skip link sits at left: -9999px on every page and creates no
 *     scrollable area in a left-to-right document. Counting it would fail all 682 pages.
 *   - Inside a scroller is not overflow. The table is deliberately wider than a phone and
 *     scrolls within .table-scroll; that is the pattern the whole story is built on, not a
 *     fault. So each escaping element is tagged with the nearest ancestor that scrolls it.
 */
const PROBE = `(() => {
  const root = document.documentElement;
  const width = root.clientWidth;
  const past = [];
  for (const el of document.querySelectorAll('body *')) {
    const box = el.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) continue;
    if (box.right <= width + 0.5 && box.left >= -0.5) continue;
    let scroller = null;
    for (let up = el.parentElement; up; up = up.parentElement) {
      const overflow = getComputedStyle(up).overflowX;
      if (overflow === 'auto' || overflow === 'scroll' || overflow === 'hidden') { scroller = up; break; }
    }
    const name = el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className;
    past.push({
      tag: el.tagName.toLowerCase(),
      cls: String(name || '').trim(),
      left: Math.round(box.left),
      right: Math.round(box.right),
      held: scroller ? scroller.tagName.toLowerCase() + (scroller.className ? '.' + String(scroller.className).trim().split(/\\s+/).join('.') : '') : null,
    });
  }
  return {
    width,
    scrollWidth: root.scrollWidth,
    scrolls: root.scrollWidth > width,
    loose: past.filter((p) => p.right > width + 0.5 && !p.held),
    held: past.filter((p) => p.held).length,
    offLeft: past.filter((p) => p.left < -0.5 && p.right <= width + 0.5).length,
  };
})()`;

/* ---- the question -------------------------------------------------------- */

let views = 0;
let failures = 0;
const manifest = [];

/** What browser.mjs's walk asks on every page it opens, and what this file says back. */
export const question = {
  name: 'overflow',
  probe: PROBE,
  faults: () => failures,

  async start() {
    if (shots) await mkdir(resolve(ROOT, shots), { recursive: true });
  },

  look(seen, { route, width }) {
    views++;
    if (seen.scrolls || seen.loose.length > 0) {
      failures++;
      console.log(
        `SCROLLS  ${width}px  ${route}  (${seen.scrollWidth}px of content in a ${seen.width}px window)`,
      );
      for (const one of seen.loose) {
        console.log(`           <${one.tag}${one.cls ? ` class="${one.cls}"` : ''}> reaches ${one.right}px`);
      }
    }
  },

  /* A debugging mode, not the gate's path: a PNG per page view and a hash of each. */
  async after(page, { route, width }) {
    if (!shots) return;
    const shot = await page.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
    });
    const name = `${width}${route.replace(/\//g, '_') || '_'}.png`;
    await writeFile(join(resolve(ROOT, shots), name), Buffer.from(shot.data, 'base64'));
    manifest.push(`${createHash('sha256').update(shot.data).digest('hex')}  ${name}`);
  },

  /* No manifest off a build that moved: hashes of shots taken mid-build are the same lie. */
  async finish({ poisoned }) {
    if (!shots || poisoned) return;
    await writeFile(join(resolve(ROOT, shots), 'hashes.txt'), manifest.join('\n') + '\n');
    console.log(`\n${manifest.length} shots and their hashes in ${shots}/`);
  },

  summary({ widths, skipped }) {
    const widthList = widths.join('px, ') + 'px';
    const wrong = failures + skipped;
    return wrong === 0
      ? `\n${views} page views at ${widthList} — nothing scrolls sideways.`
      : `\n${views} page views at ${widthList} — ${wrong} scroll sideways.`;
  },
};

/* ---- run it, if this is the file node was given -------------------------- */

/*
 * Imported for its question — `--also overflow` over on check-touch.mjs — this file starts
 * nothing. Given to node, it sweeps: its own question first, then whatever `--also` names, all on
 * one traversal.
 */
const ELSEWHERE = {
  overflow: new URL('./check-overflow.mjs', import.meta.url).href,
  touch: new URL('./check-touch.mjs', import.meta.url).href,
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const questions = await asked(question, also, ELSEWHERE);
  process.exit(await sweep({ root, widths, only, questions }));
}
