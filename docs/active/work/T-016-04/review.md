# T-016-04 — Review

**One dish, one page. The answer to the research question was go, and the go landed.** The
collection prints **627** recipes instead of 685, every one of the 58 retired URLs still answers,
and no `.cook` file was touched to make any of it fit. Both gates are green at exit 0 taken from
the command.

| gate | result | evidence |
| --- | --- | --- |
| `npm run verify` | **exit 0** | 23 test files, 1,273 tests; 710 pages built; `check-menus` — 22 counters, 930 slugs listed, 930 printed |
| `npm run verify:mobile` | **exit 0** | 2,304 page views at 375px / 390px / 768px across both sweeps |

---

## 1. The measurement, re-taken before anything moved

Every figure the ticket stated was re-counted here against `src/generated/recipes.json`, and every
one came back identical.

| | ticket said | measured |
| --- | --- | --- |
| recipe records | 685 | **685** |
| distinct `dish:` values | — | **627** |
| dishes with more than one file | 45 | **45** |
| files in those dishes | 103 | **103** |
| of those, carrying a `kit:` | 58 | **58** |
| two-file dishes | 32 | **32** |
| three-file dishes | 13 | **13** |
| Instant Pot / Slow Cooker / Air Fryer | 25 / 20 / 13 | **25 / 20 / 13** |

Two structural facts that were not in the ticket and that decided the shape:

- **Every group is exactly one plain file plus one or two kitted ones.** Measured: 0 groups with
  a plain-file count other than 1, and 0 kitted files sitting outside a group. So `685 − 58 = 627`
  is the same number as the count of distinct dishes, and "one dish, one page" is arithmetically
  identical to "drop the 58 second pages".
- **All 45 groups agree on `category`**, so nothing on the front page's category shelves moved.

### The eight that are not part of this — verified against the data

All eight carry `kit: null` and sit in a `dish:` group of one. Measured, not trusted: of the 21
`air-fryer-*` slugs, exactly 8 are kitless, and the set of kitless ones is **exactly** the
ticket's list with nothing left over.

`air-fryer-chicken-wings` · `air-fryer-corn-ribs` · `air-fryer-padron-peppers` ·
`air-fryer-reheated-pizza` · `air-fryer-frozen-chips` · `air-fryer-frozen-prawns` ·
`air-fryer-frozen-spring-rolls` · `air-fryer-chicken-thighs`

The other 13 `air-fryer-*` slugs **are** kitted variants (`air-fryer-chips` is `french-fries`,
`air-fryer-salmon` is `blackened-salmon`), which is why the slug prefix cannot be the test and
`kit` has to be — `src/lib/dishes.ts:26-31` says so where the code is.

## 2. Research: the four questions, and the go

The whole finding is committed at `docs/gaps/one-dish-one-page.md` (205 lines, commit `8467fef`,
written before a single file moved). In short:

1. **Can one page carry two schedules?** Yes, and it is a component change with **no data-model
   change at all**. `buildTree()` and `buildSchedule()` are pure per-recipe functions; calling them
   twice is calling a function twice. Every DOM hook on the recipe page was *already* scoped by
   slug (`CookModes.astro:39`, `Timeline.astro:297`, `RecipeTable.astro:19`, `AddToPlan.astro:29`),
   so two recipe bodies in one document do not collide — that was true before this ticket and is
   what made it cheap.
2. **What happens to the 58 slugs?** All 58 keep answering. §5 below lists every one.
3. **What does the counter page list?** `menuFor()` did not change and neither did
   `src/data/counters.json`. Membership is the recipe's own `>> counters:` line and the 58 records
   stay in `recipes.json` — only their *page* went. Base and variant also sit on **disjoint**
   shelves, so no menu can print a dish twice.
4. **Which of the 45 merge cleanly?** All 45, **because nothing is merged.** A three-file dish is
   three panes instead of two; the component takes a list.

## 3. What changed

Six commits, all through `lisa commit-ticket`. Four were on the branch when this generation
started; two are this generation's.

