// Places Amazon commonly shows the main product price, tried in order.
const PRICE_SELECTORS = [
  "#corePrice_feature_div .a-price .a-offscreen",
  "#corePriceDisplay_desktop_feature_div .a-price .a-offscreen",
  "#priceblock_ourprice"
];

// Where to put the panel: just after the price block, or after the title if there is no price.
const PANEL_ANCHORS = [
  "#corePriceDisplay_desktop_feature_div",
  "#corePrice_feature_div",
  "#priceblock_ourprice",
  "#title_feature_div",
  "#titleSection"
];

// Turns text like "$1,299.99" into 1299.99, or null if it is not a price.
function parsePrice(text) {
  const number = parseFloat(text.replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) && number > 0 ? number : null;
}

function findPrice() {
  for (const selector of PRICE_SELECTORS) {
    const element = document.querySelector(selector);
    if (element) {
      const price = parsePrice(element.textContent);
      if (price !== null) {
        return price;
      }
    }
  }
  return null;
}

function findTitle() {
  const element = document.getElementById("productTitle");
  const title = element ? element.textContent.trim() : "";
  return title || document.title;
}

// Rounds to whole cents so 100 - 24.99 is exactly 75.01, not 75.00999999.
function toCents(amount) {
  return Math.round(amount * 100) / 100;
}

function makeSpan(text, className) {
  const span = document.createElement("span");
  span.textContent = text;
  if (className) {
    span.className = className;
  }
  return span;
}

const price = findPrice();
const title = findTitle();
let added = false;

const panel = document.createElement("div");
panel.className = "abm-panel";
const anchor = PANEL_ANCHORS.map((selector) => document.querySelector(selector)).find(Boolean);
if (anchor) {
  anchor.after(panel);
} else {
  document.body.prepend(panel);
}

async function addPurchase(button) {
  added = true;
  button.textContent = "Added";
  button.disabled = true;
  const { purchases = [] } = await chrome.storage.local.get("purchases");
  purchases.push({ title, price, date: Date.now() });
  await chrome.storage.local.set({ purchases });
}

async function render() {
  const { budget, purchases = [] } = await chrome.storage.local.get(["budget", "purchases"]);
  const line = document.createElement("p");
  line.className = "abm-line";
  panel.replaceChildren(line);

  if (typeof budget !== "number") {
    line.textContent = "Set your weekly budget in the extension popup.";
    return;
  }

  if (price === null) {
    line.textContent = "Couldn't find a price on this page.";
    return;
  }

  const weekStart = startOfWeek();
  const spent = purchases
    .filter((purchase) => purchase.date >= weekStart)
    .reduce((total, purchase) => total + purchase.price, 0);
  const left = toCents(budget - spent);
  const afterThis = toCents(left - price);

  line.append(
    makeSpan("Price " + formatMoney(price)),
    " · ",
    makeSpan("Left this week " + formatMoney(left)),
    " · "
  );
  if (afterThis < 0) {
    line.append(
      makeSpan("After this " + formatMoney(afterThis), "abm-over"),
      " · ",
      makeSpan("Over budget by " + formatMoney(-afterThis), "abm-over")
    );
  } else {
    line.append(makeSpan("After this " + formatMoney(afterThis)));
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "abm-button";
  button.textContent = added ? "Added" : "I bought this";
  button.disabled = added;
  button.addEventListener("click", () => addPurchase(button));
  panel.append(button);
}

// Redraw when the budget or the purchases change (saved in the popup, or by the button above).
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && ("budget" in changes || "purchases" in changes)) {
    render();
  }
});

render();
