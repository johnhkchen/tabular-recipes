/*
 * One dish, one page.
 *
 * `dish:` groups 45 of the collection's dishes into more than one file — a pot on a stove and
 * the same dish with the afternoon taken out of it — and each of those files used to be a whole
 * recipe page with its own slug, its own row in search.json, its own timers and its own card.
 * So `carnitas` and `carnitas-instant-pot` were two answers to a question that contained one
 * dish, and the collection counted the lid as a recipe.
 *
 * The dish keeps one page. The lid becomes a way of reading it: every vessel is a pane on the
 * dish's own page, at `#vessel-<kit>`, carrying its own table, its own clock and its own
 * `slack` / `washing-up` / `keeps` / `capacity`. **Nothing is merged.** Two vessels that
 * disagree about how long a thing keeps are both right about their own pot, and this module
 * never picks between them — it only says where each one is read.
 *
 * Everything that links to a recipe goes through `pageOf()`: the menus, the pairings, the search
 * cards, the shopping list. A record with a `kit` has no page of its own to link to any more,
 * and the one function that knows that is here rather than in five callers.
 */
import type { RawRecipe } from './tree.ts';

/** The three appliances, as they are written in `>> kit:`. */
export type KitName = string;

/**
 * A kit's name as it appears in a URL fragment: `Instant Pot` → `instant-pot`.
 *
 * Not derived from the slug. Thirteen of the collection's twenty-one `air-fryer-*` files are
 * variants and eight are dishes in their own right (`air-fryer-chicken-wings` is not a variant
 * of anything), so the slug cannot be read as a kit and `kit` has to be.
 */
export function kitSlug(kit: KitName): string {
  return kit
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** The fragment a vessel is read at. The plain way is the page itself, so it leads. */
export function vesselAnchor(kit: KitName | null): string {
  return kit === null ? 'vessel-plain' : `vessel-${kitSlug(kit)}`;
}

/**
 * Every file that is this dish, plain way first, then the kits in the order they are named.
 *
 * `scripts/parse-recipes.mjs` guarantees exactly one file per dish with no `kit:` — it throws
 * if a dish ever grows a second one — so the head of this list is always the dish's own page.
 * A dish with no variants gets a one-item list, which is the same shape and needs no branch at
 * the call site.
 */
export function vesselsOf(recipe: RawRecipe, all: RawRecipe[]): RawRecipe[] {
  if (recipe.variants.length === 0) return [recipe];
  const bySlug = new Map(all.map((r) => [r.slug, r]));
  const group = [recipe, ...recipe.variants.map((v) => bySlug.get(v.slug)!)].filter(Boolean);
  return [...group].sort(byVessel);
}

/*
 * Plain first, then kits by name. The order is alphabetical rather than meaningful because
 * nothing in the data ranks one appliance above another, and a stable order is what stops the
 * panes shuffling between builds.
 */
function byVessel(a: RawRecipe, b: RawRecipe): number {
  if (a.kit === b.kit) return a.slug.localeCompare(b.slug);
  if (a.kit === null) return -1;
  if (b.kit === null) return 1;
  return a.kit.localeCompare(b.kit);
}

/**
 * The dish this record is read on — itself when it is the plain way, its dish's plain file when
 * it is a lid.
 *
 * Returns `null` for a kitted record whose plain sibling is not in `all`, which cannot happen on
 * a full collection and is not worth throwing over in a link helper.
 */
export function dishPageOf(recipe: RawRecipe, all: RawRecipe[]): RawRecipe | null {
  if (recipe.kit === null) return recipe;
  const plain = recipe.variants.find((v) => v.kit === null);
  return plain ? (all.find((r) => r.slug === plain.slug) ?? null) : null;
}

/**
 * Where to send a reader who wants this record, relative to the site root and with no leading
 * slash — the shape `url()` takes.
 *
 * `carnitas` → `carnitas/`. `carnitas-instant-pot` → `carnitas/#vessel-instant-pot`.
 */
export function pageOf(recipe: RawRecipe, all: RawRecipe[]): string {
  if (recipe.kit === null) return `${recipe.slug}/`;
  const dish = dishPageOf(recipe, all);
  if (!dish) return `${recipe.slug}/`;
  return `${dish.slug}/#${vesselAnchor(recipe.kit)}`;
}

/** The records that get a page of their own: one per dish, 627 of the 685. */
export function dishes(all: RawRecipe[]): RawRecipe[] {
  return all.filter((r) => r.kit === null);
}

/**
 * The records whose page has gone, with where each one is read now.
 *
 * These 58 URLs were live before the merge and are pointed at from `src/data/counters.json`,
 * from 38 recipes' `>> pairs-with:` lines, and from whatever a reader saved. Every one of them
 * still answers — see `src/pages/[slug].astro`.
 */
export function movedPages(all: RawRecipe[]): { recipe: RawRecipe; to: string }[] {
  return all
    .filter((r) => r.kit !== null)
    .map((recipe) => ({ recipe, to: pageOf(recipe, all) }));
}
