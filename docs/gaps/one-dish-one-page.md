# One dish, one page — what the model can carry

**Measured 9 August 2026 against `src/generated/recipes.json`, 685 records.** Every figure below
was re-counted here rather than carried over from the ticket, and every figure the ticket stated
came back identical.

This is the Research finding T-016-04 asked for, written before a single file moved. **The
conclusion is go.** The four questions and what each was answered against are below, then the
reason the go is cheap, then the parts that are genuinely lost.

---

## 1. What is actually there

| | count |
| --- | --- |
| recipe records | 685 |
| distinct `dish:` values | 627 |
| dishes with more than one file | **45** |
| files in those dishes | **103** |
| of those, files carrying a `kit:` | **58** |
| dishes with two files | 32 |
| dishes with three files | 13 |

`32 × 2 + 13 × 3 = 103`, and `103 − 45 = 58`. The kit split:

| kit | files |
| --- | --- |
| Instant Pot | **25** |
| Slow Cooker | **20** |
| Air Fryer | **13** |

Two structural facts the ticket did not state, and both of them matter:

- **Every one of the 45 groups is exactly one plain file plus one or two kitted ones.** No group
  has two plain files (`scripts/parse-recipes.mjs:213` throws if one ever does) and no kitted file
  sits outside a group. So `685 − 58 = 627`, which is also the number of distinct dishes. **One
  dish, one page, is arithmetically the same statement as "drop the 58 variant pages".**
- **A variant is always in its base's category.** All 45 groups agree on `category`, so nothing on
  the front page's category shelves moves.

### The eight that are not part of this — verified

All eight carry `kit: null` and sit alone in a `dish:` group of one. They are dishes, not
variants, and nothing here touches them:

`air-fryer-chicken-wings` · `air-fryer-corn-ribs` · `air-fryer-padron-peppers` ·
`air-fryer-reheated-pizza` · `air-fryer-frozen-chips` · `air-fryer-frozen-prawns` ·
`air-fryer-frozen-spring-rolls` · `air-fryer-chicken-thighs`

The other thirteen `air-fryer-*` slugs *are* kitted variants (`air-fryer-chips` is
`french-fries`, `air-fryer-salmon` is `blackened-salmon`), which is why the slug prefix cannot be
used as the test and `kit` has to be.

---

## 2. Can one page carry two schedules?

**Yes, and it is a component change with no data-model change at all.** This is the answer that
decided the ticket.

`buildTree(recipe)` (`src/lib/tree.ts`) and `buildSchedule(recipe, tree)`
(`src/lib/schedule.ts`) are pure per-recipe functions with no module state. `layout(tree)` is the
same. Calling them twice on one page is calling a function twice.

What would normally break — two copies of the same interactive markup in one document — does not,
because **every DOM hook on the recipe page is already scoped by slug**. This was not done for
this ticket; it was already true:

| component | its handle | collides? |
| --- | --- | --- |
| `CookModes.astro:39` | `uid = \`cm-${recipe.slug}\`` | no |
| `Timeline.astro:297` | `headingId = \`clock-${recipe.slug}\`` | no |
| `RecipeTable.astro:19` | `data-slug={grid.slug}`, cells carry `data-cell` — **no `id` attribute at all** | no |
| `AddToPlan.astro:29` | `data-slug={slug}` | no |

Every client script on the page opens with `document.querySelectorAll(...)` over a wrapper and
scopes its queries to that wrapper (`RecipeTable.astro:86`, `CookModes.astro:969`,
`AddToPlan.astro:134`). `localStorage` keys are all `…:${slug}` already, so two vessels on one
page keep their crossings-off apart the same way two tabs do today.

So the page renders **N complete recipe bodies**, one per vessel, and the switch between them is
`hidden` on a wrapper. This is the shape `CookModes` already proved for the three readings of one
recipe — server-rendered, no fetch, and with no JavaScript all of them are simply visible one
after another.

**No recipe file moves. `recipes/` is untouched by this ticket.** `dish:` and `kit:` already
model the relation; the second page was the only thing built on top of them that had to go.

## 3. What happens to the 58 slugs?

They are live — the site went up on 8 August 2026 — and they are pointed at from four places
inside the repository, which is the part that makes "just delete them" wrong:

| who points at a variant slug | how many | file |
| --- | --- | --- |
| counter sections | **58** (all of them) | `src/data/counters.json` |
| shelf notes (`of:`) | 9 | `src/data/counters.json` |
| `>> pairs-with:` from other recipes | 38 recipes | `recipes/*.cook` |
| a reader's saved plan | unknowable | their `localStorage` |

Plus bookmarks and whatever a search engine indexed in the day the site has been up.

**Every one of the 58 URLs keeps answering.** `/<variant-slug>/` is built as a forwarding
address: a page with the canonical link, a `refresh`, and a visible sentence naming where it
went — `/<base-slug>/#vessel-<kit>`. It carries no table, no schedule, no card, no timers. It is
not a second page of the dish; it is where the dish's second page used to be.

