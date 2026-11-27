# Hearth Ledger — a working household budget site

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/srakart28/hearth-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/srakart28/hearth-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Hearth Ledger is the Alvarez household's working budget for November 2026, built for the [make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457). It is a plain static site — HTML, CSS and vanilla JavaScript, no libraries, no network requests — that runs from its own files in a desktop browser or on a phone.

## What it does

- **Dashboard** — the month at a glance: money in, money out, what's left, bills still to pay, where the money went, and how the savings goals stand.
- **Transactions** — every purchase in November, filterable by category, with a working add-transaction form (and remove). Adding one updates every total on the site at once.
- **Budgets** — the limits the family set on 1 November, each with a progress bar that turns amber past 85% and red over the limit.
- **Goals** — four savings goals with live progress; the add-funds form moves the bar immediately.
- **Bills** — the month's regular bills with paid/due status; ticking one paid updates the "still to pay" total.
- **Reports** — spending by category, month-by-month comparison with September and October, and four plain-language observations about the month.

All figures are the household's own and are computed from one data file (`app/data.js`), so the pages can never disagree with each other.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory, validates the entry against the gate's caps first, writes a deterministic build manifest, and writes `dossier.json` with the kit's vendored library.

## Layout

```
app/
  index.html   shell: header, nav, footer, script tags
  style.css    the whole look, including the phone layout
  data.js      the Alvarez household's November figures
  store.js     state, totals, and the three things a user can change
  charts.js    bars, ring and columns, drawn with HTML + CSS
  views.js     one render function per page
  main.js      hash router and event wiring
main.ts        the hand-in program
screenshots/  four renders of the site running in a browser
```

MIT licensed. Built for the make.fun bounty linked above.
