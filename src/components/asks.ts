/*
 * What a recipe asks of you before you commit: the kit you need, and the room it leaves you.
 *
 * Both of these were written down on hundreds of files and neither one left the recipe page,
 * which is the page you only reach by having already chosen. `slack` is on 416 recipes and
 * reached only Timeline.astro; `cookware` is on 588 and reached nowhere at all. This is the two
 * of them arriving where the choosing happens.
 *
 * Neither becomes a dial. A control could only gate on the level — which strips the reason, and
 * "forgiving" alone is a vibe — so what is missing here was never a knob. It was a sentence.
 *
 * ---- which equipment is worth naming -------------------------------------
 *
 * THE CARD NAMES EVERYTHING A RECIPE ASKS FOR THAT A KITCHEN DOES NOT COME WITH.
 *
 * The kitchen it assumes is KITCHEN below, written out: heat and an oven, pots and pans, sheet
 * pans and baking dishes, bowls, jars, cups and plates, a sieve and a colander, a knife, board,
 * whisk, spoon and fork, foil, paper, cloth and twine, a fridge and a freezer. Sizes and
 * materials are not equipment, so `8-in`, `heavy`, `cast-iron` and `nonstick` come off the front
 * of a name before it is looked up. A thing whose name is a container with something in front of
 * it — a `ramen bowl`, a `half-gallon jar`, a `spice sachet` — is that container.
 *
 * EVERYTHING ELSE IS NAMED, INCLUDING ANYTHING THIS LIST HAS NEVER SEEN. That is why it is an
 * exclusion list and not a curated list of specialist kit: a curated list fails closed, so the
 * 153rd cookware string anybody writes gets no line and nobody finds out. The failure that costs
 * a reader an evening is silence, not one redundant line.
 *
 * WHERE THE BOUNDARY SITS: the Dutch oven, 40 files, the most-named thing in the collection that
 * a kitchen plausibly does not have. It is EXCLUDED, and the collection settles it — the same
 * recipes also say `heavy pot` (15 files) for the same job, so the authors treat the two as
 * interchangeable. Naming it would print a purchase the recipe does not require, and this line's
 * whole value is that it names what you genuinely cannot proceed without. The boundary runs
 * alongside it in both directions on purpose:
 *
 *   - a `loaf tin` and a `cake pan` are excluded (a tin is a tin) and a `springform pan`, a
 *     `tube pan`, a `madeleine pan` and a `maamoul mould` are named — the shape IS the dish
 *   - a bare `grill` is excluded (on thick-toast it means the thing in the oven) and a
 *     `charcoal grill` is named — that is a fire in a garden, not a setting
 *   - a `wok`, a `comal`, a `tawa`, a `plancha` and a `baking steel` are named: the shape of the
 *     metal is the technique, and pad-thai in a saucepan is a different dish
 *
 * One thing this rule cannot fix, found while placing that last boundary. docs/gaps/filter.md
 * argues equipment from beef-rendang, and beef-rendang's own cookware line reads `pot, skillet`
 * — no wok. The rule prints what the author wrote, so beef-rendang gets no line, correctly. The
 * wok is on 28 other files (pad-thai, beef-chow-fun, lo-mein). That is an annotation gap in
 * recipes/, which is T-016-01's and T-016-02's directory and not this one's.
 *
 * Measured over the collection: 52 of the 152 distinct cookware strings are named, and 224 of
 * 685 recipes get a line — a median of one item, never more than two. `oven` (112), `skillet`
 * (90), `saucepan` (75), `bowl` (33) and a hundred others are dropped, because nobody needs
 * telling a recipe uses a pan.
 *
 * WHY THIS IS NOT IN src/lib/, and why dials.ts is imported by nobody here: the same answer
 * dials.ts and situation.ts each gave one directory over. This ticket owns src/pages/index.astro,
 * src/pages/search.json.ts, src/styles/** and new files under src/components/. Moving it later
 * is a rename.
 *
 * The one import is a read: slack.ts owns the vocabulary and the one rule for printing a level,
 * and a second opinion about a capital letter is how one field becomes two.
 */
