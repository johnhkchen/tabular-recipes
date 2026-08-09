/*
 * The search index, as one file fetched on the first keystroke.
 *
 * It used to live in data- attributes on 241 cards, which put 47 KB of ingredient names into
 * every visit whether or not anyone searched. Now the pages carry none of it.
 *
 * It also carries the four numbers a tired cook sorts by — how long the dish takes, how much of
 * that you stand there, the longest stretch of that you cannot sit down in, and how many things
 * end up in the sink — plus one word saying whose the hands-on figure is. Four small numbers and
 * a word per recipe is cheap. A task list per recipe would not be, and is why nothing here
 * carries one: everything below is a summary, never the schedule it came from.
 *
 * The repeats came out of `find` to pay for it. It is built by concatenating six fields that
 * overlap heavily — a quarter of it was tokens already present — and the front page splits a
 * query on whitespace and asks `find.includes(word)` for each word on its own, so no query word
 * can contain a space and no result can depend on a token appearing twice. The endpoint came out
 * smaller than it went in.
 *
 * It now also carries what it costs to cook MORE of the thing, which is the one place that rule
 * needed an exception and did not get one. The front page's situation can ask for eight different
 * sizes, so the two honest shapes were a figure per recipe per size — sixteen thousand numbers, a
 * third again on a file everybody downloads to type one letter — or the numbers the model needs
 * and a small table for the 46 recipes a vessel binds. This is the second. `waitMinutes` with
 * `handsOnMinutes` is scaling.md §2's whole model wherever no capacity is declared, and `scaled`
 * carries costOf()'s own answers where one is. **Nothing here computes a cost**; it asks
 * src/lib/scaling.ts and writes down what it said.
 *
 * ---- and it now carries the two things the reader was choosing without ----
 *
 * `slack` was written on 416 files and reached only the recipe page; `cookware` was written on
 * 588 and reached nowhere. You only get to a recipe page by having already chosen, so the
 * sentence that would have changed the choice arrived after it. Neither becomes a dial — a
 * control could only gate on the level, which strips the reason — so what was missing was never
 * a knob. It was a sentence on the card.
 *
 * THE SHAPE, AND WHAT IT COST. Measured on the built endpoint at ee855ff, 685 recipes. Both
 * figures come off ONE build — the after file as it ships, and the same file with these three
 * keys deleted — because two builds minutes apart are two different corpora while T-016-01 and
 * T-016-02 are re-reading recipes, and a before that moved is not a before:
 *
 *     npm run build:isolated
 *     wc -c search.json ; gzip -9nc search.json | wc -c
 *
 *     before   345,044 raw   70,038 gzipped
 *     after    413,448 raw   93,153 gzipped     (+68,404 raw, +19.8%; +23,115 gzip, +33.0%)
 *
 * THE TOTALS MOVE AND THE DELTA DOES NOT, which is the useful thing about measuring this way.
 * Re-measured at c6c18c1, ed6e86d and ee855ff across two days of annotation, the before and after
 * totals each drifted a few hundred bytes as authors rewrote sink and slack lines; +68,404 raw
 * reproduced to the byte every time. Three keys cost what they cost whatever words are in them.
 *
 * Three shapes were possible and this is the expensive one: the whole reason, on every recipe
 * that has one. The other two were measured and rejected.
 *
 *   - SHIP THE LEVEL, FETCH THE REASON. +1,932 gzipped instead of +23,115, and it puts a fetch
 *     back on a page whose whole design is that one request answers everything it can be asked.
 *     Sixty cards means sixty requests or a second bulk file, and in the window between the card
 *     drawing and the reason landing the card says "Narrow" and nothing else — which is the vibe
 *     src/lib/slack.ts refuses to record, just briefly.
 *   - SHIP THE REASON ONLY WHERE IT CHANGES A DECISION. +19,831 gzipped: it buys 14% back by
 *     hiding the 70 `forgiving` sentences. It cannot justify that. "An extra hour in the pot
 *     changes little" is the sentence that tells a tired person they can start this and answer
 *     the door.
 *
 *     AND WATCH WHAT THAT SAVING DID. It was 23% — 115 forgiving sentences — when this was first
 *     measured at c6c18c1. T-016-01's re-read moved 45 recipes off `forgiving` and the saving fell
 *     to 14% without one line of code changing. A number that halves because an author picked a
 *     different word is not a saving, it is a hostage, and a rule keyed on the level word would
 *     have baked that drift into the transport layer. This is the strongest argument against the
 *     shape, and it only exists because the figure was measured twice.
 *
 * WHERE A CARD GOES, ADDED BY T-016-04, MEASURED THE SAME WAY. `page` and `dish` are written on
 * the 58 `kit:` rows and absent on the other 627, because `dish` equals `slug` on every plain
 * record and `page` is `${slug}/`. Measured off one build, against the same file with the two
 * keys deleted from every row:
 *
 *     before   413,448 raw   93,469 gzipped
 *     after    417,296 raw   94,120 gzipped     (+3,848 raw, +0.9%; +651 gzip, +0.7%)
 *
 * Writing them on all 685 instead costs 455,028 raw — +41,580, an order more, to say twice what
 * the reader already has. That is the whole argument for the `?? slug` at the two call sites.
 *
 * ON THE 47 KB ABOVE. The reason text is 48,277 bytes — the same order as the 47 KB this header
 * says was removed — but it is honest to say that the payload grew by 68,404, not 48,277: the
 * level word and two key names ride along on 416 entries. What makes it the better trade anyway
 * is where it rides. That 47 KB was on 241 cards on EVERY visit, searched or not; this is on a
 * file fetched on the first keystroke, so a reader who never searches pays nothing.
 *
 * The level and the reason are two keys rather than one packed string. Packing saves ~7,500 raw
 * and ~300 gzipped — gzip already eats 416 repetitions of a key name — and would hand the browser
 * a line readSlack() has already parsed. Same rule as the costs above: write down what the module
 * said, do not make the page work it out again.
 *
 * WHICH EQUIPMENT IS WORTH NAMING, because a card that prints every #cookware{} prints noise.
 * The rule, and the vocabulary it reads from, are src/components/asks.ts:
 *
 *     The card names everything a recipe asks for that a KITCHEN DOES NOT COME WITH — and that
 *     list of ordinary things is what is written down, so anything the list has never seen is
 *     named rather than dropped. Sizes and materials are not equipment. A thing whose name is a
 *     container with something in front of it (a `ramen bowl`) is that container.
 *
 * WHERE THE BOUNDARY SITS: the Dutch oven, 40 files, the most-named thing in the collection a
 * kitchen plausibly lacks — EXCLUDED, because the same recipes also say `heavy pot` (15 files)
 * for the same job, so naming it would print a purchase the recipe does not require. Alongside
 * it: a `loaf tin` is out and a `springform pan` is in, because the shape is the dish; a bare
 * `grill` is out (on thick-toast it is the thing in the oven) and a `charcoal grill` is in.
 *
 * That leaves 52 of the collection's 152 cookware strings and a line on 224 of 685 recipes, a
 * median of one item. `oven` (112), `skillet` (90) and `saucepan` (75) are dropped: nobody needs
 * telling a recipe uses a pan. The reader who is stopped is the one without a maamoul mould.
 */
