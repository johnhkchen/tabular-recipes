/*
 * Turns the flat step list into the merge tree the table is a picture of.
 *
 * Leaves are ingredients (one row each). Internal nodes are operations. The edges come
 * from cooklang's intermediate-preparation references (`@&(~1)batter{}`), which the
 * parser resolves to step indices — so the tree is written in the .cook file, not guessed.
 */
import { cleanLabel } from './label.ts';
import type { Keeps } from './keeps.ts';
import type { Capacity } from './scaling.ts';
import type { Slack } from './slack.ts';
import type { WashingUp } from './washing-up.ts';


export interface RawIngredient {
  name: string;
  /** For reading: "1 1/2 cups". */
  quantity: string;
  note: string | null;
  display: string;
  /** For arithmetic: the same amount as a number, so two recipes can be added together. */
  amount: { value: number | null; unit: string | null };
}

export interface RawTimer {
  /** `~rise{90%min}` — the name says what kind of wait it is. */
  name: string | null;
  text: string;
  minutes: number | null;
  attention: 'hands-on' | 'unattended';
}

export interface RawStep {
  index: number;
  /**
   * The whole step as a sentence a person can cook from: ingredients and their amounts in place,
   * and a reference to an earlier step read as what it made ("the batter"). Not drawn anywhere —
   * the table reads `rawLabel` — and carried for /export.json, which has no table to point at.
   */
  text: string;
  /** The same sentence with each ingredient as its name alone, for a reader that lists the amounts. */
  textWithoutAmounts: string;
  /** The step text with its ingredients removed — see cleanLabel(). */
  rawLabel: string;
  /** A `>> step:` line on the line above the step wins over the derived label. */
  labelOverride: string | null;
  ingredients: RawIngredient[];
  refs: number[];
  timers: RawTimer[];
}

export interface RawRecipe {
  slug: string;
  /** Repo-relative path of the .cook file it came from. */
  path: string;
  /** sha256 of that file's bytes, hex, taken off the same read the parse used. */
  sourceHash: string;
  title: string;
  category: string;
  tags: string[];
  /** Where you would buy this. A recipe can sit at several counters. */
  counters: string[];
  /** True when the counters came from the category fallback rather than the file. */
  countersInferred: boolean;
  /** What this and its equipment variants have in common. */
  dish: string;
  /** The equipment that makes this variant different; null is the plain way. */
  kit: string | null;
  /**
   * How much room the recipe leaves you, and what actually goes wrong when you run out.
   * Authored, never derived. Null is the honest answer for a recipe that cannot name its
   * real failure, and most of the collection is null.
   */
  slack: Slack | null;
  /** What is wrong with a `>> slack:` line that is there but not whole. A diagnostic, not a fact. */
  slackProblem?: string | null;
  /**
   * What is in the sink when the food is on the table. Authored, never derived — `cookware`
   * below counts what a recipe NAMES, and a quart of frying oil names one wok. `null` is a
   * recipe that never declared one, which is most of them; `{ items: [], count: 0 }` is a
   * recipe that genuinely washes nothing. The two are different answers, so they are
   * different values.
   */
  washingUp: WashingUp | null;
  /** What is wrong with a `>> washing-up:` line that is there but not whole. A diagnostic. */
  washingUpProblem?: string | null;
  /**
   * How long it stays good and what it is like when you come back to it — the half of
   * *six people, over three days* that scaling cannot answer. Authored, never derived:
   * nothing about a dish's second morning can be read off its steps. `null` is a recipe
   * nobody has looked at, which is most of them, and `minutes: 0` is one that says outright
   * it does not keep. The two are different answers, so they are different values.
   */
  keeps: Keeps | null;
  /** What is wrong with a `>> keeps:` line that is there but not whole. A diagnostic. */
  keepsProblem?: string | null;
  /**
   * How many servings the limiting vessel holds, which vessel, and the operations it bounds
   * — the one fact the cost of cooking more of a thing cannot be worked out without.
   * Authored, never derived: it is a fact about a kitchen, and the same file is a different
   * number of batches in a different one. `null` is a recipe that is not vessel-bound, which
   * is nearly all of them and is the correct answer. See src/lib/scaling.ts.
   */
  capacity?: Capacity | null;
  /** What is wrong with a `>> capacity:` line that is there but not whole. A diagnostic. */
  capacityProblem?: string | null;
  /** What people call it when they order it. */
  aka: string[];
  /** Slugs of recipes that go with this one. Made mutual at build time. */
  pairsWith: string[];
  /**
   * The other files that cook this dish, and — when every one of them has declared it — how
   * many things each leaves in the sink. Null on a variant that never declared: one number
   * beside a silent sibling reads as a claim that the silent one washes nothing.
   */
  variants: { slug: string; title: string; kit: string | null; washingUpCount: number | null }[];
  /** Lowercased ingredient names, for searching. */
  ingredientNames: string[];
  /** Every #pan{} and #stand mixer{} the recipe asks for. */
  cookware: string[];
  metadata: Record<string, string>;
  steps: RawStep[];
  warnings?: string[];
}

