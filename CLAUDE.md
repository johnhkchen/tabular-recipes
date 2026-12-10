# tabular-recipes

Recipes as one table. The collection is `recipes/**/*.cook`; the pages are built with Astro.

**Before you run a check, read `docs/knowledge/which-gate-a-ticket-owes.md`.** It names the three
gates, what each costs, and the three kinds of ticket that owe more than the default.

The default: `npm run verify:quick -- <the suites your ticket owns>` while you are editing, and
`npm run verify` once before Review. Do not run the mobile sweep by hand — CI runs it on every
pull request. The page says the one case where you should.

The rest of what this project knows about itself is in `docs/knowledge/`.