import { type SlackLevel, slackWord } from '../lib/slack.ts';

/**
 * The three keys search.json adds for this, declared once and inherited by SituationItem.
 *
 * All three optional, and absent rather than null or empty: 269 recipes never wrote a slack line
 * and 461 ask for nothing a kitchen lacks, and JSON.stringify drops an undefined. Silence costs
 * the file nothing.
 */
export interface Asks {
  /** The author's word, unchanged. Never present without `slackReason`. */
  slack?: SlackLevel;
  /** The rest of the author's line. slack.ts refuses a level without one, so this is never ''. */
  slackReason?: string;
  /** What the recipe asks for that a kitchen might not have, in the author's own words. */
  needs?: string[];
}

/* ---- the rule ------------------------------------------------------------- */

/*
 * How big, what it is made of, what state it is in. None of these say what a thing IS, so they
 * come off the front of the name before it is looked up — otherwise `8-in nonstick skillet` is a
 * stranger and `skillet` is not, and the rule prints the same pan twice for one reader in three.
 */
const QUALIFIER =
  /^(?:\d+(?:[./x-]\d+)*(?:-?(?:in|inch|qt|quart|oz|cup|gallon|lb))?|half|half-gallon|half-sheet|quarter-sheet|large|small|medium|big|wide|deep|shallow|heavy|light|clean|dry|damp|nonstick|non-stick|non-reactive|fine|fine-mesh|coarse|oven-safe|heatproof|ovenproof|stainless|metal|glass|ceramic|enamel|enamelled|cast|cast-iron|iron|round|square|flat|long|short|lined|foil-lined|parchment-lined|greased|old|spare|second|another)$/;

/**
 * What a kitchen comes with. Anything a recipe names that is not one of these gets named.
 *
 * It is longer than the collection needs on purpose: a word here is a claim that a reader will
 * not be stopped by it, and the claim is cheaper to make now than to discover missing later.
 */
const KITCHEN = new Set([
  // heat
  'oven', 'broiler', 'grill', 'gas flame', 'flame', 'hob', 'stove', 'stovetop', 'burner',
  'microwave', 'kettle',
  // pans and pots
  'skillet', 'frying pan', 'fry pan', 'saucepan', 'pan', 'pot', 'stockpot', 'soup pot',
  'dutch oven', 'casserole', 'saucier',
  // things you put in the oven
  'sheet pan', 'baking sheet', 'sheet', 'tray', 'baking tray', 'baking dish', 'foil pan',
  'roasting pan', 'roasting tin', 'dish', 'plate', 'platter',
  'loaf pan', 'loaf tin', 'cake pan', 'cake tin', 'pie dish', 'pie pan', 'muffin tin',
  // things you put food in
  'bowl', 'mixing bowl', 'glass', 'cup', 'teacup', 'mug', 'jar', 'jug', 'pitcher',
  'ramekin', 'tin', 'container', 'tub',
  // things you pour through
  'colander', 'sieve', 'strainer', 'funnel',
  // things you hold
  'fork', 'spoon', 'whisk', 'knife', 'board', 'cutting board', 'chopping board',
  'masher', 'potato masher', 'grater', 'box grater', 'peeler', 'tongs', 'ladle', 'spatula',
  'rolling pin', 'measuring cup', 'scale', 'thermometer', 'timer', 'rack', 'wire rack',
  // things you wrap in
  'foil', 'parchment', 'baking paper', 'butcher paper', 'paper', 'cheesecloth', 'muslin',
  'tea towel', 'towel', 'kitchen twine', 'twine', 'string', 'skewer', 'toothpick', 'sachet',
  'spice sachet', 'tea bag', 'lid', 'plastic wrap', 'cling film', 'bag', 'freezer bag',
  // things that are cold
  'fridge', 'refrigerator', 'freezer', 'sink',
]);

