/*
 * The file another machine reads the whole collection from, checked at its boundary.
 *
 * The leading underscore is Astro's, as on _search.json.test.ts: without it this builds to a
 * route. The endpoint promises one thing above all, that it says what the readers said and
 * nothing else, so most of what is here holds a field against the reader it came from, across
 * every recipe, rather than against a number typed into this file.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import recipes from '../generated/recipes.json';
import { readStepRefs } from '../lib/step-refs.ts';
import { describeUnit, readNoteAmounts } from '../lib/units.ts';
import { stepBlocks } from '../lib/step-labels.ts';
import { buildTree, type OpNode, type RawRecipe } from '../lib/tree.ts';
import { GET as exportGET, SCHEMA } from './export.json.ts';
import { GET as planGET } from './plan.json.ts';
import { GET as searchGET } from './search.json.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SITE = new URL('https://recipes.b28.dev');

const all = recipes as unknown as RawRecipe[];
const response = exportGET({ site: SITE });
const text = await response.text();
const file = JSON.parse(text);
type Entry = (typeof file.recipes)[number];
const bySlug = new Map<string, Entry>(file.recipes.map((r: Entry) => [r.slug, r]));
const entry = (slug: string): Entry => {
  const found = bySlug.get(slug);
  if (!found) throw new Error(`no export entry for ${slug}`);
  return found;
};

describe('the file', () => {
  it('is JSON with a schema, a count and the recipes, and nothing else', () => {
    expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(Object.keys(file).sort()).toEqual(['count', 'recipes', 'schema']);
    expect(file.schema).toBe(SCHEMA);
    expect(file.count).toBe(all.length);
  });

  it('has every recipe exactly once, in slug order', () => {
    const slugs = file.recipes.map((r: Entry) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect([...slugs].sort()).toEqual(all.map((r) => r.slug).sort());
    expect(slugs).toEqual([...slugs].sort());
  });

  /*
   * The far end tells what changed by comparing this file. Two builds of the same tree have to
   * be the same bytes, or every build reads as an edit to every recipe.
   */
  it('is the same bytes every time it is built from the same recipes', async () => {
    expect(await exportGET({ site: SITE }).text()).toBe(text);
  });

  it('gives every recipe the same keys', () => {
    const keys = Object.keys(file.recipes[0]).sort();
    const wrong = file.recipes.filter((r: Entry) => String(Object.keys(r).sort()) !== String(keys));
    expect(wrong.map((r: Entry) => r.slug)).toEqual([]);
  });

  it('refuses to write relative links when no site is configured', () => {
    expect(() => exportGET({ site: undefined })).toThrow(/site/);
  });
});

