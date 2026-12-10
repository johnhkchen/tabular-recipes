/*
 * The equipment rule, held to the whole collection rather than to a handful of examples.
 *
 * A rule about which things are "worth naming" is a judgement, and a judgement is exactly the
 * kind of thing that drifts quietly. So the two numbers it produces over the 685 files are
 * asserted here: change the rule and this file says how much it moved, rather than the next
 * reader discovering it on a card.
 *
 * The named boundary cases are each asserted by name, because each one is a decision the header
 * comment argues for and none of them is obvious from the code.
 */
import { describe, expect, it } from 'vitest';
import recipes from '../generated/recipes.json';
import type { RawRecipe } from '../lib/tree.ts';
import { type Asks, needsLine, needsOf, slackLine, worthNaming } from './asks.ts';

const all = recipes as unknown as RawRecipe[];
const bySlug = new Map(all.map((recipe) => [recipe.slug, recipe]));
const recipe = (slug: string): RawRecipe => {
  const found = bySlug.get(slug);
  if (!found) throw new Error(`no recipe ${slug}`);
  return found;
};

const distinct = [...new Set(all.flatMap((r) => (r.cookware ?? []).map((c) => c.toLowerCase())))];

describe('what a kitchen comes with', () => {
  /*
   * Nobody needs telling a recipe uses a pan. Each of these is a boundary the rule was written to
   * place, and `dutch oven` is THE boundary: 40 files, the most-named thing in the collection a
   * kitchen might not have, excluded because the same recipes say `heavy pot` for the same job.
   */
  it('names none of it', () => {
    const ordinary = [
      'oven', 'skillet', 'saucepan', 'bowl', 'sheet pan', 'pot', 'frying pan', 'stockpot',
      'dutch oven', 'heavy pot', 'wide pan', 'soup pot',
      '9x13-in baking dish', '8-in nonstick skillet', 'cast-iron skillet', 'fine-mesh sieve',
      'loaf tin', 'loaf pan', '9-in round cake pan', '8-in round cake pans',
      'ramen bowl', 'balti bowl', 'half-gallon jar', 'spice sachet', 'cloth tea bag',
      'clean tea towel', 'butcher paper', 'kitchen twine', 'long spoon', 'oven-safe bowls',
      'grill', 'broiler', 'gas flame', 'fridge', 'freezer', 'colander', 'foil pan',
      'foil-lined sheet pan', 'half-sheet pan', '4 teacups', '6 ramekins', '8 cups',
    ];
    expect(ordinary.filter(worthNaming)).toEqual([]);
  });

  it('does not change its mind about a size or a material', () => {
    const pairs: [string, string][] = [
      ['8-in springform pan', 'springform pan'],
      ['cast-iron skillet', 'skillet'],
      ['small food processor', 'food processor'],
      ['heavy saucepan', 'saucepan'],
      ['9x13-in baking dish', 'baking dish'],
      ['bamboo steamer', 'steamer'],
    ];
    for (const [dressed, bare] of pairs) {
      expect([dressed, worthNaming(dressed)]).toEqual([dressed, worthNaming(bare)]);
    }
  });
});

describe('what a kitchen might not have', () => {
  /*
   * Every item docs/gaps/filter.md:102-106 raised, at the count it gave, plus the wok. The counts
   * are here rather than a bare `worthNaming` because the gap document's argument is about how
   * many readers each one stops.
   */
  it('names every item the gap document raised, at the count it gave', () => {
    const counted = (name: string) =>
      all.filter((r) => (r.cookware ?? []).some((c) => c.toLowerCase() === name)).length;
    const expected: [string, number][] = [
      ['wok', 31], ['instant pot', 31], ['mortar', 22], ['slow cooker', 20], ['blender', 13],
      ['food processor', 11], ['spice grinder', 10], ['smoker', 9], ['baking steel', 6],
      ['mandoline', 1], ['pasta roller', 1], ['ice cream maker', 1], ['maamoul mould', 1],
    ];
    for (const [name, count] of expected) {
      expect([name, worthNaming(name), counted(name)]).toEqual([name, true, count]);
    }
  });

  it('names the shape that is the dish, and the fire that is not a setting', () => {
    const named = [
      'springform pan', 'tube pan', 'tart pan', 'bundt pan', 'madeleine pan', 'maamoul mould',
      'charcoal grill', 'comal', 'tawa', 'plancha', 'crepe pan', 'tamagoyaki pan', 'paella pan',
      'karahi', 'bean pot', 'tagine', 'cazuela', 'banneton', 'peel', 'mitad', 'molcajete',
      'suribachi', 'double boiler', 'french press', 'phin filter', 'waffle iron', 'pizzelle iron',
      'ricer', 'mill', 'terrine', 'bamboo mat', 'air fryer basket', 'immersion blender',
    ];
    expect(named.filter((one) => !worthNaming(one))).toEqual([]);
  });

  /*
   * The failure direction, asserted rather than described. A curated list of specialist kit would
   * fail closed — the 153rd cookware string anybody writes gets no line and nobody finds out.
   * This one fails open, which is the whole reason it is written as an exclusion list.
   */
  it('names a thing it has never seen', () => {
    expect(worthNaming('gelato paddle')).toBe(true);
    expect(worthNaming('lauhala mat')).toBe(true);
    expect(worthNaming('12-in gelato paddle')).toBe(true);
  });
});

