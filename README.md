# North Pole Ops

A service system for running Christmas at the North Pole, from a child's first letter to Boxing Day. It's a playful service design project: six tools, each fixing one stage of the journey, that pass work along to each other.

Live at [liamrawsthorne.github.io/north-pole-ops](https://liamrawsthorne.github.io/north-pole-ops/).

## The six tools

| Stage | Tool | Who uses it | What it does |
| --- | --- | --- | --- |
| Wish | [Wishline](site/wishline.html) | Parents | Turns a letter into a wishlist. Parents mark which gifts come from Santa and which from family, get warned about duplicates, and are nudged to keep Santa's gifts small so children who compare notes find it fair. |
| Check | [Nice notes](site/nice-notes.html) | Elves | Logs the kind things children do. It replaces the naughty list and is never used to hold presents back. |
| Make | [Workshop board](site/workshop.html) | Elf shift leads | The build queue, late wish changes to accept or decline, shifts and protected breaks. |
| Prepare | [Doorstep notes](site/doorstep.html) | Parents | How Santa gets in when there's no chimney, pets, bedtime and what's left out. |
| Deliver | [Sleigh ops](site/sleigh-ops.html) | Santa and the ops desk | The night as it happens: time zones delivered, sack, reindeer stamina, weather and the next stops. |
| After | [Boxing Day desk](site/boxing-day.html) | Parents | Swaps, repairs, thank-you letters and what the child loved most. |

## How the tools connect

- **Wishline to Workshop board:** sending changes to Santa's gifts puts them on the workshop's late-changes lane. Accepting a new gift adds it to the build queue.
- **Nice notes to Wishline:** when an elf ticks "Mention in Santa's reply", the parent sees what Santa will say.
- **Doorstep notes to Sleigh ops:** the notes show up at the family's stop on the night.
- **Wishline to Boxing Day desk:** the presents on the list are the ones to swap, repair or say thank you for.

## A demo with made-up families

Everyone in it (Maya, Dan, Juniper the elf) is made up. Anything a visitor changes is kept in their own browser's local storage and never sent anywhere; "Reset the demo" at the foot of every page puts the sample families back.

## Sleigh ops and the real clock

Santa reaches each time zone at its local midnight, so the night runs west in 27 one-hour slots, from UTC+14 at 09:30 UTC on 24 December to UTC-12 at 12:30 UTC on 25 December. On Christmas Eve, Sleigh ops follows the real clock; the rest of the year it opens in preview, with a slider and a Play button to run through the night. Reindeer stamina, weather, sacks and the mince pie count are made up, but they follow the same clock. Time zones use December's offsets, so Sydney and New Zealand are on summer time.

## How it's built

Plain HTML, CSS and JavaScript modules in `site/`, with no build step. Shared pieces:

- `site/js/data.js`: the sample families and starting data
- `site/js/store.js`: the demo state in local storage
- `site/js/logic.js`: wishlist, cut-off and workshop rules
- `site/js/night.js`: the Christmas Eve model behind Sleigh ops
- `site/js/ui.js`: a small DOM helper, icons, and the header and footer

`.github/workflows/pages.yml` runs the tests and publishes `site/` with GitHub Pages on every push to `main`.

## Setup

Settings > Pages > Build and deployment > Source: **GitHub Actions**. Then push to `main`, or run the workflow from the Actions tab.

## Run it locally

```
npm run serve     # then open http://localhost:8000
npm test          # node's built-in test runner, no installs needed
```

The pages load as JavaScript modules, so open them through the local server rather than straight from the file.
