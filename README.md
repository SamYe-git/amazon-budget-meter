# Amazon Budget Meter

I wish my browser would show how much of my weekly shopping budget I have left, and what this item would leave me with, when I am on an Amazon product page.

Built for: me (Sam), and tested by Selene Zhou.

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

Run on Nov 29, 2026, on a copy installed from this repo's ZIP (Code > Download ZIP > Load unpacked), after removing my development copy.

| # | Test (from PROPOSAL.md) | What I did | What happened |
|---|---|---|---|
| 1 | Empty | Installed from the ZIP, opened the popup, then opened an Amazon product page. | Pass. Popup said "Set a weekly budget to start." The panel said "Set your weekly budget in the extension popup." |
| 2 | In use | Set the budget to 100, opened a $17.59 product, clicked I bought this. | Pass. Panel showed Price $17.59 · Left this week $100.00 · After this $82.41. The button changed to "Added" and the popup listed the item with Spent $17.59. |
| 3 | Over budget | Opened a product that costs more than what was left. | Pass. "After this" turned red and showed the right "Over budget by" amount. |
| 4 | Cannot run | Opened chrome://extensions, the amazon.com home page and the cart, and opened the popup on each. | Pass. No panel on any of them; the popup still worked. |
| 5 | Invalid budget | Typed `abc`, left it empty, typed `0` and `-5`, then `80`. | Pass. Each invalid value showed "Enter a budget greater than $0." and kept the old budget; `80` saved. |
| 6 | No price on the page | Looked for an unavailable product. | Not run. I could not find a product page without a price tonight. The code shows "Couldn't find a price on this page." with no button when none of the price elements is found; I still need to see it on a real page. |
| 7 | Remove | Removed the purchase from test 2 in the popup. | Pass. Spent went back to $0.00 and the panel on the open product page updated. |
| 8 | Clothing page, pick a size or color | Opened a Helly Hansen jacket and switched color and size. | Failed at first: the panel disappeared after picking a size. Fixed in [db77247](https://github.com/SamYe-git/amazon-budget-meter/commit/db77247); after the fix the panel stays and shows the new price. |

## User test

- **Who:** Selene Zhou, a friend who shops on Amazon.
- **What they tried:** She installed the extension from this repo by following the install steps, set a weekly budget in the popup, opened an Amazon product page, and looked for what the extension added to the page. I watched and did not help.
- **Where they got stuck:** She could not find the panel at first. It looked like part of Amazon's own page, so it blended in next to the price and she had to search for it.
- **What I changed:** I made the panel stand out: a "Budget Meter" label, a colored left border (green, red when over budget), a light background, larger "After this" text and more padding. [afdbc57](https://github.com/SamYe-git/amazon-budget-meter/commit/afdbc57)

## The required question

**Pick one piece of AI output you did not accept as-is. What did it give you, what did you change, and how did you know it needed changing?**

The first version of the panel that my agent wrote only worked on simple product pages. It put the panel right after the first price block it found and read the price once when the page loaded. When I tested it on a clothing page (a Helly Hansen jacket), the panel did not show up, and after a refresh it showed up but disappeared as soon as I picked a size or color.

I knew it needed changing because my own test on a real page failed, not because of an error message. I found that Amazon has several price blocks with the same id, some of them hidden, and that it replaces the price block when you pick a variant, which removed our panel with it. I asked the agent to use the first visible price block and to put the panel back (with the new price) when Amazon redraws that part of the page, and I added the rule that it must ignore changes inside our own panel so it cannot loop forever. After the fix the panel stays when I switch color and size. Commit: [db77247](https://github.com/SamYe-git/amazon-budget-meter/commit/db77247)
