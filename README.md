# North Pole Ops

A service system for running Christmas at the North Pole, from a child's first letter to Boxing Day. It's a playful service design project: six tools, each fixing one stage of the journey, that pass work along to each other.

There are two versions of the same tools, sharing one set of data and rules:

- **The dashboard**, a shadcn/ui admin dashboard: [liamrawsthorne.github.io/north-pole-ops](https://liamrawsthorne.github.io/north-pole-ops/)
- **The North Pole Ledger**, the elves' own record books, with paper, ink, rubber stamps and handwriting: [liamrawsthorne.github.io/north-pole-ops/christmas](https://liamrawsthorne.github.io/north-pole-ops/christmas/)

Each links to the same page in the other, and anything changed in one shows up in the other.

## The six tools

| Stage | Tool | Who uses it | What it does |
| --- | --- | --- | --- |
| Wish | Wishline | Parents | Turns a letter into a wishlist. Parents mark which gifts come from Santa and which from family, get warned about duplicates, and are nudged to keep Santa's gifts small so children who compare notes find it fair. |
| Check | Nice notes | Elves | Logs the kind things children do. It replaces the naughty list and is never used to hold presents back. |
| Make | Workshop board | Elf shift leads | The build queue, late wish changes to accept or decline, shifts and protected breaks. |
| Prepare | Doorstep notes | Parents | How Santa gets in when there's no chimney, pets, bedtime and what's left out. |
| Deliver | Sleigh ops | Santa and the ops desk | The night as it happens: time zones delivered, sack, reindeer stamina, weather and the next stops. |
| After | Boxing Day desk | Parents | Swaps, repairs, thank-you letters and what the child loved most. |

## How the tools connect

- **Wishline to Workshop board:** sending changes to Santa's gifts puts them on the workshop's late-changes lane. Accepting a new gift adds it to the build queue.
- **Nice notes to Wishline:** when an elf ticks "Mention in Santa's reply", the parent sees what Santa will say.
- **Doorstep notes to Sleigh ops:** the notes show up at the family's stop on the night.
- **Wishline to Boxing Day desk:** the presents on the list are the ones to swap, repair or say thank you for.

## A demo with made-up families

Everyone in it (Maya, Dan, Juniper the elf) is made up. Anything a visitor changes is kept in their own browser's local storage and never sent anywhere; "Reset the demo" in the sidebar puts the sample families back.

## Sleigh ops and the real clock

Santa reaches each time zone at its local midnight, so the night runs west in 27 one-hour slots, from UTC+14 at 09:30 UTC on 24 December to UTC-12 at 12:30 UTC on 25 December. On Christmas Eve, Sleigh ops follows the real clock; the rest of the year it opens in preview, with a slider and a Play button to run through the night. Reindeer stamina, weather, sacks and the mince pie count are made up, but they follow the same clock. Time zones use December's offsets, so Sydney and New Zealand are on summer time.

## How it's built

A [shadcn/ui](https://ui.shadcn.com) dashboard: React, Vite, Tailwind CSS and Radix, with the sidebar layout, cards, tables and form controls from shadcn's components. Pages use hash routes (`#/wishline`), so they work on GitHub Pages without server rewrites. There's a light and a dark theme.

The Ledger is a second entry point (`christmas/index.html`, `src/christmas/`) with its own stylesheet and self-hosted fonts (IM Fell English, EB Garamond, Courier Prime and Caveat). It doesn't use shadcn or Tailwind, and uses native form controls instead.

- `src/pages/`: the dashboard's overview and one page per tool
- `src/christmas/`: the Ledger's contents page and six folios
- `src/components/`: the sidebar, header and stat cards; `src/components/ui/` holds the shadcn components
- `src/lib/data.js`: the sample families and starting data
- `src/lib/store.js` and `src/lib/use-demo.ts`: the demo state in local storage, shared by every page
- `src/lib/logic.js`: wishlist, cut-off and workshop rules
- `src/lib/night.js`: the Christmas Eve model behind Sleigh ops

The rules in `logic.js` and `night.js` are plain JavaScript with no React, so the tests run them directly with Node's built-in test runner.

`.github/workflows/pages.yml` runs the tests, builds the app and publishes it with GitHub Pages on every push to `main`.

## Setup

Settings > Pages > Build and deployment > Source: **GitHub Actions**. Then push to `main`, or run the workflow from the Actions tab.

## Run it locally

```
npm install
npm run dev       # then open the address it prints; the Ledger is at /christmas/
npm test          # the logic tests
npm run build     # the production build, in dist/
```

Add more shadcn components with `npx shadcn@latest add <name>`.
