/*
 * What order a results list goes in, when the recipes in it come from twelve counters at once.
 *
 * Every shelf on this site was ordered by hand. The list the filters produce was not: it arrived
 * `title.localeCompare` and stayed that way, so a reader who turned a dial was handed whichever
 * matching recipes start early in the alphabet, sixty of them, and nothing else. The alphabet is
 * not neutral. It is an opinion about spelling, held very firmly, about a question nobody asked.
 *
 * THE STANDARD, IN ONE LINE. **How near the front of its own counter's menu a recipe sits.**
 * The first thing on every shelf, then the second thing on every shelf, and so on down. A recipe
 * that stands on several counters is read from the one it stands nearest the front of.
 *
 * That order already exists and it is already argued. All 22 counters carry authored sections in
 * src/data/counters.json — 8 on Bakery, 11 on the Deli and the Takeout Counter, 4 on the Air
 * Fryer — and between them they place every one of the collection's recipes, on every counter it
 * names. Measured 9 August 2026 against src/generated/recipes.json: 685 recipes, 930
 * recipe-counter pairs, none unplaced. A season of somebody's judgement is sitting in that file
 * and the front page was throwing it away.
 *
 * WHY DEPTH FIRST AND THE SHELF SECOND, which is the whole design. Reading counter by counter
 * instead — all of Bakery, then all of Panadería — would fill a sixty-card list with one shelf
 * and never reach the twentieth, because Bakery alone is 107 recipes. Dealing round the room
 * means the top of a broad list is one thing from each counter: Baguette, Cinnamon Rolls,
 * Carnitas, Har Gow, Scallion Pancakes, Banh Xeo. That is what the front page looks like when
 * nobody has typed anything, and it is what a reader who turns a dial should get too.
 *
 * NOTHING HERE COMPUTES A SCORE, and the shape of the comparator is the proof rather than the
 * promise. Three keys, compared in order, each one only consulted when the one before it ties:
 * depth, then shelf, then title. No key is multiplied, weighted, added to another or turned into
 * a number that stands for goodness. docs/gaps/filter.md:422 and T-010-02 argued against exactly
 * that, for the reason that a number hides the judgement inside it — and a lexicographic
 * comparator hides nothing: every position on this list can be traced to one line somebody wrote
 * in counters.json, and moving a recipe means moving it on the menu where a reader will also see
 * it move.
 *
 * TWO OTHER STANDARDS WERE AVAILABLE AND BOTH WERE REJECTED.
 *
 *   - ANSWER QUALITY FIRST — sort the stocks, rubs, doughs and drinks below the dinners, on the
 *     strength of T-010-03 reading all 227 results of one query and finding 143 of them wrong.
 *     The finding is real, and this order inherits a little of it for free without being asked
 *     to — a human writing a menu already put "The sauce shelf" and "Doughs and shells" near the
 *     bottom of their own counter. A little, and it was measured rather than assumed: on "under
 *     15 minutes standing there", sauces, dressings, spice blends, pickles, doughs and drinks
 *     were 9 of the 60 cards drawn before this change and are 7 of the 60 after. Anyone wanting
 *     the other 63% sorted should read that as this order declining to do their job for them.
 *     What it cannot do is invent the missing standard: *is it dinner* is
 *     not written on any recipe in the collection, so the site would have to derive it from
 *     `category` or from a step count — a field annotated for one job pressed into another,
 *     which is the exact complaint S-016 opens with. Deriving a judgement the files do not carry
 *     is the thing this story forbids, and this ticket owns no file under recipes/ in which to
 *     write it honestly.
 *   - CONFIDENCE FIRST — `stated` above `inferred` above a floor. Honest, and it sorts almost
 *     nothing: three values over 685 recipes leaves the alphabet deciding inside each band, so it
 *     would have been the same list with a coat on. It is also the S-016 trap by another door,
 *     because the recipes whose figures are stated are overwhelmingly the four appliance
 *     shelves — the ones an earlier story happened to annotate. Ordering by how well we know a
 *     recipe is ordering by which shelf got surveyed.
 *
 * A tie-break on title is fine and is still here, three keys down. A whole order on title is what
 * this file exists to remove.
 *
 * WHY THE MENU IS READ THROUGH menuFor() rather than off counters.json. The depth of a recipe is
 * its position on the menu **as that menu prints** — sections in the counter's own order, and
 * anything the sections forgot in the "Also" group menuFor() appends at the end. Read the raw
 * file instead and a recipe added to a shelf but not yet written into a section would have no
 * place at all, while the counter page it appears on says otherwise. One reading, so the results
 * list and the shelf can never disagree about which comes first.
 */
import { counters, menuFor } from '../lib/counters.ts';
import type { RawRecipe } from '../lib/tree.ts';

/** Where a recipe stands: which counter, and how far down that counter's printed menu. */
export interface Place {
  /** The counter's position in src/data/counters.json, which is the order the file lists them. */
  shelf: number;
  /** Items above it on that menu, counting through the sections in the order they print. */
  depth: number;
}

/**
 * Every recipe's place, read off the menus themselves.
 *
 * A recipe on several counters keeps the shallowest of them — the shelf it stands nearest the
 * front of, not the first shelf that happens to mention it. Hummus is fifth on the Shawarma
 * Counter, twenty-second down the Deli and ninetieth down The Bowl Shop, and the first of those
 * is the truer thing to say about it. 202 recipes stand on more than one counter.
 */
export function places(all: RawRecipe[]): Map<string, Place> {
  const found = new Map<string, Place>();
  counters.forEach((counter, shelf) => {
    let depth = 0;
    for (const section of menuFor(counter, all).sections) {
      for (const recipe of section.items) {
        const held = found.get(recipe.slug);
        if (!held || depth < held.depth) found.set(recipe.slug, { shelf, depth });
        depth += 1;
      }
    }
  });
  return found;
}

/**
 * Behind everything, in title order — the place a recipe on no counter at all gets.
 *
 * There is no such recipe today and check-recipes would be the place to refuse one. But a shelf
 * order cannot answer for something that is on no shelf, and putting it last is the only answer
 * that does not pretend otherwise.
 */
const UNSHELVED: Place = { shelf: counters.length, depth: Number.MAX_SAFE_INTEGER };

/**
 * The comparator, for anything carrying a slug and a title.
 *
 * Three keys, read in order and never combined: how far down its shelf, then which shelf, then
 * the title. Build it once per list — it reads all 22 menus to answer.
 */
export function byShelf(all: RawRecipe[]) {
  const where = places(all);
  const at = (slug: string) => where.get(slug) ?? UNSHELVED;
  return (a: { slug: string; title: string }, b: { slug: string; title: string }) => {
    const one = at(a.slug);
    const other = at(b.slug);
    return one.depth - other.depth || one.shelf - other.shelf || a.title.localeCompare(b.title);
  };
}

/** Every slug in that order, which is what a test can read and a human can eyeball. */
export function dealt(all: RawRecipe[]): string[] {
  return all
    .map((recipe) => ({ slug: recipe.slug, title: recipe.title }))
    .sort(byShelf(all))
    .map((recipe) => recipe.slug);
}