describe('over the whole collection', () => {
  it('names 55 of the 156 strings anybody has written', () => {
    expect(distinct).toHaveLength(156);
    expect(distinct.filter(worthNaming)).toHaveLength(55);
  });

  it('gives 239 of the 706 recipes a line, and none of them more than two items', () => {
    const lines = all.map((r) => needsOf(r.cookware)).filter(Boolean) as string[][];
    expect(all).toHaveLength(706);
    expect(lines).toHaveLength(239);
    expect(Math.max(...lines.map((one) => one.length))).toBe(2);
  });

  it('is absent, never empty, for a recipe that asks for nothing unusual', () => {
    expect(needsOf(undefined)).toBeUndefined();
    expect(needsOf([])).toBeUndefined();
    expect(needsOf(['oven', 'skillet'])).toBeUndefined();
    expect(needsOf(recipe('bagels').cookware)).toBeUndefined();
    expect(needsOf(recipe('taco-seasoning').cookware)).toBeUndefined();
  });

  /*
   * beef-rendang is the recipe docs/gaps/filter.md argues equipment from, and its own cookware
   * line reads `pot, skillet` — no wok. The rule prints what the author wrote, so it gets no
   * line, and that is correct behaviour on an annotation gap that belongs to recipes/.
   */
  it('prints what the author wrote, including where the author wrote nothing', () => {
    expect(recipe('beef-rendang').cookware).toEqual(['pot', 'skillet']);
    expect(needsOf(recipe('beef-rendang').cookware)).toBeUndefined();
    expect(needsOf(recipe('pad-thai').cookware)).toContain('wok');
  });

  it('keeps the author’s own words, order and all', () => {
    expect(needsOf(recipe('maamoul').cookware)).toEqual(['food processor', 'maamoul mould']);
    expect(needsOf(recipe('french-vanilla-ice-cream').cookware)).toEqual(['ice cream maker']);
    expect(needsOf(recipe('aioli').cookware)).toEqual(['mortar']);
    expect(needsOf(recipe('mashed-potatoes').cookware)).toEqual(['ricer']);
  });
});

describe('the line about the kit', () => {
  it('says it the way a person would', () => {
    expect(needsLine({ needs: ['wok'] })).toBe("You'll need a wok.");
    expect(needsLine({ needs: ['ice cream maker'] })).toBe("You'll need an ice cream maker.");
    expect(needsLine({ needs: ['8-in springform pan'] })).toBe("You'll need an 8-in springform pan.");
    expect(needsLine({ needs: ['10-in tube pan'] })).toBe("You'll need a 10-in tube pan.");
    expect(needsLine({ needs: ['food processor', 'maamoul mould'] })).toBe(
      "You'll need a food processor and a maamoul mould.",
    );
  });

  it('says nothing at all when there is nothing to say', () => {
    expect(needsLine({})).toBe('');
    expect(needsLine({ needs: [] })).toBe('');
  });
});

describe('the line about the room it leaves you', () => {
  it('is the level and the whole reason, capitalised the one way', () => {
    expect(slackLine({ slack: 'narrow', slackReason: 'the window is a minute wide' })).toBe(
      'Narrow — the window is a minute wide',
    );
    expect(slackLine({ slack: 'forgiving', slackReason: 'an extra hour changes little' })).toBe(
      'Forgiving — an extra hour changes little',
    );
  });

  /*
   * The value is in the reason — a level with nothing after it is the vibe slack.ts spends a
   * paragraph refusing to record, so a half-filled entry says nothing rather than saying the half.
   */
  it('says nothing on a level with no reason, and nothing on silence', () => {
    expect(slackLine({})).toBe('');
    expect(slackLine({ slack: 'narrow' })).toBe('');
    expect(slackLine({ slackReason: 'orphaned' } as Asks)).toBe('');
  });

  it('reproduces all 437 reasons with nothing added or cut', () => {
    const spoken = all.filter((r) => r.slack);
    expect(spoken).toHaveLength(437);
    const wrong = spoken.filter((r) => {
      const line = slackLine({ slack: r.slack!.level, slackReason: r.slack!.reason });
      return !line.endsWith(` — ${r.slack!.reason}`) || line.toLowerCase() !== `${r.slack!.level} — ${r.slack!.reason}`.toLowerCase();
    });
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  it('is silent on the 269 recipes that never said', () => {
    const silent = all.filter((r) => !r.slack);
    expect(silent).toHaveLength(269);
    expect(slackLine({})).toBe('');
    expect(bySlug.get('mashed-potatoes')!.slack).toBeNull();
  });
});