export interface LeafNode {
  kind: 'ingredient';
  display: string;
  name: string;
  quantity: string;
  note: string | null;
  /** 1 — ingredients always sit in the leftmost column. */
  col: number;
  row: number;
  rowSpan: 1;
  parent: OpNode | null;
}

export interface OpNode {
  kind: 'op';
  label: string;
  stepIndex: number;
  children: TreeNode[];
  /** 1 + the deepest child's column. */
  col: number;
  row: number;
  rowSpan: number;
  parent: OpNode | null;
}

export type TreeNode = LeafNode | OpNode;

export interface RecipeTree {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  metadata: Record<string, string>;
  /** Full-width rows above the table: steps with no ingredients and no refs. */
  headers: string[];
  /** Same, but written after the first real step. */
  footers: string[];
  root: OpNode;
  leaves: LeafNode[];
}

const isOpStep = (step: RawStep) => step.ingredients.length > 0 || step.refs.length > 0;

/**
 * The words the table prints for a step: the `>> step:` line when there is one, the tidied
 * sentence otherwise. A step that uses nothing is a full-width row rather than a cell, and a
 * full-width row is a whole sentence, so it gets its capital letter back. One function, so the
 * table and anything that names a step to someone without a table cannot disagree.
 */
export function stepLabel(step: RawStep): string {
  const label = step.labelOverride ?? cleanLabel(step.rawLabel);
  if (isOpStep(step)) return label;
  return label ? label[0].toUpperCase() + label.slice(1) : '';
}

export function buildTree(recipe: RawRecipe): RecipeTree {
  const headers: string[] = [];
  const footers: string[] = [];
  const ops = new Map<number, OpNode>();
  let seenOp = false;

  for (const step of recipe.steps) {
    const label = stepLabel(step);
    if (!isOpStep(step)) {
      (seenOp ? footers : headers).push(label);
      continue;
    }
    seenOp = true;
    ops.set(step.index, {
      kind: 'op',
      label,
      stepIndex: step.index,
      children: [],
      col: 0,
      row: 0,
      rowSpan: 0,
      parent: null,
    });
  }

  if (ops.size === 0) {
    throw new Error(`${recipe.slug}: no step uses an ingredient, so there is no table to draw.`);
  }

  // Wire children: referenced steps first, then this step's own ingredients.
  for (const step of recipe.steps) {
    const node = ops.get(step.index);
    if (!node) continue;

    for (const ref of step.refs) {
      const child = ops.get(ref);
      if (!child) {
        throw new Error(
          `${recipe.slug}: step ${step.index + 1} references step ${ref + 1}, which makes nothing.`,
        );
      }
      if (child.parent) {
        throw new Error(
          `${recipe.slug}: step ${ref + 1} is used by two later steps. A table is a tree, ` +
            `so a preparation can only flow into one place. Split the recipe or duplicate the step.`,
        );
      }
      child.parent = node;
      node.children.push(child);
    }

    for (const ing of step.ingredients) {
      node.children.push({
        kind: 'ingredient',
        display: ing.display,
        name: ing.name,
        quantity: ing.quantity,
        note: ing.note,
        col: 1,
        row: 0,
        rowSpan: 1,
        parent: node,
      });
    }
  }

  const roots = [...ops.values()].filter((op) => !op.parent);
  if (roots.length > 1) {
    const labels = roots.map((r) => `step ${r.stepIndex + 1} ("${r.label}")`).join(', ');
    throw new Error(
      `${recipe.slug}: ${roots.length} steps end the recipe (${labels}). ` +
        `Add an @&(~1)… reference so every branch flows into one final step.`,
    );
  }
  const root = roots[0];

  assignColumns(root);
  const leaves: LeafNode[] = [];
  assignRows(root, leaves);

  return {
    slug: recipe.slug,
    title: recipe.title,
    category: recipe.category,
    tags: recipe.tags,
    metadata: recipe.metadata,
    headers,
    footers,
    root,
    leaves,
  };
}

/** col(op) = 1 + max(col(children)); ingredients are always column 1. */
function assignColumns(node: TreeNode): number {
  if (node.kind === 'ingredient') return 1;
  node.col = 1 + Math.max(...node.children.map(assignColumns));
  return node.col;
}

/*
 * Rows are the leaves in depth-first order, with the deepest child first. That ordering is
 * what makes the staircase descend to the right, and it matches how these tables are drawn
 * by hand: the long chain of operations rides along the top.
 */
function assignRows(node: TreeNode, leaves: LeafNode[]): void {
  if (node.kind === 'ingredient') {
    node.row = leaves.length;
    leaves.push(node);
    return;
  }
  node.children.sort((a, b) => b.col - a.col);
  const start = leaves.length;
  for (const child of node.children) assignRows(child, leaves);
  node.row = start;
  node.rowSpan = leaves.length - start;
}