```
8467fef  Measure the 45 dishes, and answer the four questions before moving anything
219c505  Say where a lid is read, once, so five callers do not each decide
4ec0f2f  Give the dish its vessels, and leave a forwarding address at the 58
52b0b9e  Re-count what the sweep would save now that 83 pages carry no table
ee59ebe  Send the reader to the dish by a press, not by a refresh the checker cannot see
f1d4abe  Sweep the pane a reader is on, not the one the markup happens to open with
```

| file | lines | what |
| --- | --: | --- |
| `docs/gaps/one-dish-one-page.md` | **new**, 205 | the research finding and the go |
| `src/lib/dishes.ts` | **new**, 113 | `pageOf` / `vesselsOf` / `dishes` / `movedPages` — the one place that knows a lid has no page |
| `src/lib/dishes.test.ts` | **new**, 232 | 22 tests, mostly whole-collection properties |
| `src/components/Vessels.astro` | **new**, 366 | a pane per vessel, server-rendered, `hidden` switching, fragment-driven |
| `src/pages/[slug].astro` | +249/−148 | 627 dish pages and 58 forwarding addresses from one route |
| `src/pages/index.astro` | +49/−9 | prints `dishCount`, and the search denominator counts dishes |
| `src/pages/search.json.ts` | +28 | still indexes all 685 written versions; shelves one card per dish |
| `src/pages/menu/[counter].astro` | +17 | items link through `pageOf()` |
| `src/pages/plan.json.ts`, `list.astro`, `_search.json.test.ts`, `dials.ts`, `plan.ts`, `Base.astro` | small | every internal link goes through `pageOf()` |
| `scripts/browser.mjs` | +58 | `routes()` — a page with panes contributes one route per pane, and a fragment-only move goes via `about:blank` |
| `scripts/check-overflow.mjs`, `scripts/check-touch.mjs` | +26/−8 | sweep the routes, and measure **the table on screen** rather than the first one in the markup |

**`recipes/` is untouched by this ticket.** `git show --stat <commit> -- recipes/` is empty for all
six commits. That is the only proof worth having for the no-flattening criterion, and §6 restates it.

## 4. The two demonstrations, end to end

**A three-file dish — `/pot-roast/`.** Three panes in the built HTML, each with its own id, and
three buttons in the control:

```
panes: vessel-plain · vessel-instant-pot · vessel-slow-cooker
buttons: data-vessel="vessel-plain" "vessel-instant-pot" "vessel-slow-cooker"
```

and the readings stay apart rather than being reconciled:

| | plain | Instant Pot | Slow Cooker |
| --- | --- | --- | --- |
| `slack` | forgiving | **narrow** | forgiving |
| `washing-up` | 1 | **3** | **4** |
| `keeps` character | *better on the second* | *slice it cold…* | *slice it cold…* |

Each pane carries its own `RecipeTable`, its own `CookModes`, its own `Timeline` — so its own
timers — and its own `slack` / `washing-up` / `keeps` printed inside that pane.

**A two-file dish — `/congee/`.** Two panes; `slack` is `narrow` plain and `unforgiving` in the
pot, and both sentences print.

**Where the disagreements are sharpest — `/carnitas/`.** `washing-up` is 1 / 2 / 3 and the three
`keeps` sentences are three different readings: *"back under the broiler, never in the
microwave"*, *"out of this pot there was less of it to lose"*, *"this one went in wetter; the
broiler is the fix"*. All three print, on their own pane. `capacity` also differs — none, 3 at
*the Instant Pot's base*, 3 at *the skillet* — and see the concern in §7.

With no JavaScript, `.vesselbar` stays `hidden` and all panes are simply visible one after
another. `Vessels.astro:319` returns early unless there are at least two panes, so the 582
single-vessel dishes render exactly the page they always did.

## 5. Every retired URL, and what serves it

All 58 build as a forwarding address at their own URL: a `<link rel="canonical">` at the dish's
vessel anchor, one sentence naming where the dish went, and a `.clay-button` press that opens it.
None carries a table, a clock or a card.