/*
 * Containers whose modifier says what goes IN them, or what they are made of — never what they
 * do. A `ramen bowl` is a bowl and a `spice sachet` is a sachet.
 *
 * `pan`, `pot` and `grill` are deliberately NOT here, and that omission is the whole reason this
 * set is separate from KITCHEN: a `bean pot` is not a pot, an `Instant Pot` is emphatically not a
 * pot, a `springform pan` is not a pan, and a `charcoal grill` is not a grill.
 */
const GENERIC = new Set([
  'bowl', 'jar', 'glass', 'cup', 'teacup', 'mug', 'plate', 'platter', 'sachet', 'bag',
  'towel', 'tin', 'dish', 'tray', 'paper', 'twine', 'string', 'foil', 'board',
  'spoon', 'fork', 'knife', 'whisk',
]);

/** The word, and the two ways it might have been written as a plural. */
const singulars = (word: string) => [word, word.replace(/s$/, ''), word.replace(/es$/, '')];

/** The name with its sizes and materials off the front, in each way its last word might end. */
function forms(item: string): string[] {
  const words = item.toLowerCase().split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < words.length - 1 && QUALIFIER.test(words[i])) i++;
  const kept = words.slice(i);
  return singulars(kept[kept.length - 1] ?? '').map((last) =>
    [...kept.slice(0, -1), last].join(' '),
  );
}

/** Is this one of the things a kitchen does not come with? */
export function worthNaming(item: string): boolean {
  const shapes = forms(item);
  if (shapes.some((shape) => KITCHEN.has(shape))) return false;
  return !shapes.some((shape) => GENERIC.has(shape.split(' ').pop()!));
}

/**
 * The items on a recipe's cookware line worth naming, in the order the author wrote them.
 *
 * `undefined` rather than `[]` for a recipe that asks for nothing unusual, which is 461 of them:
 * absent is what keeps the endpoint from carrying 461 empty arrays.
 */
export function needsOf(cookware: readonly string[] | undefined): string[] | undefined {
  const named = [...new Set(cookware ?? [])].filter(worthNaming);
  return named.length ? named : undefined;
}

/* ---- what the card says ---------------------------------------------------- */

/**
 * `an` before a vowel, and before an 8 — `an 8-in springform pan`, `a 10-in tube pan`.
 *
 * The digit case is not a flourish: eight is the only leading number in the collection that takes
 * `an`, and four of the named items start with one.
 */
const article = (name: string): string => (/^(?:[aeiou]|8)/i.test(name) ? 'an' : 'a');

/** "a wok", "a food processor and a maamoul mould" — the author's words, with their articles. */
const listed = (items: string[]): string => {
  const each = items.map((item) => `${article(item)} ${item}`);
  if (each.length === 1) return each[0];
  return `${each.slice(0, -1).join(', ')} and ${each[each.length - 1]}`;
};

/**
 * "You'll need a wok." — and '' for the 461 recipes that ask for nothing a kitchen lacks.
 *
 * The empty string is how a card stays exactly the card it was: index.astro's card() skips a line
 * with no text, so silence here costs a recipe with no unusual kit nothing at all.
 */
export function needsLine(item: Asks): string {
  return item.needs?.length ? `You'll need ${listed(item.needs)}.` : '';
}

/**
 * "Narrow — the custard breaks past 82°C and will not come back."
 *
 * The same sentence Timeline.astro prints on the recipe page, through the same slackWord(), so
 * one field reads one way in both places. The reason is the author's, unedited and never
 * shortened: it is the whole value of the field, and a level on its own is the vibe slack.ts
 * refuses to record.
 */
export function slackLine(item: Asks): string {
  if (!item.slack || !item.slackReason) return '';
  return `${slackWord(item.slack)} — ${item.slackReason}`;
}
