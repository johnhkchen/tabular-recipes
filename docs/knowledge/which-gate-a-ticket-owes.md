# Which gate a ticket owes

**Read this before you run a check.** There are three of them, they cost very different amounts,
and until this page existed only one of them had a name anybody reached for. Fifty-three of the
sixty-six tickets on the board say `npm run verify`; twenty-two of those also say `verify:mobile`.
Almost none of them mean it literally — they mean *check your work*, and this page says what that
is for the ticket you are holding.

You should be able to pick your gate in one pass. If you only read one line: **run
`npm run verify:quick` while you are editing, and `npm run verify` once before Review.** The rest
of this page is the exceptions and the reasons.

---

## The three gates

| Gate | What it costs | When to run it |
| --- | --- | --- |
| `npm run verify:quick -- <your suites>` | **about 3 seconds** | As often as you like, all through Implement |
| `npm run verify` | **3.2 seconds** | Once, before Review |
| `npm run verify:mobile` | **about two and a half minutes** | You don't. CI runs it on every pull request |

**Where these numbers come from, and why it matters that they are recent.**
`docs/knowledge/what-the-checks-cost.md` §13 measured all of this on 9 August 2026, after the
S-015 work landed. Older figures on that same page and in S-015 are much larger and are no longer
true — see [the numbers that changed](#the-numbers-that-changed) at the bottom. If you have seen
"thirteen minutes" or "fifteen minutes" for the sweep somewhere, that is the old number.

### `npm run verify:quick` — the one to run mid-edit

```
npm run verify:quick -- src/lib/layout.test.ts src/styles/breakpoints.test.ts
```

Name the suites your ticket owns. It checks the recipes you actually changed, builds into your own
directory rather than the shared `dist/`, and runs the tests you named. Nothing it writes can
collide with another agent working the same branch.

**Naming your suites is the whole point of it.** Run it bare and it runs all twenty-four test files
instead, which costs a few seconds more and is the deliberate default: forgetting the argument gets
you more checking, not less.

Two honest cautions. **Name the wrong suite and it goes green on a broken tree** — that is what
scoping means, and it is why `npm run verify` still gates Review. And it does not see everything;
[what it cannot see](#what-the-quick-gate-cannot-see) is below, along with where each of those
things is caught instead.

**The 3-second figure is the one soft number on this page.** §13 re-measured the other two gates as
whole pipelines and did not re-time this one. What it did measure are the two stages this gate is
almost entirely made of — a build into your own directory at **1.03s** and a full `vitest run` at
**1.52s**, both well under what they cost when the gate was first timed at **2.9s**. So treat 2.9s
as a ceiling rather than a reading, and expect a little better.

### `npm run verify` — the one before Review

**3.2 seconds**, and nothing about it has changed. It parses every recipe, rebuilds
`src/generated/recipes.json`, runs all the tests, builds the site and reads the built menus back.
It is what nearly every ticket on the board already asks for, and it is what CI runs on every pull
request.

One run in fourteen came in at 4.8 seconds under load rather than 3.2. That is the gate's worst
case, not a warning sign.

### `npm run verify:mobile` — the one you almost certainly should not run

**Two and a half minutes** — 146.84s over three consecutive runs, all of which finished. It walks
every built page in headless Chrome at three widths, twice: once looking for sideways scroll, once
checking that everything a thumb has to hit is at least 44px.

**You do not need to run it, because it already runs without you.**
`.github/workflows/ci.yml` runs it as its own `sweep` job on every pull request, with a
thirty-minute cap. A CI runner is the right place for it: nothing else there is writing `dist/`
while the sweep reads it, so it cannot abort halfway through with `dist/ changed while this was
reading it` — which is exactly what happens when you run it on a laptop with three other agents
working the same branch.

**If your ticket changes what the sweep measures, run the isolated one instead** — that is the
first exception below.

**One thing worth knowing before you ever start it by hand.** The sweeps can hang: there is no
timeout on the round trip to Chrome, so if the connection goes away mid-run the process sits at 0%
CPU forever rather than failing. It has been much rarer since the sweeps got faster — eighteen
attempts in a row finished on 9 August — but nothing has been fixed, which is another reason to let
the runner with the thirty-minute cap carry it.

---

## Three kinds of ticket that owe more

A blanket rule would be wrong for these three. If your ticket is one of them, the extra check is
part of the work.

| If your ticket… | Run | Because |
| --- | --- | --- |
| owns `src/data/counters.json` | `node scripts/check-menus.mjs` | A slug can be listed on a counter and print on no page at all. Nine of them hid for two whole stories, and the page's own count was computed the same wrong way, so it always agreed with itself. **0.02s.** |
| edits `src/styles/**`, `src/layouts/**`, or any `.astro` template | `npm run verify:mobile:isolated`, once, at the end | You are changing the thing the sweep measures, so you should see the answer before a reviewer does. The isolated form sweeps your own build directory, so a peer rebuilding `dist/` cannot abort it. Same two and a half minutes. |
| adds or edits `.cook` files | `npm run verify` before Review | The cross-recipe rules — slug uniqueness, `pairs-with`, dish and kit variants, counter inheritance — live in `parse-recipes.mjs`, and the quick gate does not run it. Nothing cheaper can see them. |

Two notes on the first row. `check-menus` reads the built `dist/menu` and takes no arguments, so it
cannot read an isolated build — it needs a shared `npm run build` in front of it, which is why in
practice it arrives as the last stage of `npm run verify`. And 0.02 seconds is the whole cost:
there is no version of this ticket where skipping it saves you anything.

---

## What the quick gate cannot see

**A gate whose limits are undocumented gets trusted for things it cannot do**, which is worse than
a slow gate. Here is the whole list, and — the part that matters — where each one is caught instead.
Nothing here was dropped. It was moved.

| The quick gate does not see | Caught instead by |
| --- | --- |
| **Cross-recipe rules** — slug uniqueness, `pairs-with` resolution, dish and kit variants, counter inheritance. They live in `parse-recipes.mjs` because it is the only thing that sees the whole collection at once. | `npm run verify` before Review, and CI's `verify` job on every pull request. |
| **Whether a `.cook` edit changed what the site renders.** The quick gate reads your edit straight off disk; the build and the tests read `src/generated/recipes.json`, which is only rewritten by `npm run recipes`. | The same two — `npm run verify` runs `recipes` first. |
| **`check-menus`** — a slug listed on a counter that prints on no page. It hardcodes `dist/menu`, so it cannot read your isolated build at all. | The last stage of `npm run verify`, and CI's `verify` job. |
| **Anything only a rendered page shows** — sideways scroll, 44px tap targets, the sticky column. | CI's `sweep` job, on every pull request. And by you, with `verify:mobile:isolated`, if your ticket is the second exception above. |

The reason the quick gate skips the first two on purpose is worth saying plainly: `parse-recipes`
writes a 4.2 MB file every agent on the branch reads, and mid-story those cross-recipe rules are
answering for your peers' half-finished edits as much as for yours. Running it constantly makes it
a source of noise rather than of signal. Running it once, before Review, on a tree you are done
with, makes it a real check.

---

## The numbers that changed

Three places record what these gates cost, and they disagree. **The newest one wins**, and it is
§13 of `docs/knowledge/what-the-checks-cost.md`, dated 9 August 2026.

| | S-015 | the 7 August survey (§1–§10) | **§13, 9 August — use this** |
| --- | ---: | ---: | ---: |
| `npm run verify` | 14.80s | 6.55s | **3.2s** |
| `npm run verify:mobile` | 918.46s | 792.77s, as a sum of stages | **146.84s**, measured whole |
| in words | "fifteen minutes" | "about thirteen minutes" | **about two and a half minutes** |
| did the sweep finish? | not asked | 3 attempts in 9 | **18 in 18** |

Two things to know about reading that page, because both will catch you out:

- **Its opening paragraph is out of date on purpose.** It still says thirteen minutes and *two
  thirds of that is one line of code sleeping*. That was true on 7 August. §13 sits below the old
  survey rather than overwriting it, so that a reader arriving at an old figure can see the date it
  was taken. Scroll to §13.
- **Eighteen clean sweeps is not a repair.** The hang described in §7 has not been fixed; the runs
  just got short enough to hit it less often. Do not read "18 in 18" as "it is safe now."