A real edge `301` is better than a `refresh`, and it is a Cloudflare concern rather than a build
concern — `wrangler.jsonc` serves `./dist` as static assets, and a `_redirects` file there would
do it. **It is deliberately not done here**: static assets win over `_redirects` when both match,
so shipping both would mean shipping the second one dead, and T-015-04 is still waiting on a
Cloudflare API token before anything about the deploy can be exercised at all. The forwarding
pages work on any host with no configuration, and `npm run verify` can prove all 58 of them
resolve, which no edge rule in this repository could. When S-014's publishing work can test an
edge rule, these 58 stubs are what it replaces.

Inside the site, **nothing links to a retired URL any more.** Every internal link now goes
through `pageOf()` in `src/lib/dishes.ts`, which sends a kitted record to its dish's page at that
vessel's anchor. The menus, the pairings, the search cards and the shopping list all point at the
one page.

## 4. What does the counter page list?

**`menuFor()` does not change, and neither does `src/data/counters.json`.**

This was the risk worth checking, and it came out free. Membership is the recipe's own
`>> counters:` line (`src/lib/counters.ts:80`), and **the 58 records stay in
`src/generated/recipes.json` exactly as they are** — only their *page* goes. So the three
appliance counters still find their 58 members, still print them under the headings
`counters.json` lists them under, and still print the same count.

It also came out free because base and variant sit on **disjoint** shelves. `carnitas` is at
Taquería, One Pot and The Bowl Shop; `carnitas-instant-pot` is at Instant Pot and nowhere else.
Not one of the 45 bases is shelved at an appliance counter, so no menu can print a dish twice and
no counter loses an item.

`scripts/check-menus.mjs` reads the built menu HTML and asks whether every slug `counters.json`
lists prints under the heading it was listed under. All three appliance menus keep listing all
58, so it passes unchanged. What changes is one attribute: the item's `href` is now the dish page
plus the vessel anchor rather than the retired URL.

## 5. Which of the 45 merge cleanly?

**All 45, because nothing is merged.** This is the finding that makes the three-file dishes easy
instead of hard.

The ticket was right that the variants genuinely disagree, and the disagreements are not
cosmetic. Over the 45 groups:

- **`slack` disagrees in 23 of the 45** — 15 where two stated levels differ, 8 where one vessel
  states a level and another says nothing. `beef-stew` is `forgiving` on the stove and `narrow`
  under pressure. `congee` is `narrow` plain and `unforgiving` in the pot. `tonkotsu-broth` is
  `unforgiving` plain and `narrow` in the pot.
- **`washing-up` disagrees in 32 of them**, usually by one or two — `pot-roast` is 1 / 3 / 4
  across the pot, the Instant Pot and the slow cooker.
- **`keeps` disagrees in 42 of them** — 22 where two stated characters differ, and 24 where one
  vessel says something and another says nothing (56 of the 58 variants carry `keeps`; 26 of the
  45 bases do not). Where two do speak they are different readings of the same dish:
  `carnitas-slow-cooker` says *"this one went in wetter; the broiler is the fix"*, which is not
  true of the other two.
- **`capacity` disagrees in 21 of them** — 19 present-against-absent and 5 where two stated
  vessels differ. `carnitas` declares none, `carnitas-instant-pot` declares 3 at *the Instant
  Pot's base*, `carnitas-slow-cooker` declares 3 at *the skillet*.

**Every one of those readings is true about its own vessel**, so the page carries all of them
side by side and reconciles nothing. A three-file dish is three vessels instead of two; the
component takes a list, so 13 groups of three cost exactly what 32 groups of two cost.

Concretely, no value of `slack`, `washing-up`, `keeps` or `capacity` is edited by this work —
`git diff recipes/` is empty, which is the only proof of that worth having.

---

## 6. What this really costs

Three things are genuinely worse afterwards, and none of them is hidden:

1. **A dish page with three vessels is three times the markup.** The build ships 627 pages
   instead of 685, but 45 of them are two or three recipes deep, so the total bytes fall by less
   than the page count suggests.
2. **58 URLs answer with a forwarding page rather than a `301`** until the deploy can carry an
   edge rule. A reader gets there; a search engine takes longer to agree.
3. **`capacity` is still not printed on any recipe page** — it never was, for any of the 685, and
   this ticket did not add it. The variant's capacity stays in `src/generated/recipes.json` and in
   `search.json`, where the front page's situation row reads it. Nothing was dropped; nothing was
   added either.

## 7. What the count now says

**627.** That is the number of dishes, and it is also the number of recipe pages, and after this
work those are the same statement — which is the whole point of the ticket.

The front page prints it in two places and the search prints it as the denominator of its result
line. The search still *searches* all 685 written versions — the Instant Pot clock is a real
answer to "under 30 minutes standing" and dropping it would lose a reader something — but it
**shelves one card per dish**, taking the best shelf any of that dish's vessels reaches and
linking to that vessel. So a reader who asks for something fast gets *carnitas, in the Instant
Pot*, one card, and the arithmetic underneath adds up to 627.

`docs/gaps/instant-pot.md` opens by saying the Instant Pot is a lid rather than a cuisine, and
that everything it sells was already written here. That is still true and this work does not
argue with it. Its shelf is untouched, its 25 dishes are still on it, and its ranked list of what
is missing still reads against the same slugs. What went is the second page, not the second
table: the same dish with the afternoon taken out of it is now a pane on the dish's own page.
