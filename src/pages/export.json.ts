/*
 * Everything the site knows about every recipe, as one file for a program to read.
 *
 * The other two endpoints each carry what one page needs and leave the rest behind: plan.json
 * is a shopping list's worth, search.json is a card's worth. This one is for a reader with no
 * page at all — something on another machine that wants the collection without growing a second
 * Cooklang parser to get it. So it carries the whole recipe: the sentences, the amounts as
 * numbers, the clock, and every authored line the readers in src/lib/ have already parsed.
 *
 * NOTHING HERE IS WORKED OUT. Same rule as search.json, and it matters more here, because a
 * figure in this file is one a program will act on without a person looking at the page first.
 * Every value is a reader's answer written down: the clock through src/lib/time-summary.ts (the
 * function search.json uses, so the two cannot disagree about a minute), the pantry test through
 * src/lib/staples.ts (the one plan.json uses), the label through tree.ts's stepLabel() (the one
 * the table prints), the link through pageOf() and url() (the ones every page links through).
 * If this file and a recipe page ever disagree about a number, that is a defect in this file.
 *
 * WHAT IT KEEPS APART THAT A CARELESS EXPORT WOULD MERGE:
 *
 *   - null and nothing. `washingUp: null` is a recipe nobody has read; `{ items: [], count: 0 }`
 *     is memphis-dry-rub, which washes nothing. `keeps: null` is the same silence; `minutes: 0`
 *     is a dish that says outright it does not keep. Both pairs are different values here
 *     because they are different answers in the readers.
 *   - one ingredient used twice. Two rows, as plan.json has them. Merging is arithmetic, and
 *     whoever is adding things up should be the one to do it.
 *   - a step and the thing it made. `@&(~1)batter{}` is an edge in the table, not an
 *     ingredient, so it is never a row; in a step's `text` it reads as "the batter".
 *
 * NO BUILD TIME, ON PURPOSE. A reader on the other end tells what changed by comparing this
 * file, and per recipe by `sourceHash`. A timestamp would make every build a change.
 *
 * NOT ON ANY PAGE. Like the other two, nothing fetches this unless somebody asks for it.
 */
import type { APIContext } from 'astro';
import recipes from '../generated/recipes.json';
import { pageOf } from '../lib/dishes.ts';
import { boundSteps, costOf, servingsOf } from '../lib/scaling.ts';
import { buildSchedule } from '../lib/schedule.ts';
import { isStaple } from '../lib/staples.ts';
import { describeUnit, readNoteAmounts } from '../lib/units.ts';
import { timeSummaryOf } from '../lib/time-summary.ts';
import { type RawRecipe, stepLabel } from '../lib/tree.ts';
import { url } from '../lib/url.ts';

/** Bumped when a field changes meaning or goes away. Adding a field does not bump it. */
export const SCHEMA = 1;

export function GET({ site }: Pick<APIContext, 'site'>) {
  // astro.config.mjs always sets one; a build without it cannot write an absolute link.
  if (!site) throw new Error('export.json needs `site` in astro.config.mjs to write absolute links');
  const all = recipes as unknown as RawRecipe[];

  const list = all
    .map((recipe) => {
      const servings = servingsOf(recipe);
      const schedule = buildSchedule(recipe);
      return {
        slug: recipe.slug,
        title: recipe.title,
        path: recipe.path,
        /*
         * Where a person reads it. A `kit:` variant has no page of its own — it is a vessel on
         * its dish's page — so this is pageOf()'s answer and not `${slug}/`.
         */
        url: new URL(url(pageOf(recipe, all)), site).href,
        sourceHash: recipe.sourceHash,
        category: recipe.category,
        tags: recipe.tags,
        counters: recipe.counters,
        aka: recipe.aka,
        dish: recipe.dish,
        kit: recipe.kit,
        variants: recipe.variants.map((v) => v.slug),
        pairsWith: recipe.pairsWith,
        /*
         * The number every figure below was measured at, and the line as the author wrote it —
         * six files say a volume ("6 cups") rather than a count, and the number alone would hide
         * that from anything rescaling by it.
         */
        servings,
        servingsText: recipe.metadata.servings ?? null,
        ingredients: recipe.steps.flatMap((step) =>
          step.ingredients.map((ing) => {
            const note = readNoteAmounts(ing.note);
            return {
              name: ing.name,
              quantity: ing.quantity,
              // The parenthetical as written: often a second unit (`200 g`), sometimes a prep note
              // (`sliced`), sometimes both (`450 g; sliced 1/4-in thick`). Null when there is none.
              note: ing.note,
              /*
               * `value` and `unit` exactly as plan.json has them, and `unit` as units.ts reads
               * it: one spelling, its system, how many mL or g it is, whether it is a size
               * ("large") rather than a measure, and whether the table knew it at all.
               */
              amount: { ...ing.amount, canonical: describeUnit(ing.amount.unit) },
              /*
               * The same quantity measured again, read out of `note` — `450 g` from `(450 g;
               * sliced)` — so a program scaling the recipe scales both. Empty when the note
               * gives no mass or volume at its front. `each: true` says the measure is of ONE of
               * the things counted — `2 cans (15 oz each)` is 30 oz. `noteRest` is the note with
               * the measures taken out.
               */
              noteAmounts: note.amounts.map((a) => ({
                ...a,
                each: note.each,
                canonical: describeUnit(a.unit),
              })),
              noteRest: note.rest,
              staple: isStaple(ing.name),
              step: step.index,
            };
          }),
        ),
        steps: recipe.steps.map((step) => ({
          index: step.index,
          label: stepLabel(step),
          text: step.text,
          // The same sentence with ingredient names only, for a reader that shows the amounts
          // beside the step and scales them; there, a sentence saying "1 lb" goes stale.
          textWithoutAmounts: step.textWithoutAmounts,
          // The earlier steps whose result this one takes in: the table's edges.
          uses: step.refs,
          timers: step.timers.map((timer) => ({
            name: timer.name,
            text: timer.text,
            minutes: timer.minutes,
            attention: timer.attention,
          })),
        })),
        cookware: recipe.cookware,
        /*
         * The clock, as search.json carries it, and beside it what the author's `>> time:` line
         * says — the "recipe says" the page prints. They are kept apart because they disagree:
         * the clock only counts what was timed, so it is a floor by `untimedCount` operations, and
         * a mayonnaise with no timer in it reads 0 against the author's 20.
         */
        time: {
          ...timeSummaryOf(recipe, schedule),
          statedText: recipe.metadata.time ?? null,
          statedMinutes: schedule.authorMinutes,
        },
        washingUp: recipe.washingUp,
        keeps: recipe.keeps,
        slack: recipe.slack,
        capacity: recipe.capacity
          ? {
              ...recipe.capacity,
              // Which steps repeat with every load, and how many loads the recipe as written
              // already needs. Both are scaling.ts's answers, not this file's.
              steps: boundSteps(recipe, recipe.capacity),
              batches: servings === null ? null : costOf(recipe, servings, schedule)!.batches.written,
            }
          : null,
      };
    })
    // By slug, which never changes with a title edit, so a diff of two builds is a diff of recipes.
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));

  const body = { schema: SCHEMA, count: list.length, recipes: list };
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