**Checked mechanically against the built site — 58 pages, 0 problems.** For each: the page exists;
the canonical resolves to the destination below; the press resolves to the same destination; the
page contains no `table-scroll` and no `data-vessel-pane`; and the destination anchor **exists** on
the dish page. A separate sweep over all 710 built HTML files found **0 internal links** pointing
at a retired URL.

| retired URL | kit | what serves it now |
| --- | --- | --- |
| `/air-fryer-batata-harra/` | Air Fryer | `/batata-harra/#vessel-air-fryer` |
| `/air-fryer-broccoli/` | Air Fryer | `/charred-broccoli/#vessel-air-fryer` |
| `/air-fryer-brussels-sprouts/` | Air Fryer | `/roasted-brussels-sprouts/#vessel-air-fryer` |
| `/air-fryer-cauliflower/` | Air Fryer | `/roasted-cauliflower/#vessel-air-fryer` |
| `/air-fryer-chicken-tikka/` | Air Fryer | `/chicken-tikka/#vessel-air-fryer` |
| `/air-fryer-chickpeas/` | Air Fryer | `/crispy-chickpeas/#vessel-air-fryer` |
| `/air-fryer-chips/` | Air Fryer | `/french-fries/#vessel-air-fryer` |
| `/air-fryer-halloumi/` | Air Fryer | `/seared-halloumi/#vessel-air-fryer` |
| `/air-fryer-saba-shioyaki/` | Air Fryer | `/saba-shioyaki/#vessel-air-fryer` |
| `/air-fryer-salmon/` | Air Fryer | `/blackened-salmon/#vessel-air-fryer` |
| `/air-fryer-shish-tawook/` | Air Fryer | `/shish-tawook/#vessel-air-fryer` |
| `/air-fryer-sweet-potatoes/` | Air Fryer | `/roasted-sweet-potatoes/#vessel-air-fryer` |
| `/air-fryer-tofu/` | Air Fryer | `/crisped-marinated-tofu/#vessel-air-fryer` |
| `/baked-turkey-wings-slow-cooker/` | Slow Cooker | `/baked-turkey-wings/#vessel-slow-cooker` |
| `/beef-bourguignon-instant-pot/` | Instant Pot | `/beef-bourguignon/#vessel-instant-pot` |
| `/beef-stew-instant-pot/` | Instant Pot | `/beef-stew/#vessel-instant-pot` |
| `/beef-stew-slow-cooker/` | Slow Cooker | `/beef-stew/#vessel-slow-cooker` |
| `/birria-de-res-instant-pot/` | Instant Pot | `/birria-de-res/#vessel-instant-pot` |
| `/birria-de-res-slow-cooker/` | Slow Cooker | `/birria-de-res/#vessel-slow-cooker` |
| `/borscht-instant-pot/` | Instant Pot | `/borscht/#vessel-instant-pot` |
| `/boston-baked-beans-instant-pot/` | Instant Pot | `/boston-baked-beans/#vessel-instant-pot` |
| `/boston-baked-beans-slow-cooker/` | Slow Cooker | `/boston-baked-beans/#vessel-slow-cooker` |
| `/braised-short-ribs-instant-pot/` | Instant Pot | `/braised-short-ribs/#vessel-instant-pot` |
| `/braised-short-ribs-slow-cooker/` | Slow Cooker | `/braised-short-ribs/#vessel-slow-cooker` |
| `/brunswick-stew-slow-cooker/` | Slow Cooker | `/brunswick-stew/#vessel-slow-cooker` |
| `/cachete-instant-pot/` | Instant Pot | `/cachete/#vessel-instant-pot` |
| `/cachete-slow-cooker/` | Slow Cooker | `/cachete/#vessel-slow-cooker` |
| `/carnitas-instant-pot/` | Instant Pot | `/carnitas/#vessel-instant-pot` |
| `/carnitas-slow-cooker/` | Slow Cooker | `/carnitas/#vessel-slow-cooker` |
| `/chicken-broth-instant-pot/` | Instant Pot | `/chicken-broth/#vessel-instant-pot` |
| `/chile-verde-instant-pot/` | Instant Pot | `/chile-verde/#vessel-instant-pot` |
| `/chile-verde-slow-cooker/` | Slow Cooker | `/chile-verde/#vessel-slow-cooker` |
| `/chili-con-carne-instant-pot/` | Instant Pot | `/chili-con-carne/#vessel-instant-pot` |
| `/chili-con-carne-slow-cooker/` | Slow Cooker | `/chili-con-carne/#vessel-slow-cooker` |
| `/chintan-broth-instant-pot/` | Instant Pot | `/chintan-broth/#vessel-instant-pot` |
| `/collard-greens-instant-pot/` | Instant Pot | `/collard-greens/#vessel-instant-pot` |
| `/collard-greens-slow-cooker/` | Slow Cooker | `/collard-greens/#vessel-slow-cooker` |
| `/congee-instant-pot/` | Instant Pot | `/congee/#vessel-instant-pot` |
| `/corned-beef-instant-pot/` | Instant Pot | `/corned-beef/#vessel-instant-pot` |
| `/corned-beef-slow-cooker/` | Slow Cooker | `/corned-beef/#vessel-slow-cooker` |
| `/cuban-black-beans-instant-pot/` | Instant Pot | `/cuban-black-beans/#vessel-instant-pot` |
| `/ful-medames-instant-pot/` | Instant Pot | `/ful-medames/#vessel-instant-pot` |
| `/gigantes-plaki-instant-pot/` | Instant Pot | `/gigantes-plaki/#vessel-instant-pot` |
| `/ham-hock-stock-instant-pot/` | Instant Pot | `/ham-hock-stock/#vessel-instant-pot` |
| `/hungarian-goulash-instant-pot/` | Instant Pot | `/hungarian-goulash/#vessel-instant-pot` |
| `/hungarian-goulash-slow-cooker/` | Slow Cooker | `/hungarian-goulash/#vessel-slow-cooker` |
| `/irish-stew-slow-cooker/` | Slow Cooker | `/irish-stew/#vessel-slow-cooker` |
| `/lamb-tagine-slow-cooker/` | Slow Cooker | `/lamb-tagine/#vessel-slow-cooker` |
| `/new-england-boiled-dinner-slow-cooker/` | Slow Cooker | `/new-england-boiled-dinner/#vessel-slow-cooker` |
| `/osso-buco-slow-cooker/` | Slow Cooker | `/osso-buco/#vessel-slow-cooker` |
| `/oxtails-instant-pot/` | Instant Pot | `/oxtails/#vessel-instant-pot` |
| `/oxtails-slow-cooker/` | Slow Cooker | `/oxtails/#vessel-slow-cooker` |
| `/pho-broth-instant-pot/` | Instant Pot | `/pho-broth/#vessel-instant-pot` |
| `/pot-roast-instant-pot/` | Instant Pot | `/pot-roast/#vessel-instant-pot` |
| `/pot-roast-slow-cooker/` | Slow Cooker | `/pot-roast/#vessel-slow-cooker` |
| `/refried-beans-instant-pot/` | Instant Pot | `/refried-beans/#vessel-instant-pot` |
| `/soy-sauce-chicken-slow-cooker/` | Slow Cooker | `/soy-sauce-chicken/#vessel-slow-cooker` |
| `/tonkotsu-broth-instant-pot/` | Instant Pot | `/tonkotsu-broth/#vessel-instant-pot` |

