/*
 * The merge, held to the two promises that made it safe to do at all: every kitted file is
 * still reachable, and not one of its own annotations was flattened into its dish's.
 *
 * Most of these run over the whole collection rather than over a fixture, because the thing
 * worth guarding is not the arithmetic — it is that a later ticket writing a new variant, or
 * moving one between counters, cannot quietly strand a URL.
 */
import { describe, expect, it } from 'vitest';
import recipes from '../generated/recipes.json';
import {
  dishPageOf,
  dishes,
  kitSlug,
  movedPages,
  pageOf,
  vesselAnchor,
  vesselsOf,
} from './dishes.ts';
import type { RawRecipe } from './tree.ts';

const all = recipes as unknown as RawRecipe[];
const kitted = all.filter((r) => r.kit !== null);
const plain = all.filter((r) => r.kit === null);

describe('kitSlug', () => {
  it('writes the three appliances the way a fragment can carry them', () => {
    expect(kitSlug('Instant Pot')).toBe('instant-pot');
    expect(kitSlug('Slow Cooker')).toBe('slow-cooker');
    expect(kitSlug('Air Fryer')).toBe('air-fryer');
  });

  it('leaves no punctuation and no edge dashes for a URL to trip on', () => {
    expect(kitSlug('The Air Fryer & the Pot')).toBe('the-air-fryer-the-pot');
    expect(kitSlug('  Sous Vide  ')).toBe('sous-vide');
  });

  it('gives every kit in the collection a distinct fragment', () => {
    const kits = [...new Set(kitted.map((r) => r.kit!))];
    expect(new Set(kits.map(kitSlug)).size).toBe(kits.length);
  });
});

describe('vesselAnchor', () => {
  it('names the plain way rather than leaving it anonymous', () => {
    expect(vesselAnchor(null)).toBe('vessel-plain');
    expect(vesselAnchor('Instant Pot')).toBe('vessel-instant-pot');
  });
});

describe('the shape of the collection', () => {
  it('gives one page to each dish, and that is 627 of the 685 files', () => {
    expect(all).toHaveLength(685);
    expect(dishes(all)).toHaveLength(627);
    expect(new Set(all.map((r) => r.dish)).size).toBe(627);
  });

  it('retires 58 pages: 25 Instant Pot, 20 Slow Cooker, 13 Air Fryer', () => {
    expect(kitted).toHaveLength(58);
    const split: Record<string, number> = {};
    for (const r of kitted) split[r.kit!] = (split[r.kit!] ?? 0) + 1;
    expect(split).toEqual({ 'Instant Pot': 25, 'Slow Cooker': 20, 'Air Fryer': 13 });
  });

  it('groups 103 files into 45 dishes — 32 of two and 13 of three', () => {
    const sizes: Record<number, number> = {};
    for (const r of all) {
      const n = r.variants.length + 1;
      if (n > 1) sizes[n] = (sizes[n] ?? 0) + 1;
    }
    expect(sizes).toEqual({ 2: 64, 3: 39 });
    expect(64 / 2 + 39 / 3).toBe(45);
  });

  /*
   * The eight air-fryer recipes that are dishes rather than lids. They are the reason kitSlug
   * reads `kit` and never the slug: seven of these would be mangled into a variant of nothing.
   */
  it('leaves the eight kit-less air-fryer recipes alone', () => {
    const eight = [
      'air-fryer-chicken-thighs',
      'air-fryer-chicken-wings',
      'air-fryer-corn-ribs',
      'air-fryer-frozen-chips',
      'air-fryer-frozen-prawns',
      'air-fryer-frozen-spring-rolls',
      'air-fryer-padron-peppers',
      'air-fryer-reheated-pizza',
    ];
    for (const slug of eight) {
      const recipe = all.find((r) => r.slug === slug);
      expect(recipe, slug).toBeTruthy();
      expect(recipe!.kit, slug).toBeNull();
      expect(recipe!.variants, slug).toEqual([]);
      expect(pageOf(recipe!, all), slug).toBe(`${slug}/`);
    }
  });
});

describe('vesselsOf', () => {
  it('hands back a dish with no variants unchanged', () => {
    const one = all.find((r) => r.variants.length === 0)!;
    expect(vesselsOf(one, all)).toEqual([one]);
  });

  it('leads with the plain way, then the kits by name', () => {
    const carnitas = all.find((r) => r.slug === 'carnitas')!;
    expect(vesselsOf(carnitas, all).map((r) => r.slug)).toEqual([
      'carnitas',
      'carnitas-instant-pot',
      'carnitas-slow-cooker',
    ]);
  });

  it('reads the same list from any file in the dish', () => {
    const from = (slug: string) => vesselsOf(all.find((r) => r.slug === slug)!, all).map((r) => r.slug);
    expect(from('carnitas-slow-cooker')).toEqual(from('carnitas'));
  });

  it('puts every one of the 103 files on exactly one dish page', () => {
    const seen = new Map<string, number>();
    for (const dish of dishes(all)) {
      for (const vessel of vesselsOf(dish, all)) {
        seen.set(vessel.slug, (seen.get(vessel.slug) ?? 0) + 1);
      }
    }
    expect(seen.size).toBe(all.length);
    expect([...seen.entries()].filter(([, n]) => n !== 1)).toEqual([]);
  });
});