describe('where each recipe came from and where it is read', () => {
  it('fingerprints the .cook file as it is on disk', () => {
    const wrong = all.filter((recipe) => {
      const bytes = fs.readFileSync(path.join(ROOT, recipe.path));
      return entry(recipe.slug).sourceHash !== createHash('sha256').update(bytes).digest('hex');
    });
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  /*
   * A `kit:` variant has no page of its own since T-016-04; its link is a vessel on the dish's
   * page. This is the one link in the file that is not `${slug}/`, and the one a program would
   * get wrong by guessing.
   */
  it('links every recipe absolutely, and a variant to its vessel on the dish page', () => {
    for (const r of file.recipes) expect(r.url.startsWith('https://recipes.b28.dev/')).toBe(true);
    expect(entry('beef-with-broccoli').url).toBe('https://recipes.b28.dev/beef-with-broccoli/');
    const variant = all.find((r) => r.kit !== null)!;
    expect(entry(variant.slug).url).toMatch(/\/#vessel-[a-z0-9-]+$/);
    expect(entry(variant.slug).url).not.toContain(`/${variant.slug}/`);
  });
});

describe('the ingredients', () => {
  /*
   * Read against the SOURCE rather than the parse, because a reference that turned into a row
   * would be in both. On every step of every file, the `@` signs written there less the step
   * references readStepRefs() finds are exactly the rows the export gives that step.
   */
  it('never makes a step reference into a row', () => {
    const wrong: string[] = [];
    for (const recipe of all) {
      const source = fs.readFileSync(path.join(ROOT, recipe.path), 'utf8');
      const lines = source.split('\n');
      const refs = readStepRefs(source);
      const rows = entry(recipe.slug).ingredients;
      stepBlocks(lines).forEach((block, step) => {
        const ats = block.reduce((n, i) => n + (lines[i].match(/@/g)?.length ?? 0), 0);
        const got = rows.filter((row: Entry) => row.step === step).length;
        if (ats - refs[step].length !== got) wrong.push(`${recipe.slug} step ${step + 1}`);
      });
    }
    expect(wrong).toEqual([]);
  });

  it('keeps a repeat as two rows, in step order', () => {
    const wrong = all.filter((recipe) => {
      const rows = entry(recipe.slug).ingredients;
      const parsed = recipe.steps.flatMap((s) => s.ingredients.map((i) => [i.name, s.index]));
      return JSON.stringify(rows.map((r: Entry) => [r.name, r.step])) !== JSON.stringify(parsed);
    });
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  it('carries the same amounts and the same pantry answer as plan.json', async () => {
    const plan = JSON.parse(await planGET().text());
    const wrong: string[] = [];
    for (const p of plan) {
      const rows = entry(p.slug).ingredients;
      p.ingredients.forEach((want: Entry, i: number) => {
        const got = rows[i];
        if (
          got.name !== want.name ||
          got.quantity !== want.quantity ||
          got.amount.value !== want.amount.value ||
          got.amount.unit !== want.amount.unit ||
          got.staple !== Boolean(want.staple)
        ) {
          wrong.push(`${p.slug}: ${want.name}`);
        }
      });
    }
    expect(wrong).toEqual([]);
    expect(plan.length).toBe(file.count);
  });

  it('carries the second unit the file wrote in brackets', () => {
    const sugar = all
      .flatMap((r) => r.steps.flatMap((s) => s.ingredients.map((i) => [r.slug, i] as const)))
      .find(([, i]) => i.note === '200 g');
    expect(sugar).toBeDefined();
    const [slug, ing] = sugar!;
    expect(entry(slug).ingredients.some((r: Entry) => r.name === ing.name && r.note === '200 g')).toBe(true);
  });
});

/*
 * What a program needs to scale a recipe without a unit table or a note parser of its own. Both
 * are units.ts's answers; this holds the endpoint to carrying them for every row.
 */
describe('what a program needs to scale it', () => {
  it('says what every unit is, as units.ts reads it', () => {
    const wrong = file.recipes.flatMap((r: Entry) =>
      r.ingredients
        .filter((row: Entry) => JSON.stringify(row.amount.canonical) !== JSON.stringify(describeUnit(row.amount.unit)))
        .map((row: Entry) => `${r.slug}: ${row.name}`),
    );
    expect(wrong).toEqual([]);
    const row = entry('beef-with-broccoli').ingredients.find((i: Entry) => i.name === 'garlic');
    expect(row.amount).toEqual({
      value: 3,
      unit: 'cloves',
      canonical: { unit: 'clove', system: 'count', per: 1, size: false, known: true },
    });
  });

  it('reads the second measure out of every note, and leaves the rest of the note', () => {
    const wrong: string[] = [];
    for (const r of file.recipes) {
      for (const row of r.ingredients) {
        const reading = readNoteAmounts(row.note);
        const want = reading.amounts.map((a) => ({ ...a, each: reading.each, canonical: describeUnit(a.unit) }));
        if (JSON.stringify(row.noteAmounts) !== JSON.stringify(want) || row.noteRest !== reading.rest) {
          wrong.push(`${r.slug}: ${row.name}`);
        }
      }
    }
    expect(wrong).toEqual([]);
    const steak = entry('beef-with-broccoli').ingredients[0];
    expect(steak.noteAmounts).toEqual([
      {
        value: 450,
        unit: 'g',
        approximate: false,
        each: false,
        canonical: { unit: 'g', system: 'mass', per: 1, size: false, known: true },
      },
    ]);
    expect(steak.noteRest).toBe('sliced 1/4-in thick across the grain');
    const rows = file.recipes.flatMap((r: Entry) => r.ingredients);
    expect(rows.filter((row: Entry) => row.noteAmounts.length).length).toBeGreaterThan(3000);
    expect(rows.filter((row: Entry) => row.noteAmounts.some((a: Entry) => a.each)).length).toBeGreaterThan(5);
  });
});

/*
 * The note's measure and the quantity are two measures of one thing, so where they are in the
 * same system they have to agree. A program scaling by one and showing the other would print a
 * recipe that contradicts itself. 15% leaves room for the rounding cooks do (1/2 tsp is 2.46 mL
 * and is written 2.5); four rows were further apart than that, and were corrected.
 */
describe('two measures of one thing', () => {
  it('agree wherever they are in the same system', () => {
    const wrong: string[] = [];
    for (const r of file.recipes) {
      for (const row of r.ingredients) {
        const unit = row.amount.canonical;
        if (!unit?.known || row.amount.value === null) continue;
        for (const other of row.noteAmounts) {
          if (other.each || other.canonical.system !== unit.system) continue;
          const ratio = (other.value * other.canonical.per) / (row.amount.value * unit.per);
          if (ratio < 0.85 || ratio > 1.18) wrong.push(`${r.slug}: ${row.quantity} ${row.name} (${row.note})`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('the steps', () => {
  /*
   * The words the table prints, checked against the table itself rather than against
   * stepLabel(), which would only be checking that a function equals itself.
   */
  it('label each operation exactly as its table cell does', () => {
    const wrong: string[] = [];
    for (const recipe of all) {
      const tree = buildTree(recipe);
      const cells = new Map<number, string>();
      const walk = (node: OpNode) => {
        cells.set(node.stepIndex, node.label);
        for (const child of node.children) if (child.kind === 'op') walk(child);
      };
      walk(tree.root);
      const steps = entry(recipe.slug).steps;
      const prose = steps.filter((s: Entry) => !cells.has(s.index)).map((s: Entry) => s.label);
      for (const [index, label] of cells) {
        if (steps[index].label !== label) wrong.push(`${recipe.slug} step ${index + 1}`);
      }
      if (String(prose) !== String([...tree.headers, ...tree.footers])) wrong.push(`${recipe.slug} prose`);
    }
    expect(wrong).toEqual([]);
  });

  it('reads as sentences, with no cooklang left in them', () => {
    const wrong: string[] = [];
    for (const r of file.recipes) {
      for (const s of r.steps) {
        // `#1` is a grade of curing salt in a note, not cookware; cookware is `#name{`.
        if (!s.text || /@|~\{|~\w+\{|#[\w ]+\{|\{|\}/.test(s.text)) wrong.push(`${r.slug} ${s.index}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('can be read without its amounts, for a reader that lists them beside the step', () => {
    const steps = entry('beef-with-broccoli').steps;
    expect(steps[0].textWithoutAmounts).toBe(
      'Toss flank steak with egg white, cornstarch, Shaoxing wine, and baking soda, then rest 30 min in the fridge.',
    );
    const wrong: string[] = [];
    for (const recipe of all) {
      for (const step of recipe.steps) {
        const plain = entry(recipe.slug).steps[step.index].textWithoutAmounts;
        const named = step.ingredients.every((ing) => plain.includes(ing.name));
        const unchanged = step.ingredients.every((ing) => ing.display === ing.name);
        if (!named || (unchanged ? plain !== step.text : plain.length >= step.text.length)) {
          wrong.push(`${recipe.slug} step ${step.index + 1}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  it('reads a reference to an earlier step as what it made', () => {
    const steps = entry('beef-with-broccoli').steps;
    expect(steps[2].text).toMatch(/^Sear the velveted beef in 3 Tbs peanut oil in a very hot wok/);
    expect(steps[5].text).toBe(
      'Return the seared beef to the broccoli in sauce with whatever juices it gave up, and toss once off the heat.',
    );
    expect(steps[5].uses).toEqual([2, 4]);
  });

  it('carries every timer the reader found, with whose attention it is', () => {
    const wrong = all.filter((recipe) => {
      const got = entry(recipe.slug).steps.flatMap((s: Entry) => s.timers);
      const want = recipe.steps.flatMap((s) =>
        s.timers.map((t) => ({ name: t.name, text: t.text, minutes: t.minutes, attention: t.attention })),
      );
      return JSON.stringify(got) !== JSON.stringify(want);
    });
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });
});

describe('the clock', () => {
  it('says what search.json says, for every recipe', async () => {
    const search = JSON.parse(await searchGET().text());
    const wrong: string[] = [];
    for (const s of search) {
      const t = entry(s.slug).time;
      if (
        t.totalMinutes !== s.elapsedMinutes ||
        t.handsOnMinutes !== s.handsOnMinutes ||
        t.longestHandsOnMinutes !== s.longestHandsOnMinutes ||
        t.waitMinutes !== s.waitMinutes ||
        t.evidence !== s.evidence ||
        t.untimedCount !== s.untimedCount
      ) {
        wrong.push(s.slug);
      }
    }
    expect(wrong).toEqual([]);
    expect(search.length).toBe(file.count);
  });

  it('keeps the author’s own time line apart from the clock', () => {
    expect(entry('beef-with-broccoli').time).toMatchObject({
      totalMinutes: 33,
      statedText: '50 min',
      statedMinutes: 50,
    });
    const wrong = all.filter((r) => entry(r.slug).time.statedText !== (r.metadata.time ?? null));
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  it('reproduces the worked example in scaling.md §2', () => {
    expect(entry('gumbo').time).toMatchObject({ totalMinutes: 94, handsOnMinutes: 49, waitMinutes: 53 });
  });
});

/*
 * washing-up.ts and keeps.ts are both emphatic that absent and nothing are different answers and
 * different values. This is the boundary where a careless `||` would collapse them.
 */
describe('null and nothing', () => {
  it('keeps a sink with nothing in it apart from a sink nobody described', () => {
    expect(entry('memphis-dry-rub').washingUp).toEqual({ items: [], count: 0 });
    const unread = all.find((recipe) => !recipe.washingUp);
    expect(unread, 'every recipe now declares a sink line — name one that does not').toBeDefined();
    expect(entry(unread!.slug).washingUp).toBeNull();
    const wrong = all.filter(
      (r) => JSON.stringify(entry(r.slug).washingUp) !== JSON.stringify(r.washingUp ?? null),
    );
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  it('keeps a dish that does not keep apart from one nobody has said about', () => {
    const notAtAll = all.find((r) => r.keeps?.minutes === 0);
    const silent = all.find((r) => r.keeps === null);
    expect(notAtAll).toBeDefined();
    expect(silent).toBeDefined();
    expect(entry(notAtAll!.slug).keeps.minutes).toBe(0);
    expect(entry(notAtAll!.slug).keeps.character).toBeTruthy();
    expect(entry(silent!.slug).keeps).toBeNull();
    const wrong = all.filter(
      (r) => JSON.stringify(entry(r.slug).keeps) !== JSON.stringify(r.keeps ?? null),
    );
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  it('carries slack whole or not at all', () => {
    const wrong = all.filter(
      (r) => JSON.stringify(entry(r.slug).slack) !== JSON.stringify(r.slack ?? null),
    );
    expect(wrong.map((r) => r.slug)).toEqual([]);
  });

  it('carries the vessel with the steps it binds and the loads it already takes', () => {
    expect(entry('beef-with-broccoli').capacity).toEqual({
      servings: 2,
      vessel: 'the wok',
      operations: ['sear'],
      steps: [2],
      batches: 2,
    });
    expect(all.filter((r) => !r.capacity).every((r) => entry(r.slug).capacity === null)).toBe(true);
  });

  it('keeps the servings number apart from the line it was read from', () => {
    expect(entry('beef-with-broccoli').servings).toBe(4);
    expect(entry('beef-with-broccoli').servingsText).toBe('4');
  });
});

describe('who fetches it', () => {
  /*
   * Like search.json and plan.json, nothing on a page asks for this file. A fetch needs the name
   * in a string, so a string literal naming it is what is looked for; a comment saying the file
   * exists is not a fetch.
   */
  it('is not fetched by any page', () => {
    const named = /(['"])[^'"\n]*export\.json[^'"\n]*\1/;
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, name.name);
        if (name.isDirectory()) walk(full);
        else if (!/export\.json(\.test)?\.ts$/.test(name.name) && named.test(fs.readFileSync(full, 'utf8'))) {
          offenders.push(path.relative(ROOT, full));
        }
      }
    };
    for (const dir of ['src/pages', 'src/components', 'src/layouts', 'src/lib']) {
      if (fs.existsSync(path.join(ROOT, dir))) walk(path.join(ROOT, dir));
    }
    expect(offenders).toEqual([]);
  });
});
