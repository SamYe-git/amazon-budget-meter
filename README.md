# Amazon Budget Meter

I wish my browser would show how much of my weekly shopping budget I have left, and what this item would leave me with, when I am on an Amazon product page.

Built for: me (Sam), and tested by <!-- TODO: name -->.

**Live page:** https://samye-git.github.io/amazon-budget-meter/

## What it does

- Popup: set a **weekly budget**, see **spent this week**, and a list of this week's purchases you can remove.
- On an Amazon product page, a panel beside the price shows the price, what is **left this week**, and what would be left **after buying this** (red if over budget).
- **I bought this** adds the item to this week's spending. A new week starts every Monday.

## Pages it runs on, and why

| `matches` | Why |
|---|---|
| `https://www.amazon.com/*/dp/*` | Amazon product pages, where I decide to buy and the price is shown. |
| `https://www.amazon.com/dp/*` | Short form of the same product pages. |
| `https://www.amazon.com/gp/product/*` | Older form of the same product pages. |

It does not run on cart, checkout, account or order pages, so it never reads my address or payment details, and it does not run on any other site.

## Permissions, and why

| Permission | Why |
|---|---|
| `storage` | Remembers my weekly budget and this week's purchases (title, price, date), only on my computer. |

No `host_permissions`. The extension sends nothing anywhere.

## Install

1. On this repo page, click **Code**, then **Download ZIP**, and unzip it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the unzipped folder that holds `manifest.json`.
5. Pin Amazon Budget Meter from the puzzle-piece icon, click it, and set a weekly budget.

## Tests

Run on a copy installed from the ZIP of this repo, after removing my development copy, on <!-- TODO: date -->.

| # | Test (from PROPOSAL.md) | What happened |
|---|---|---|
| 1 | Empty: install, open popup, open a product page | <!-- TODO --> |
| 2 | In use: budget 100, open a product, click I bought this | <!-- TODO --> |
| 3 | Over budget: product costs more than what is left | <!-- TODO --> |
| 4 | Cannot run: chrome://extensions, amazon.com home, cart | <!-- TODO --> |
| 5 | Invalid budget: `abc`, empty, `0`, `-5`, then `80` | <!-- TODO --> |
| 6 | No price: an unavailable product | <!-- TODO --> |
| 7 | Remove a purchase | <!-- TODO --> |

## User test

- **Who:** <!-- TODO: name, and who they are -->
- **What they tried:** <!-- TODO -->
- **Where they got stuck:** <!-- TODO -->
- **What I changed:** <!-- TODO --> — [commit](<!-- TODO: link to the commit -->)

## The required question

**Pick one piece of AI output you did not accept as-is. What did it give you, what did you change, and how did you know it needed changing?**

<!-- TODO: the specific thing Claude Code gave you (e.g. matches on all of amazon.com / innerHTML for the title / a price selector that missed some pages), what you changed, how you knew (AGENTS.md rule, a test that failed, the manifest check), and link the commit. If it was right the first time, say how you verified it and link that commit. -->