describe('pageOf', () => {
  it('leaves a dish at its own slug', () => {
    expect(pageOf(all.find((r) => r.slug === 'carnitas')!, all)).toBe('carnitas/');
  });

  it('sends a lid to its dish, at its own vessel', () => {
    expect(pageOf(all.find((r) => r.slug === 'carnitas-instant-pot')!, all)).toBe(
      'carnitas/#vessel-instant-pot',
    );
    expect(pageOf(all.find((r) => r.slug === 'air-fryer-chips')!, all)).toBe(
      'french-fries/#vessel-air-fryer',
    );
  });

  /*
   * The whole promise of the merge in one assertion: a link built for any of the 685 records
   * lands on a page that is really built, at a fragment that is really on it.
   */
  it('points every record at a page that exists, at an anchor that page carries', () => {
    const built = new Map(
      dishes(all).map((dish) => [
        `${dish.slug}/`,
        new Set(vesselsOf(dish, all).map((v) => vesselAnchor(v.kit))),
      ]),
    );
    for (const recipe of all) {
      const [path, fragment] = pageOf(recipe, all).split('#');
      expect(built.has(path), `${recipe.slug} -> ${path}`).toBe(true);
      if (fragment) expect(built.get(path)!.has(fragment), `${recipe.slug} -> #${fragment}`).toBe(true);
    }
  });
});

describe('dishPageOf', () => {
  it('is the record itself for a dish', () => {
    const one = all.find((r) => r.slug === 'carnitas')!;
    expect(dishPageOf(one, all)).toBe(one);
  });

  it('is the plain sibling for a lid, never another lid', () => {
    for (const recipe of kitted) {
      const dish = dishPageOf(recipe, all);
      expect(dish, recipe.slug).toBeTruthy();
      expect(dish!.kit, recipe.slug).toBeNull();
      expect(dish!.dish, recipe.slug).toBe(recipe.dish);
    }
  });
});

describe('movedPages', () => {
  it('accounts for all 58 retired URLs and sends none of them to itself', () => {
    const moved = movedPages(all);
    expect(moved).toHaveLength(58);
    for (const { recipe, to } of moved) {
      expect(to.startsWith(`${recipe.slug}/`), recipe.slug).toBe(false);
      expect(to, recipe.slug).toContain('#vessel-');
    }
  });

  it('retires no URL that still has a page', () => {
    const retired = new Set(movedPages(all).map((m) => m.recipe.slug));
    for (const dish of plain) expect(retired.has(dish.slug), dish.slug).toBe(false);
  });
});

/*
 * The line the ticket drew and this suite exists to hold: a vessel's own reading of how much
 * room it leaves you, what is in the sink, how it keeps and what bounds it is a fact about
 * THAT pot. Two vessels disagreeing is not a conflict to resolve — it is two true sentences —
 * so a later ticket that "tidies" one into the other should fail here.
 */
describe('what the merge must never flatten', () => {
  const groups = dishes(all)
    .filter((d) => d.variants.length > 0)
    .map((d) => vesselsOf(d, all));

  it('finds all 45 dishes that have more than one vessel', () => {
    expect(groups).toHaveLength(45);
  });

  const differs = (read: (r: RawRecipe) => unknown) =>
    groups.filter((g) => new Set(g.map((r) => JSON.stringify(read(r) ?? null))).size > 1).length;

  it('keeps the disagreements the collection actually holds', () => {
    expect(differs((r) => r.slack?.level), 'slack').toBe(23);
    expect(differs((r) => r.washingUp?.count), 'washing-up').toBe(32);
    expect(differs((r) => r.keeps?.character), 'keeps').toBe(42);
    expect(differs((r) => r.capacity && [r.capacity.servings, r.capacity.vessel]), 'capacity').toBe(21);
  });

  it('leaves every vessel its own four readings to print', () => {
    const carnitas = vesselsOf(all.find((r) => r.slug === 'carnitas')!, all);
    expect(carnitas.map((r) => r.washingUp?.count)).toEqual([1, 2, 3]);
    // The plain way and the slow cooker bound nothing; the Instant Pot bounds at its own base.
    expect(carnitas.map((r) => r.capacity?.vessel ?? null)).toEqual([
      null,
      "the Instant Pot's base",
      'the skillet',
    ]);
  });
});
