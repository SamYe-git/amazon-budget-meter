# Proposal: Amazon Budget Meter

## What I am building

I wish my browser would show how much of my weekly shopping budget I have left, and what this item would leave me with, when I am on an Amazon product page.

## Who it is for

Me. I shop online a lot, and each order feels small, so I never know how much I have spent this week until I check my bank app days later. Amazon shows me the price of one thing, never the total. I want the total, and what is left of my budget, right next to the Buy button, before I click it.

The person who will test it: <!-- TODO: name of the classmate / roommate who will try it -->

## Where it runs

Content script `matches` (Amazon product pages only):

- `https://www.amazon.com/*/dp/*`
- `https://www.amazon.com/dp/*`
- `https://www.amazon.com/gp/product/*`

Product pages are the only place where I decide to buy, and where the price of one item is shown. It does not run on Amazon's cart, checkout, account or order pages, so it never reads my address, payment details or order history, and it does not run on any other site.

Permissions: only `storage`, to remember my budget and what I bought this week. No `host_permissions`.

## What the user does

- Clicks the extension icon to open the **popup**, types a **weekly budget** (e.g. 100) and clicks Save.
- Opens an Amazon product page. A small **panel** appears beside the price.
- Clicks **I bought this** on the panel when they buy the item.
- In the popup, sees this week's purchases and can **remove** one that was added by mistake.

## What it does with that

- Reads the price from the product page (the code finds the price element and turns "$24.99" into 24.99).
- Adds up every purchase saved since Monday of this week. Purchases from earlier weeks are not counted.
- Works out: budget − spent this week = left; and left − this price = what would be left after buying it.
- Saves the budget and purchases (title, price, date) with `chrome.storage.local`.
- No AI model. Everything is worked out by my code.

## Features

1. A popup where I set and save a weekly budget.
2. A panel on Amazon product pages that shows the price, how much I have left this week, and what I would have left after buying it (in red if that is below $0).
3. An "I bought this" button that adds the item and its price to this week's spending.
4. A popup list of this week's purchases with the total, where I can remove one. A new week starts every Monday.

## States

| State | What it looks like | Test: what I do → what I should see |
|---|---|---|
| **Empty** (just installed, no budget) | Popup: "Set a weekly budget to start." and an empty budget box. Product page panel: "Set your weekly budget in the extension popup." No list. | 1. Install from the ZIP, open the popup → that message and an empty box. Open any Amazon product page → panel says to set a budget. |
| **In use** | Panel: "Price $24.99 · Left this week $75.01 · After this $50.02", and an "I bought this" button. "After this" turns red with "Over budget by $X" if it is below $0. Popup: budget, "Spent $X of $Y this week", and a list of purchases with a Remove button each. | 2. Set budget 100. Open a product page → panel shows its price, left $100, after-this = 100 − price. Click I bought this → button changes to "Added", popup lists the item, spent = its price. 3. Open a product that costs more than what is left → "After this" is red and says over budget by the right amount. |
| **A page where it cannot run** | On chrome://extensions, the Amazon home page, cart, or any other site: no panel. The popup still opens and works. | 4. Open chrome://extensions, amazon.com home, and amazon.com cart; open the popup → popup works, no panel on any page. |
| **Invalid input: budget** | A budget that is empty, not a number, 0 or negative is refused with red text "Enter a budget greater than $0." The old budget stays saved. | 5. Type `abc`, Save → error, budget unchanged. Same for empty, `0` and `-5`. Type `80` → error gone, saved. |
| **Invalid input: no price on the page** | If the page has no price the code can read (unavailable item, "See all buying options"), the panel says "Couldn't find a price on this page." and has no "I bought this" button, so nothing wrong gets added. | 6. Open a product that is currently unavailable → that message, no button. |
| **Remove / new week** | Removing a purchase lowers "spent" right away. Purchases dated before this Monday are not counted or listed. | 7. Remove the purchase from test 2 → spent goes back to $0 and the panel's "left" goes back to $100 after refresh. |

There is no model, so there is no loading, error, long-answer or no-key state.

## What I do not know yet

- How to find the price on an Amazon page reliably, since Amazon pages are built differently for different products and may change.
- How to work out "Monday of this week" in JavaScript, and what happens around midnight.
- How the panel should look so it fits next to Amazon's price without breaking the page.
- <!-- TODO: one more thing in your own words -->