## 6. What the site now counts, and the shelves that did not move

**627.** It is the number of dishes and the number of recipe pages, and after this work those are
the same statement. It is computed (`dishes(all).length`), never typed: the front page prints it
in the masthead and again on the `/` hint, and the search result line reads `${passes} of 627`
from a `Set` over `dish ?? slug` in the index the browser actually has. Grepped over the built
site: no page prints "685 recipes". The 685 references that remain are all in code comments and
`docs/knowledge/` measurement notes, where they describe *written versions*, which is still 685.

**The search still searches all 685** — the Instant Pot's clock is a real answer to "under thirty
minutes standing" — and shelves **one card per dish**, at the best shelf any of that dish's vessels
reaches, linked to that vessel. Measured on `dist/search.json`: 685 entries, 627 distinct dishes.

**No shelf was deleted and no counter lost an item.** `check-menus` passed unchanged: 22 counters,
930 slugs listed, 930 printed, every slug under the heading `counters.json` listed it under.
Instant Pot 25, The Slow Cooker 20, The Air Fryer & the Pot 21 — the same dishes as before.

**No annotation was rewritten.** No `.cook` file is in any of this ticket's six commits, so no
`slack`, `washing-up`, `keeps` or `capacity` value was edited to resolve a disagreement. (`git diff
main -- recipes/` is *not* empty on this branch — 268 files — but that is S-015/S-016's `washing-up`
annotation work, and none of it is in a T-016-04 commit.)