import recipes from '../generated/recipes.json';
import { needsOf } from '../components/asks.ts';
import { byShelf } from '../components/order.ts';
import { TARGETS } from '../components/situation.ts';
import { buildSchedule, handsOnEvidence } from '../lib/schedule.ts';
import { type Cost, costOf, servingsOf } from '../lib/scaling.ts';
import { pageOf } from '../lib/dishes.ts';
import type { RawRecipe } from '../lib/tree.ts';

/** The same words, each kept once, in the order they were first written. */
const unique = (text: string) => [...new Set(text.split(/\s+/).filter(Boolean))].join(' ');

/** `A` = the one-cook clock less the work in it, to the two decimals costOf() keeps. */
const wait = (cost: Cost | null): number =>
  cost ? Math.round((cost.elapsed.written - cost.standing.written) * 100) / 100 : 0;

export function GET() {
  const all = recipes as unknown as RawRecipe[];
  const index = all
    .map((recipe) => {
      const schedule = buildSchedule(recipe);
      /*
       * The recipe costed at its own size. `Growth.written` is the same figure whatever target is
       * asked for, so this one call is where `waitMinutes` comes from. The schedule is handed
       * over rather than rebuilt — costOf() takes one for exactly this reason.
       */
      const servings = servingsOf(recipe);
      const written = servings === null ? null : costOf(recipe, servings, schedule);
      return {
        slug: recipe.slug,
        title: recipe.title,
        counters: recipe.counters,
        /*
         * Where the card goes when it is pressed, and which dish it is a version of — on the 58
         * `kit:` rows only.
         *
         * A `kit:` variant has no page of its own since T-016-04: it is a vessel on its dish's
         * page, at `#vessel-<kit>`, and the browser cannot work that out from a slug. On the
         * other 627 both answers ARE the slug — `dish` equals `slug` on every plain record in
         * the collection, and check-recipes cannot make one where it does not — so writing them
         * out would be 1,254 rows of string the reader already has. Absent rather than null,
         * the way `vessel` and `slack` are, and the two call sites read `?? slug`.
         */
        page: recipe.kit ? pageOf(recipe, all) : undefined,
        dish: recipe.kit ? recipe.dish : undefined,
        // Everything the box looks through. `aka` is in here because people search for what
        // they ordered, not for what a cook would call it.
        find: unique(
          [
            recipe.title,
            recipe.category,
            ...recipe.counters,
            ...recipe.aka,
            ...recipe.tags,
            ...recipe.ingredientNames,
          ]
            .join(' ')
            .toLowerCase(),
        ),
        /*
         * Elapsed, not the sum: two parallel one-hour waits take one hour. Nothing is rounded
         * on the way out — the clock already rounded these, and rounding twice is two opinions
         * about one minute.
         */
        elapsedMinutes: schedule.totalMinutes,
        handsOnMinutes: schedule.handsOnMinutes,
        longestHandsOnMinutes: schedule.longestHandsOnMinutes,
        /*
         * The count, or null for a recipe that never declared one — which is most of them.
         * Absent and zero are different answers, and `?.` rather than a falsy test is what
         * keeps memphis-dry-rub's genuine nothing-to-wash from turning into silence.
         */
        washingUpCount: recipe.washingUp?.count ?? null,
        /*
         * Whether the hands-on figure above is the recipe's word, our reading, or nobody's.
         * Worked out in schedule.ts and shipped as its answer rather than as the two raw
         * numbers behind it, so that hiding an unannotated recipe takes writing a line that
         * says so. Left to the browser, the quiet default is the wrong one: 327 recipes pass
         * "under fifteen minutes standing" on no evidence at all.
         */
        evidence: handsOnEvidence(schedule),
        /*
         * How much the recipe makes, which is the size every figure above was measured at. Null
         * on nothing in the collection today — `>> servings:` parses on all 685 files — and the
         * key is still here, because a page that scales a recipe with no baseline is the plan
         * page printing `serves 4 → 12` all over again.
         */
        writtenServings: servings,
        /*
         * scaling.md §2's `A`: unattended minutes ON THE CRITICAL PATH, which is not
         * `elapsedMinutes` above. `A + H` is the one-cook clock and sits at or above the timeline
         * the page draws, because the timeline runs some hands-on work on a second pair of hands
         * — gumbo is 102 against 94. Read off costOf()'s own written figures rather than summed
         * here, so the two cannot drift.
         */
        waitMinutes: wait(written),
        /*
         * The vessel, on the 46 files where one binds. The number and the author's own words for
         * it, because a capacity is a fact about a kitchen (§4.2) and a reader with a smaller pan
         * can do a correction no model can — but only if the page says which pan.
         */
        capacityServings: recipe.capacity?.servings,
        vessel: recipe.capacity?.vessel,
        /*
         * `[elapsed, standing, longest]` at each of the situation's sizes, clamped at the size
         * the recipe is written for. Only where a vessel binds: everywhere else the browser has
         * the whole model already in `waitMinutes` and `handsOnMinutes`, and 639 rows of numbers
         * that can be derived is 639 rows that can disagree.
         */
        scaled:
          recipe.capacity && servings !== null
            ? TARGETS.map((wanted) => {
                const cost = costOf(recipe, Math.max(wanted, servings), schedule)!;
                return [cost.elapsed.at, cost.standing.at, cost.longest.at];
              })
            : undefined,
        /*
         * Whether it is still good on Thursday, which is the half of "six people over three days"
         * that scaling cannot see. The span never travels without what the dish is like when you
         * get there: keeps.ts refuses a bare duration from an author because a duration on its
         * own is a shelf life, and a card printing one would ship the very form it refuses.
         */
        keepsText: recipe.keeps?.text,
        keepsCharacter: recipe.keeps?.character,
        /*
         * How much room the recipe leaves you, and what goes wrong when you run out — the
         * author's own two halves, never one without the other. The level travels with the
         * reason for the same argument keeps.ts makes about a bare duration: a level on its own
         * is a shelf life, and a card printing one would ship the very form slack.ts refuses.
         * Absent on 269 files, which is an honest answer and costs the payload nothing.
         */
        slack: recipe.slack?.level,
        slackReason: recipe.slack?.reason,
        /*
         * What this asks for that a kitchen might not have, in the author's own words and at the
         * boundary the header states. Nothing is derived: this filters the recipe's own
         * `#cookware{}` list and prints what survives. Absent on 461 files.
         */
        needs: needsOf(recipe.cookware),
        /** Operations the recipe never timed. Every figure above is a floor by exactly this much. */
        untimedCount: schedule.untimedCount,
      };
    })
    /*
     * The order the front page hands out, decided here so that every list the page draws — the
     * matches, the ones that don't stretch, the ones nobody wrote down — is in it without the
     * browser sorting anything. Filtering only removes rows, so the survivors keep this order.
     *
     * It is the order the counters are already in: the front of every shelf first, then the next
     * thing along. src/components/order.ts holds the standard and the argument for it, including
     * why the two other candidates were turned down. What it is NOT is `title.localeCompare`,
     * which is what stood here and which handed a reader who turned a dial whichever sixty
     * matching recipes start early in the alphabet.
     */
    .sort(byShelf(all));

  return new Response(JSON.stringify(index), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
