// Places Amazon commonly shows the main product price, tried in order.
const PRICE_SELECTORS = [
  "#corePrice_feature_div .a-price .a-offscreen",
  "#corePriceDisplay_desktop_feature_div .a-price .a-offscreen",
  "#priceblock_ourprice"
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

const price = findPrice();
if (price === null) {
  console.log("no price found");
} else {
  console.log(price);
}
