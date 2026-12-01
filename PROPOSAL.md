# Proposal: Budget Meter

## What I am building

I wish my browser would show how much of my weekly shopping budget I have left, and what this item would leave me with, when I am on a product page of any online store (Amazon or any other shop).

## Who it is for

Me. I shop online a lot, and each order feels small, so I never know how much I have spent this week until I check my bank app days later. Stores show me the price of one thing, never the total, and I shop at more than one store. I want the total, and what is left of my budget, right next to the Buy button, before I click it.

The person who will test it is Selene Zhou

## Where it runs

Content script `matches`: `<all_urls>` (every site), because any store can have a product page.

Content script `exclude_matches` (the script is not even loaded on these, so it never reads my address, payment details or order history):

- `*://*/cart*` and `*://*/*/cart*`
- `*://*/checkout*` and `*://*/*/checkout*` (also covers Shopify's `/checkouts/`)
- `*://*/account*` and `*://*/*/account*`
- `*://*/orders*` and `*://*/*/orders*`
- `*://*/*order-history*`, `*://*/*your-orders*`, `*://*/*your-account*`
- `*://*/gp/buy/*` and `*://*/gp/css/*` (Amazon's checkout and account pages)

On every other page the script only looks for a product price. If it finds none, it shows nothing.

How it finds the price, tried in order:

1. **JSON-LD**: a `<script type="application/ld+json">` with `"@type": "Product"` (also inside a list or `@graph`), using `offers.price`. Most stores publish this for search engines.
2. **Meta tags**: `meta[property="product:price:amount"]`, `meta[property="og:price:amount"]` or `meta[itemprop="price"]`.
3. **Amazon fallback**: Amazon's own price elements (`#corePrice_feature_div` etc.), as before.

Prices are in dollars only. If the page says the price is in another currency (`priceCurrency` or `product:price:currency` is not `USD`), it is treated as no price.

Where the panel goes:

- **Amazon product pages** (`www.amazon.com` with `/dp/` or `/gp/product/` in the path): beside the price, as before, including the "no price" message.
- **Every other page**: a **floating panel** in the bottom-right corner, shown **only when a price is found**. No price, no panel.

Permissions: only `storage`, to remember my budget and what I bought this week. No `host_permissions`. Because the content script runs on every site, Chrome warns at install that the extension can "read and change all your data on all websites". The extension still sends nothing anywhere.

## What the user does

- Clicks the extension icon to open the **popup**, types a **weekly budget** (e.g. 100) and clicks Save.
- Opens a product page. On Amazon a small **panel** appears beside the price; on any other store a **floating panel** appears in the bottom-right corner.
- Clicks **I bought this** on the panel when they buy the item.
- In the popup, sees this week's purchases and can **remove** one that was added by mistake.

## What it does with that

- Reads the price from the product page (JSON-LD, then meta tags, then Amazon's price element) and turns "$24.99" into 24.99.
- Adds up every purchase saved since Monday of this week. Purchases from earlier weeks are not counted.
- Works out: budget − spent this week = left; and left − this price = what would be left after buying it.
- Saves the budget and purchases (title, price, date) with `chrome.storage.local`.
- No AI model. Everything is worked out by my code.

## Features

1. A popup where I set and save a weekly budget.
2. A panel on product pages (beside the price on Amazon, floating in the corner on other stores) that shows the price, how much I have left this week, and what I would have left after buying it (in red if that is below $0).
3. An "I bought this" button that adds the item and its price to this week's spending.
4. A popup list of this week's purchases with the total, where I can remove one. A new week starts every Monday.

## States

| State | What it looks like | Test: what I do → what I should see |
|---|---|---|
| **Empty** (just installed, no budget) | Popup: "Set a weekly budget to start." and an empty budget box. Product page panel: "Set your weekly budget in the extension popup." No list. | 1. Install from the ZIP, open the popup → that message and an empty box. Open any Amazon product page → panel says to set a budget. |
| **In use** | Panel: "Price $24.99 · Left this week $75.01 · After this $50.02", and an "I bought this" button. "After this" turns red with "Over budget by $X" if it is below $0. Popup: budget, "Spent $X of $Y this week", and a list of purchases with a Remove button each. | 2. Set budget 100. Open a product page → panel shows its price, left $100, after-this = 100 − price. Click I bought this → button changes to "Added", popup lists the item, spent = its price. 3. Open a product that costs more than what is left → "After this" is red and says over budget by the right amount. |
| **A page where it cannot run** | On chrome://extensions, cart, checkout, account and order pages, and any page without a product price (the Amazon home page, a news site, a search results page): no panel. The popup still opens and works. | 4. Open chrome://extensions, amazon.com home, amazon.com cart, and a news site; open the popup → popup works, no panel on any page. |
| **Invalid input: budget** | A budget that is empty, not a number, 0 or negative is refused with red text "Enter a budget greater than $0." The old budget stays saved. | 5. Type `abc`, Save → error, budget unchanged. Same for empty, `0` and `-5`. Type `80` → error gone, saved. |
| **Invalid input: no price on the page** | On an Amazon product page with no price the code can read (unavailable item, "See all buying options"), the panel says "Couldn't find a price on this page." and has no "I bought this" button, so nothing wrong gets added. On any other site there is no panel at all. | 6. Open a product that is currently unavailable → that message, no button. |
| **Remove / new week** | Removing a purchase lowers "spent" right away. Purchases dated before this Monday are not counted or listed. | 7. Remove the purchase from test 2 → spent goes back to $0 and the panel's "left" goes back to $100 after refresh. |
| **In use on another store** (Allbirds, allbirds.com) | A floating panel in the bottom-right corner, with the same "Budget Meter" label, line and "I bought this" button as on Amazon. On Amazon the panel stays beside the price, not floating. | 9. Budget 100. Open an Allbirds product page (e.g. allbirds.com/products/mens-tree-runners) → floating panel bottom-right; its price equals the price shown on the page; left and after-this are right. Click I bought this → "Added", and the popup lists the product's name (not the whole tab title) with that price. 10. Open allbirds.com home and allbirds.com/cart → no panel. 11. Open an Amazon product page → panel is beside the price as before, not floating. |

There is no model, so there is no loading, error, long-answer or no-key state.

## What I do not know yet

- How to find the price on an Amazon page reliably, since Amazon pages are built differently for different products and may change.
- Which stores do not publish JSON-LD or price meta tags (the panel will not appear there), and which publish a price that is not the one shown (for example a sale price).
- Whether the cart/checkout exclusions catch every store's pages, and whether they hide the panel on a product whose URL happens to contain a word like `cart` or `orders`.
- Whether the floating panel covers a store's own buttons.
- How to work out "Monday of this week" in JavaScript, and what happens around midnight.
- How the panel should look so it fits next to Amazon's price without breaking the page.
- when should it pop up. 
