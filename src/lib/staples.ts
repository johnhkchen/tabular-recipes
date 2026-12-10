/*
 * The pantry test, exactly as src/data/staples.json defines it: a pattern matches whole words,
 * and `except` takes back the one or two names it would otherwise swallow (salt pork is pork).
 *
 * It lived inside plan.json.ts until /export.json needed the same answer. Two endpoints asking
 * one question get one function, so a shopping list and the export cannot disagree about
 * whether you already own the salt. Run at build time only: no page ships the staples file.
 */
import staplesData from '../data/staples.json';
import { matchesStaple } from './units.ts';

interface Staple {
  name: string;
  patterns: string[];
  except?: string[];
}

const staples = staplesData.staples as Staple[];

const test = (name: string): boolean =>
  staples.some((s) => matchesStaple(name, s.patterns) && !matchesStaple(name, s.except ?? []));

// Names repeat hard across the collection — thousands of rows, a few hundred distinct names —
// so the answer is kept per name. The staples file is fixed for the life of a build.
const byName = new Map<string, boolean>();

export function isStaple(name: string): boolean {
  let known = byName.get(name);
  if (known === undefined) {
    known = test(name);
    byName.set(name, known);
  }
  return known;
}