## 7. Concerns, and what is genuinely worse

1. **`capacity` is not printed on any recipe page, and this ticket did not add it.** That was true
   of all 685 pages before the merge and is true of all 627 now, so nothing was dropped — the
   variant's `capacity` is in `src/generated/recipes.json` and in `search.json`, where the front
   page's situation row reads it. But the acceptance criterion asks that a variant's `capacity` be
   "still readable", and on the page itself it is readable only in the *See how it is written*
   fold, which shows the `.cook` source. **Read strictly, that is the one criterion this work
   satisfies by no-regression rather than by display.** It is flagged rather than fixed because
   printing a field on 46 of 685 files for the first time is a design decision this ticket did not
   own.
2. **58 URLs answer with a forwarding page, not a `301`.** A reader gets there in one press; a
   search engine takes longer to agree. The edge rule is a Cloudflare concern —
   `docs/gaps/one-dish-one-page.md` §3 says why `_redirects` is deliberately not shipped alongside
   static assets that would shadow it — and **T-015-04 is still waiting on a person for a
   Cloudflare API token**, so nothing about the deploy can be exercised from here at all.
3. **The mobile sweep got 8% longer.** `routes()` adds one route per hidden pane, so the sweep is
   768 routes instead of 710 — 2,304 page views instead of 2,130. That is the cost of measuring
   the Instant Pot's seven-column table at 375px instead of never measuring it; 17 of the 58
   vessels are wider than the dish they sit under. The fragment-only navigation goes via
   `about:blank`, which costs two empty loads per fragment and saves the 8-second load-event
   fallback that would otherwise have added ~23 minutes.
4. **A three-vessel dish is three times the markup on one page.** 627 pages ship instead of 685,
   but 45 of them are two or three recipes deep, so total bytes fall by much less than the page
   count suggests.
5. **A reader who lands on `/pot-roast/` sees the plain way first**, always, because the panes are
   ordered plain-then-alphabetical and nothing in the data ranks one appliance above another.
   Someone who wanted the Instant Pot and did not arrive by a fragment has to press for it.

## 8. Test coverage, and the gap in it

`src/lib/dishes.test.ts` — 22 tests, most of them whole-collection properties rather than examples:
every kitted record resolves to a page that exists, `vesselsOf` returns the plain file first,
`dishes()` returns exactly the records with no `kit`, `movedPages()` covers exactly 58.
`src/pages/_search.json.test.ts` gained assertions for one-card-per-dish. Full suite: **1,273 tests,
23 files, all passing.**

**The gap: there is no unit test for `Vessels.astro`'s client script.** Pane switching, the
`hashchange` listener, `replaceState`, and the arrow-key roving tabindex are exercised only by the
mobile sweep, which visits every pane at three widths but asserts geometry rather than behaviour.
The project has no DOM-test harness for Astro islands, so adding one is out of this ticket's scope,
but a regression in `show()` would today be caught by nobody.

## 9. Nothing left in the tree

No T-016-04-owned file is staged, modified or untracked. The three modified `review.md` files and
the untracked stories/tickets in `git status` belong to other tickets and to Lisa's board, and
commit `38a9372` names them as deliberately excluded.
