---
id: S-015
title: where-the-checking-happens
type: story
status: open
priority: high
---

## Why

**The gate an agent waits on is fifteen minutes long, and it has never once run before anything
shipped.**

Measured cold on this machine, each stage timed as its own command with the exit code read from
the command rather than from a pipeline:

| Gate | Wall clock | Share of the pair |
| --- | ---: | ---: |
| `npm run verify` | **14.80s** | 1.59% |
| `npm run verify:mobile` | **918.46s** | 98.41% |

`npm run verify` is not the problem and never was. It parses 685 recipes, runs 1,229 tests and
builds all 710 pages in under fifteen seconds. **Thirty-nine tickets name it and it costs them
almost nothing.**

`verify:mobile` is 15 minutes. It is two headless-Chrome sweeps — `check-overflow` at 468.91s and
`check-touch` at 436.90s — and together they perform **4,263 page loads.** Eleven tickets demand
it. Agents ran it two and three times each during Implement, on half-finished trees.

**And it appears in no CI configuration at all.** `.github/workflows/ci.yml` runs `npm run verify`
on pull requests; Cloudflare runs the same `npm run verify` before it deploys. Nothing anywhere
runs the sweep. So the most expensive check in the repo executes only on agents' machines, dozens
of times per story, blocking someone — and zero times before the site goes live.

**That inversion is the whole story.** The sweep is not too slow for what it does. It is running
in the one place that cannot afford it, and in no place that can.

### What is slow because it is slow, and what is slow because it is broken

Both exist here and they need different answers.

**Slow and necessary.** Layout is a property of a rendered page. `cornbread-dressing` sits exactly
1px past the edge at 375px, and whether a recipe lands at 0, 1 or 2px is a function of the longest
string in each cell — not of its template. Roughly 85ms of each measured 205–220ms load is real
navigate-and-probe work. That part is the job and this story does not touch it.

**Slow because it is a defect.** `scripts/browser.mjs:227` re-asserts the viewport override, then
sleeps 120ms, *then* reads `clientWidth` — the check is never reached before the first sleep.
4,263 loads × 120ms is **511.56 seconds of deliberate sleeping, 56% of all sweep time.** That is a
defect of ordering, not of design. Alongside it: a `Page.loadEventFired` listener leaked per
navigation with no `off()` (`browser.mjs:215`), and a build-moved guard checked only at the very
end, so a poisoned run costs the full seven minutes before admitting it (`browser.mjs:112`).

### There is no tree shaking here, and adopting it would be worse than the wait

The obvious answer is to run only the checks a change can affect. **It was tested end to end and
it produces a false green.** In an isolated copy, one timer in `recipes/soups/avgolemono.cook` was
changed to 300 minutes:

```
vitest run src/lib/collection.test.ts   → FAILS, exit 1
vitest run --changed                    → "No test files found", exit 0
```

Vitest selects from static import specifiers. All 685 `.cook` files are invisible to the module
graph, as are `.astro` templates, the `.css` that `breakpoints.test.ts` reads off disk, and
`scripts/check-recipes.mjs` which four test files spawn. The one edge that could have rescued it —
`src/generated/recipes.json`, which correctly selects 17 files — is gitignored at `.gitignore:5`,
so git-based `--changed` can never see it move.

Bazel, Nx and Turborepo all solve this the same way: a human declares the non-import inputs.
Vitest has no equivalent. **Do not adopt `--changed`** — not "adopt it carefully." A gate that
passes silently on a broken tree is worse than a gate that is slow.

### Staging is an environment, not a branch

The fix is not a `staging` branch, a release branch, or a versioned branch. Trunk stays trunk.

What is missing is **build once, promote many**. Today Cloudflare rebuilds on push to `main`, so
the artifact CI verified is discarded and a fresh, unverified one ships. `wrangler versions
upload` produces a preview URL without moving traffic; `wrangler versions deploy` promotes that
same already-uploaded version to the live route. Nothing rebuilds between the two.

**The sweep gates the promotion, not the merge.** Merges keep flowing into trunk — that is what
trunk-based development exists to protect. A red sweep means fix forward or promote the previous
version back. It never means a blocked trunk.

This also supersedes T-014-03's manual stop: that ticket opens a pull request and refuses to merge
because merging is currently irreversible. With a promotion gate the merge stops being the
irreversible act, and the caution can become infrastructure instead of discipline.

## Shape of the work

- **T-015-01** reproduces every number above on the operator's machine and writes them down. It
  fixes nothing. Everything else depends on it, because a plan built on one laptop's seconds is
  not a plan. It writes only documents, so it can run while S-014 is still publishing.
- **Everything that touches code waits for T-014-03.** S-014 commits a season's work and opens its
  pull request; nothing here should land in the middle of that.
- **T-015-02** gives agents a gate they can run every minute, building into their own directory
  instead of the shared `dist/`.
- **T-015-03** fixes the three defects in the sweep, the 120ms sleep first.
- **T-015-04** puts the sweep in CI and adds the staging promotion. Needs **T-015-02**'s command
  names and **T-015-03**'s fixes.
- **T-015-05** says in one place which gate a ticket owes, so agents stop reaching for the
  expensive one because it is the only one with a name.
- **T-015-06** is the two seconds inside vitest. **T-015-06 is the one to cut if this story needs
  to be smaller.** Everything else is one argument.

## Conventions

Everything in `README.md` holds. Two bind hardest here.

**Never fabricate a number**, and in this story that has a sharp local form: **a saving you did
not measure is not a saving.** The research behind these tickets separated measured from
estimated at every step and several attractive levers came back unmeasured. Carry that separation
into the work rather than collapsing it.

**Capture the exit code from the command, not from a pipeline.** `cmd | tail` reports `tail`'s
status. That is how T-010-03 certified an aborted sweep as passing and lost an afternoon.

**Recorded is a legitimate outcome.** Several levers here are rewrites dressed as savings. Writing
one into `docs/gaps/README.md` with its measured ceiling is success, not deferral.
