// Amazon product pages keep the panel beside the price (and show "no price" there).
// Every other page gets a floating panel, and only when a price is found.
const onAmazonProduct =
  location.hostname === "www.amazon.com" && /\/(dp|gp\/product)\//.test(location.pathname);

// Places Amazon commonly shows the main product price, tried in order.
const PRICE_SELECTORS = [
  "#corePrice_feature_div .a-price .a-offscreen",
  "#corePriceDisplay_desktop_feature_div .a-price .a-offscreen",
  "#priceblock_ourprice"
];

// Price meta tags many stores add for link previews and search engines.
const PRICE_META = [
  'meta[property="product:price:amount"]',
  'meta[property="og:price:amount"]',
  'meta[itemprop="price"]'
];

// Where to put the panel on Amazon: just after the price block, or after the title if there is no price.
const PANEL_ANCHORS = [
  "#corePriceDisplay_desktop_feature_div",
  "#corePrice_feature_div",
  "#priceblock_ourprice",
  "#title_feature_div",
  "#titleSection"
];

// Turns text like "$1,299.99" into 1299.99, or null if it is not a price.
function parsePrice(text) {
  const number = parseFloat(String(text).replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) && number > 0 ? number : null;
}

// Only dollar prices are used. No currency given counts as dollars.
function isDollars(currency) {
  return !currency || String(currency).toUpperCase() === "USD";
}

// Amazon can have several elements with the same id, some of them hidden.
// Returns the first one that is actually shown on the page (offsetParent is null when hidden).
function firstVisible(selector) {
  for (const element of document.querySelectorAll(selector)) {
    if (element.offsetParent !== null) {
      return element;
    }
  }
  return null;
}

// Looks through JSON-LD data (an object, a list, or an "@graph" list) for a Product.
function findProductIn(data) {
  if (Array.isArray(data)) {
    for (const item of data) {
      const product = findProductIn(item);
      if (product) {
        return product;
      }
    }
    return null;
  }
  if (data && typeof data === "object") {
    if ([].concat(data["@type"]).includes("Product")) {
      return data;
    }
    return findProductIn(data["@graph"]);
  }
  return null;
}

// The first Product the page describes in <script type="application/ld+json">, or null.
function findJsonLdProduct() {
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const product = findProductIn(JSON.parse(script.textContent));
      if (product) {
        return product;
      }
    } catch {
      // Broken JSON on the page: skip this script.
    }
  }
  return null;
}

function findJsonLdPrice() {
  const product = findJsonLdProduct();
  if (!product) {
    return null;
  }
  for (const offer of [].concat(product.offers || [])) {
    if (offer && offer.price !== undefined && isDollars(offer.priceCurrency)) {
      const price = parsePrice(offer.price);
      if (price !== null) {
        return price;
      }
    }
  }
  return null;
}

function findMetaPrice() {
  const currency = document.querySelector('meta[property="product:price:currency"], meta[property="og:price:currency"]');
  if (currency && !isDollars(currency.content)) {
    return null;
  }
  for (const selector of PRICE_META) {
    const element = document.querySelector(selector);
    if (element) {
      const price = parsePrice(element.getAttribute("content") || element.textContent);
      if (price !== null) {
        return price;
      }
    }
  }
  return null;
}

function findAmazonPrice() {
  for (const selector of PRICE_SELECTORS) {
    const element = firstVisible(selector);
    if (element) {
      const price = parsePrice(element.textContent);
      if (price !== null) {
        return price;
      }
    }
  }
  return null;
}

// JSON-LD first, then meta tags, then Amazon's price elements.
function findPrice() {
  const price = findJsonLdPrice();
  if (price !== null) {
    return price;
  }
  const metaPrice = findMetaPrice();
  return metaPrice !== null ? metaPrice : findAmazonPrice();
}

function findTitle() {
  const element = document.getElementById("productTitle");
  const amazonTitle = element ? element.textContent.trim() : "";
  if (amazonTitle) {
    return amazonTitle;
  }
  const product = findJsonLdProduct();
  const name = product && typeof product.name === "string" ? product.name.trim() : "";
  return name || document.title;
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

let price = findPrice();
let added = false;

const panel = document.createElement("div");
panel.className = "abm-panel";

// On Amazon: beside the price. Elsewhere: floating in the corner, only while there is a price.
function placePanel() {
  if (onAmazonProduct) {
    const anchor = PANEL_ANCHORS.map(firstVisible).find(Boolean);
    if (anchor) {
      anchor.after(panel);
    } else {
      document.body.prepend(panel);
    }
  } else if (price !== null) {
    panel.classList.add("abm-floating");
    document.body.append(panel);
  } else {
    panel.remove();
  }
}

placePanel();

async function addPurchase(button) {
  added = true;
  button.textContent = "Added";
  button.disabled = true;
  const { purchases = [] } = await chrome.storage.local.get("purchases");
  // Read the title at click time, since picking a size or color can change it.
  purchases.push({ title: findTitle(), price, date: Date.now() });
  await chrome.storage.local.set({ purchases });
}

async function render() {
  const { budget, purchases = [] } = await chrome.storage.local.get(["budget", "purchases"]);
  const label = document.createElement("p");
  label.className = "abm-label";
  label.textContent = "Budget Meter";
  const line = document.createElement("p");
  line.className = "abm-line";
  panel.replaceChildren(label, line);
  panel.classList.remove("abm-panel-over");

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
    panel.classList.add("abm-panel-over");
    line.append(
      makeSpan("After this " + formatMoney(afterThis), "abm-after abm-over"),
      " · ",
      makeSpan("Over budget by " + formatMoney(-afterThis), "abm-over")
    );
  } else {
    line.append(makeSpan("After this " + formatMoney(afterThis), "abm-after"));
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

// Amazon swaps out the price block when you pick a size or color, which can remove our panel
// or change the price, and other stores may add their price after the page loads.
// Watch the page and redraw only when the price changes or the panel is missing or not wanted.
const observer = new MutationObserver((mutations) => {
  // Changes inside our own panel (made by render) are ignored, so this cannot loop.
  if (mutations.every((mutation) => panel.contains(mutation.target))) {
    return;
  }

  const newPrice = findPrice();
  const priceChanged = newPrice !== price;
  if (priceChanged) {
    price = newPrice;
    added = false; // A different size or color is a different item.
  }
  const wantPanel = onAmazonProduct || price !== null;
  if (!priceChanged && wantPanel === panel.isConnected) {
    return;
  }

  placePanel();
  render();
});
observer.observe(document.body, { childList: true, subtree: true, characterData: true });

render();
