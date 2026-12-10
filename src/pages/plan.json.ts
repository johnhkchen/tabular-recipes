/*
 * Everything /list/ needs, as one file fetched once.
 *
 * The plan itself is four or five slugs in this browser's localStorage — the page cannot
 * know at build time which recipes it will have to add up, so it gets all of them and picks
 * out the ones on the plan. Same arrangement as search.json: no page carries this until
 * somebody asks for it.
 *
 * Only what a shopping list uses is in here. Steps, the tree, timers, tags and cookware
 * stay behind, because none of them ends up on a list.
 */
import recipes from '../generated/recipes.json';
import { pageOf } from '../lib/dishes.ts';
import { isStaple } from '../lib/staples.ts';
import type { RawRecipe } from '../lib/tree.ts';
import type { PlanIngredient, PlanRecipe } from '../lib/plan.ts';

/*
 * The pantry test is src/lib/staples.ts, shared with /export.json. It runs here, once per
 * build, so the page never ships the staples file.
 */

export function GET() {
  const all = recipes as unknown as RawRecipe[];
  const list: PlanRecipe[] = all
    .map((recipe) => {
      const ingredients: PlanIngredient[] = [];
      for (const step of recipe.steps) {
        for (const ing of step.ingredients) {
          /*
           * An ingredient used twice in one recipe stays two rows. They are two amounts of
           * the same thing and the list adds them up with combine(), the same way it adds
           * two recipes together — merging them here would just do it earlier and hide it.
           */
          const row: PlanIngredient = {
            name: ing.name,
            quantity: ing.quantity,
            amount: ing.amount,
          };
          if (isStaple(ing.name)) row.staple = true;
          ingredients.push(row);
        }
      }

      return {
        slug: recipe.slug,
        title: recipe.title,
        counters: recipe.counters,
        // Only the 58 `kit:` variants read anywhere but at their own slug. See search.json.ts.
        page: recipe.kit ? pageOf(recipe, all) : undefined,
        servings: recipe.metadata.servings ?? null,
        ingredients,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));

  return new Response(JSON.stringify(list), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
