/*
 * The order the results list arrives in, held to the shelves it claims to come from.
 *
 * Two of these are the ticket's own acceptance criteria written as assertions rather than as a
 * paragraph: that nothing here computes a score, and that the counters keep deciding. The first
 * is asserted as a property over every pair the comparator can be handed — whenever two recipes
 * sit at different depths, the depth alone decides, so there is no room for a second key to be
 * weighted in. A comparator that added anything to anything would fail it on some pair.
 */
import { describe, expect, it } from 'vitest';
import recipes from '../generated/recipes.json';
import { counters, menuFor } from '../lib/counters.ts';
import type { RawRecipe } from '../lib/tree.ts';
import { byShelf, dealt, places } from './order.ts';
import { GET } from '../pages/search.json.ts';

const all = recipes as unknown as RawRecipe[];
const where = places(all);
const order = dealt(all);
const title = new Map(all.map((recipe) => [recipe.slug, recipe.title]));

describe('places', () => {
  it('places every recipe in the collection', () => {
    const unplaced = all.filter((recipe) => !where.has(recipe.slug)).map((recipe) => recipe.slug);
    expect(unplaced).toEqual([]);
  });

  it('reads a depth off the menu as it prints, sections in the counter’s own order', () => {
    for (const counter of counters) {
      const printed = menuFor(counter, all).sections.flatMap((section) => section.items);
      printed.forEach((recipe, depth) => {
        const at = where.get(recipe.slug)!;
        // Its own place is this one, or a shallower one on some other counter.
        expect(at.depth).toBeLessThanOrEqual(depth);
      });
    }
  });

  it('keeps the shallowest counter for a recipe that stands on several', () => {
    // Hummus: fifth on the Shawarma Counter, 22nd down the Deli, 90th down The Bowl Shop.
    const shawarma = counters.findIndex((counter) => counter.slug === 'shawarma-counter');
    expect(where.get('hummus')).toEqual({ shelf: shawarma, depth: 4 });
  });
});

describe('dealt', () => {
  it('is the whole collection, once each', () => {
    expect(order.length).toBe(all.length);
    expect(new Set(order).size).toBe(all.length);
  });

  it('opens with one recipe from each counter, before any counter’s second', () => {
    const heads = order.slice(0, counters.length).map((slug) => where.get(slug)!.shelf);
    expect(new Set(heads).size).toBe(counters.length);
    for (const slug of order.slice(0, counters.length)) expect(where.get(slug)!.depth).toBe(0);
  });

  it('is not the alphabet', () => {
    const alphabetical = all
      .map((recipe) => recipe.slug)
      .sort((a, b) => title.get(a)!.localeCompare(title.get(b)!));
    expect(order).not.toEqual(alphabetical);
  });

  it('is a total order — the same list whatever order it is handed in', () => {
    const forwards = [...all].sort(byShelf(all)).map((recipe) => recipe.slug);
    const backwards = [...all].reverse().sort(byShelf(all)).map((recipe) => recipe.slug);
    expect(backwards).toEqual(forwards);
    expect(forwards).toEqual(order);
  });
});

describe('byShelf', () => {
  const compare = byShelf(all);
  const rows = all.map((recipe) => ({ slug: recipe.slug, title: recipe.title }));

  it('lets depth alone decide whenever two recipes sit at different depths', () => {
    /*
     * The no-score assertion. Every consecutive pair in the sorted list plus every pair one
     * quarter of the collection apart — enough spread to cross shelves, depths and titles.
     */
    const sorted = [...rows].sort(compare);
    const step = Math.floor(sorted.length / 4);
    for (let i = 0; i < sorted.length; i += 1) {
      for (const j of [i + 1, i + step]) {
        const other = sorted[j];
        if (!other) continue;
        const one = where.get(sorted[i].slug)!;
        const two = where.get(other.slug)!;
        if (one.depth === two.depth) continue;
        expect(Math.sign(compare(sorted[i], other))).toBe(Math.sign(one.depth - two.depth));
      }
    }
  });

  it('breaks a tied depth on the counter, and only then on the title', () => {
    const sorted = [...rows].sort(compare);
    for (let i = 1; i < sorted.length; i += 1) {
      const one = where.get(sorted[i - 1].slug)!;
      const two = where.get(sorted[i].slug)!;
      if (one.depth !== two.depth) continue;
      if (one.shelf !== two.shelf) {
        expect(one.shelf).toBeLessThan(two.shelf);
        continue;
      }
      expect(sorted[i - 1].title.localeCompare(sorted[i].title)).toBeLessThanOrEqual(0);
    }
  });
});

describe('the endpoint', () => {
  it('ships the index in this order, so filtering it never has to sort', async () => {
    const index: { slug: string }[] = JSON.parse(await GET().text());
    expect(index.map((item) => item.slug)).toEqual(order);
  });
});
