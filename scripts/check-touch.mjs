/*
 * Opens the built site in a real browser at a phone's width and says which pages have something
 * on them a thumb cannot hit — and whether the table's three narrow-width promises are being
 * kept. Writes nothing.
 *
 *   npm run build
 *   node scripts/check-touch.mjs                       # every page, at 375px, 390px and 768px
 *   node scripts/check-touch.mjs --width 375           # one width, and it says what that drops
 *   node scripts/check-touch.mjs / /list/ /miso-ramen/ # a few pages
 *
 * Exits 0 if everything is reachable, 1 if something is not, 2 if it could not look.
 *
 * Why this exists. Five tickets in S-004 raised tap targets to 44px, and every one of them
 * measured the result with a throwaway rig and then deleted it. Four of their reviews end with
 * the same sentence: nothing in the repository would notice if a later edit put a control back
 * to 24px. This is that notice. It is a sibling of check-overflow.mjs in every way — same
 * plumbing, same exit codes, no dependencies, deliberately outside `npm run verify` because it
 * needs a browser CI may not have. `npm run verify:mobile` runs both.
 *
 * ---- what it claims -------------------------------------------------------
 *
 *   1. every visible interactive element is at least 44px tall — a thumb, not a mouse
 *   2. the shortest drawn table cell is at least 44px — every cell is a button
 *   3. .table-well[data-more] is set exactly when .table-scroll actually overflows — the edge
 *      cue must not say a table continues when it does not, or stay silent when it does.
 *      "Overflows" means more than 1px of unseen table, which is RecipeTable.astro's own
 *      threshold (`room > 1`, at :161) rather than a second opinion about the same question —
 *      see the note under UNSEEN below
 *   4. .cell--ingredient is `sticky` below 44rem and `static` above it — the pinned column is
 *      a narrow-width behaviour and must not leak onto a desktop
 *
 * Claim 4 needs a width on each side of the breakpoint, so 768px is the third width in the
 * default, where the answer must be the opposite.
 *
 * ---- what the third width costs, since somebody will ask ------------------
 *
 * A third of this run. 710 pages load again at 768px and each says one boolean:
 * `.cell--ingredient` must not compute to `position: sticky`. 627 of the 710 built pages carry a
 * table at all, so scoping the pass to those would save 83 loads — 11.7% — and would change the
 * page-view count this run prints, which is the one number a before-and-after comparison of this
 * script rests on. That is not a trade; T-015-03 measured it and kept the pass whole.
 *
 * It was 685 of 710 until T-016-04, which gave each dish one page and left the 58 `kit:` variants
 * as forwarding addresses carrying no table. The page total did not move, so the saving grew from
 * 1.2% to 11.7% and the reason for not taking it did not change: the count this run prints is
 * what a comparison rests on.
 *
 * It is kept for what it buys, not out of habit: the pinned column is the one narrow-width
 * behaviour that would be invisible on a desktop if it leaked, because a leaked sticky column
 * looks perfectly ordinary until the table is wide enough to scroll under it. Nothing else on
 * the board makes that claim. What was wrong was never the cost — it was that the width did not
 * appear in the default, so a reader counting widths off the command line saw two and got three.
 *
 * ---- what it does not count, and why --------------------------------------
 *
 * An exemption list nobody can read is an exemption list that quietly grows. These two, and
 * nothing else:
 *
 *   - an element clipped to a 1×1 box (`clip-path: inset(50%)`) is hidden, not small. The skip
 *     link and the shopping list's long scale word are both reachable and both correct; the
 *     skip link measures 44px the moment it takes focus.
 *   - an element with no box, or inside [hidden], is not on the page. The table's "Clear the
 *     marks" button ships hidden and appears only once something is crossed off; its height
 *     comes from the .clay-button floor rather than from this run.
 *
 * A label and its control are one target, not two, and the first draft of this file got that
 * wrong in both directions. A tap on either activates the control, so what a thumb is aiming at
 * is the UNION of the two boxes — and the union is what gets measured, once, under the label.
 *
 *   CookModes' tick: an 18.4px checkbox inside a 44px row. The row is the target.
 *   The finder: a 19px inline <label> wrapped around a 50px input. The input is the target.
 *
 * Measuring either box alone reports a fault on one of those two and misses it on the other.
 * The union reports both correctly and needs no exemption at all.
 *
 * /list/ is empty until a plan is in localStorage, so this seeds one before loading it. A check
 * that silently skipped the busiest page on the site would be worse than no check.
 */
import { existsSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { BY_HAND, CHROME, ROOT, launch, open, routes as routesFor, serve, viewport, watchBuild } from './browser.mjs';

/* ---- arguments ----------------------------------------------------------- */

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const root = resolve(ROOT, flag('root', 'dist'));

/*
 * Three widths, and the default says all three out loud.
 *
 * It used to name two and run three: 768 was appended to whatever the caller asked for, so the
 * only way to learn how wide this sweep really goes was to count navigations — which is what
 * T-015-01 had to do. The third pass is kept and it is now declared. What it costs and what it
 * buys is in the header above; what it stops being is invisible.
 */
const widths = String(flag('width', '375,390,768')).split(',').map(Number);
const only = argv.filter((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'));

/** The floor, in one place, because it is the number the whole story is written around. */
const THUMB = 44;

/** `snug`, 44rem — where the pinned column lives. Above it, claim 4 must come back false. */
const SNUG = 704;

/*
 * How much unseen table counts as "the table continues past the edge".
 *
 * This number is RecipeTable.astro's, at :161 — `const unseen = room > 1 && …`. It is written
 * here because the alternative is worse: a checker that picks its own threshold is not testing
 * the affordance, it is disagreeing with it. `cornbread-dressing` at 375px has exactly 1px of
 * unseen table, and the first draft of this file called that a lie. It is not one. A 40px
 * gradient and a line of text for one pixel would be the affordance lying the other way.
 *
 * If RecipeTable.astro ever changes its threshold, this line has to change with it, and the
 * comment at each end says so.
 */
const UNSEEN = 1;

/*
 * A plan, so /list/ draws its lines instead of its empty state. Seven recipes across the whole
 * aisle walk; the shape is src/lib/plan.ts's StoredPlan, version 1.
 */
const SEED_PLAN = `localStorage.setItem('tabular-recipes:plan', JSON.stringify({version:1,items:[
  {slug:'miso-ramen',multiplier:1},{slug:'biryani',multiplier:1},{slug:'conchas',multiplier:1},
  {slug:'tonkotsu-broth',multiplier:1},{slug:'boston-baked-beans',multiplier:2},
  {slug:'aioli',multiplier:1},{slug:'pastrami',multiplier:1}]}))`;

/* ---- the probe ----------------------------------------------------------- */

const PROBE = `(() => {
  const THUMB = ${THUMB};
  const UNSEEN = ${UNSEEN};
  const round = (n) => Math.round(n * 10) / 10;

  /*
   * Everything a finger is meant to land on. Table cells are here because every one of them is
   * tap-to-cross-off; .cell--blank is not, it is a column an ingredient skips on its way in.
   */
  const INTERACTIVE = [
    'a[href]', 'button', 'summary', 'select', 'textarea', '[role="button"]',
    'input:not([type="hidden"])', 'label', 'td.cell:not(.cell--blank)',
  ].join(', ');

  /* The control a label speaks for, whether it wraps it or points at it by id. */
  const spokenFor = (label) => {
    const inside = label.querySelector('input, select, textarea, button');
    if (inside) return inside;
    return label.htmlFor ? document.getElementById(label.htmlFor) : null;
  };

  /* One target's box: its own, grown to hold whatever it is the label for. */
  const target = (el) => {
    const box = el.getBoundingClientRect();
    const mate = el.matches('label') ? spokenFor(el) : null;
    if (!mate) return { top: box.top, bottom: box.bottom };
    const other = mate.getBoundingClientRect();
    return { top: Math.min(box.top, other.top), bottom: Math.max(box.bottom, other.bottom) };
  };

  /* A control its own label already speaks for is counted there, under the union, not twice. */
  const spoken = new Set();
  for (const label of document.querySelectorAll('label')) {
    const mate = spokenFor(label);
    if (mate) spoken.add(mate);
  }

  const short = [];
  for (const el of document.querySelectorAll(INTERACTIVE)) {
    const box = el.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) continue;
    if (el.closest('[hidden]')) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') continue;
    if (style.clipPath !== 'none') continue;
    if (spoken.has(el)) continue;
    const reach = target(el);
    if (reach.bottom - reach.top >= THUMB - 0.5) continue;
    const cls = String(el.className || '').trim().split(/\\s+/).filter(Boolean).join('.');
    short.push({
      what: el.tagName.toLowerCase() + (cls ? '.' + cls : ''),
      h: round(reach.bottom - reach.top),
      text: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 32),
    });
  }

  /* One line per distinct control, shortest instance, so a 107-item menu cannot print 107 times. */
  const worst = new Map();
  for (const one of short) {
    const seen = worst.get(one.what);
    if (!seen || one.h < seen.h) worst.set(one.what, { ...one, n: (seen?.n ?? 0) + 1 });
    else worst.set(one.what, { ...seen, n: seen.n + 1 });
  }

  const out = { short: [...worst.values()].sort((a, b) => a.h - b.h) };

  /*
   * THE TABLE ON SCREEN, NOT THE FIRST ONE IN THE MARKUP.
   *
   * One table per page held until T-016-04 gave 45 dishes a pane per vessel they were written
   * for, and every pane past the first is hidden. Three of the four questions below were asked
   * of the document — querySelector('.table-scroll'), every td.cell on the page, the first
   * .table-well — and a cell in a display:none subtree measures 0px, so every one of those 45
   * pages reported a 0px tap target that no thumb was ever going to miss. Worse, on a page opened
   * at a vessel fragment the scroller and the well could be two different tables, which is a
   * comparison of one table's overflow against another table's cue.
   *
   * So all four are asked of one table: the first scroller a reader can actually see, and the
   * well, cells and ingredient column inside it.
   */
  const onScreen = (el) => el && !el.closest('[hidden]') && el.getBoundingClientRect().width > 0;
  const scroller = [...document.querySelectorAll('.table-scroll')].find(onScreen);
  if (scroller) {
    const well = scroller.closest('.table-well');
    const cells = [...scroller.querySelectorAll('td.cell')];
    const ingredient = scroller.querySelector('.cell--ingredient');
    const room = scroller.scrollWidth - scroller.clientWidth;
    out.table = {
      shortestCell: cells.length ? round(Math.min(...cells.map((c) => c.getBoundingClientRect().height))) : null,
      overflows: room > UNSEEN,
      over: room,
      says: well ? well.hasAttribute('data-more') : false,
      pinned: ingredient ? getComputedStyle(ingredient).position === 'sticky' : null,
    };
  }
  return out;
})()`;

/* ---- the sweep ----------------------------------------------------------- */

if (!existsSync(root)) {
  console.error(`No build at ${relative(ROOT, root)}/. Run: npm run build`);
  console.error(BY_HAND);
  process.exit(2);
}
if (!existsSync(CHROME)) {
  console.error(`No browser at ${CHROME}. Set CHROME_BIN to one, or install Chrome.`);
  console.error(BY_HAND);
  process.exit(2);
}

const routes = only.length
  ? only
  : routesFor(root);

/*
 * Claim 4 is a negative — the pinned column must be gone above 44rem — and a negative needs a
 * width on the far side of the breakpoint. The default has one. A caller who narrows the widths
 * past it is not doing anything wrong, but they are no longer making that claim, and a check that
 * disappears without saying so is how coverage goes missing.
 */
if (!widths.some((w) => w > SNUG)) {
  console.error(
    `no width above ${SNUG}px in this run, so nothing here checks that the ingredient column ` +
      `stops being pinned above 44rem. Add one — 768 is the default's third width.`,
  );
}

const build = watchBuild(root);

/*
 * The same refusal check-overflow.mjs makes, for the same reason: a build that moved underneath
 * the sweep served some pages without their stylesheet, and an unstyled control has none of the
 * heights this file is measuring. Nothing the run found is evidence, in either direction.
 *
 * Said from one place because it is said from two: every hundred pages, so a poisoned run stops in
 * seconds rather than after the full sweep, and once more at the end for a build that moved inside
 * the last hundred. The sentence and the exit code are the same either way.
 */
const notEvidence = () => {
  console.error(
    `\n${relative(ROOT, root)}/ changed while this was reading it — a build running alongside, ` +
      `most likely. Nothing above is evidence either way. Re-run against a build standing still.`,
  );
};

const { server, port } = await serve(root);
let chrome;
let faults = 0;
let checked = 0;
let poisoned = false;

/** Said once per distinct fault, not once per page: 658 identical lines teach nothing. */
const already = new Set();
const say = (key, line) => {
  faults++;
  if (already.has(key)) return;
  already.add(key);
  console.log(line);
};

try {
  chrome = await launch();
  const page = await open(chrome.wsUrl);
  const base = `http://127.0.0.1:${port}`;
  let seeded = false;

  sweep: for (const width of widths) {
    const narrow = width <= SNUG;
    const metrics = viewport(width);
    for (const route of routes) {
      if (!(await page.go(`${base}${route}`, metrics))) {
        console.error(`could not hold ${route} at ${width}px — skipped`);
        faults++;
        continue;
      }
      /* The plan has to be in place before the page reads it, so seed and load again. */
      if (route.startsWith('/list')) {
        if (!seeded) {
          await page.evaluate(SEED_PLAN);
          seeded = true;
        }
        if (!(await page.go(`${base}${route}`, metrics))) continue;
        await page.evaluate('new Promise((r) => setTimeout(r, 0))');
      }

      const seen = await page.evaluate(PROBE);
      checked++;
      /*
       * Said before the desktop branch returns, not after the phone checks. A third of this run
       * is the 768px pass, and with the counter below the `continue` it printed nothing for the
       * whole of it — a tool that looks hung for five minutes is a tool nobody runs twice.
       */
      if (checked % 100 === 0) {
        console.error(`  …${checked} pages`);
        /* The build is asked here too, not only at the end: a run reading a moving build is not
         * evidence, and there is no reason to spend six more minutes finding that out. */
        if (build.moved()) {
          poisoned = true;
          break sweep;
        }
      }

      /* Above the breakpoint only claim 4 is being made; the rest is the desktop drawing. */
      if (!narrow) {
        if (seen.table?.pinned === true) {
          say(`leak`, `LEAKS    ${width}px  ${route}  the ingredient column is still pinned above 44rem`);
        }
        continue;
      }

      for (const one of seen.short) {
        say(
          `${one.what}@${width}`,
          `SHORT    ${width}px  ${route}  <${one.what}> is ${one.h}px, wants ${THUMB}` +
            (one.text ? `  "${one.text}"` : '') +
            (one.n > 1 ? `  (×${one.n} here)` : ''),
        );
      }

      if (seen.table) {
        if (seen.table.shortestCell !== null && seen.table.shortestCell < THUMB - 0.5) {
          say(
            `cell@${width}`,
            `SHORT    ${width}px  ${route}  the shortest table cell is ${seen.table.shortestCell}px, wants ${THUMB}`,
          );
        }
        if (seen.table.overflows !== seen.table.says) {
          say(
            `more@${width}`,
            `LIES     ${width}px  ${route}  the table ${seen.table.overflows ? 'scrolls' : 'fits'} ` +
              `(${seen.table.over}px past the edge) but data-more is ${seen.table.says ? 'set' : 'absent'}`,
          );
        }
        if (narrow && seen.table.pinned === false) {
          say(
            `unpinned@${width}`,
            `LOOSE    ${width}px  ${route}  the ingredient column is not pinned below 44rem`,
          );
        }
      }
    }
  }
} catch (problem) {
  console.error(`Could not finish: ${problem.message}`);
  console.error(BY_HAND);
  chrome?.child.kill();
  server.close();
  process.exit(2);
}

chrome.child.kill();
server.close();

if (poisoned || build.moved()) {
  notEvidence();
  process.exit(2);
}

const widthList = widths.join('px, ') + 'px';
console.log(
  faults === 0
    ? `\n${checked} page views at ${widthList} — everything a thumb has to hit is ${THUMB}px, ` +
        `the table says when it continues, and the pinned column stays below 44rem.`
    : `\n${checked} page views at ${widthList} — ${faults} faults, ${already.size} distinct. ` +
        `Each is printed once, on the first page it was seen.`,
);
process.exit(faults === 0 ? 0 : 1);
