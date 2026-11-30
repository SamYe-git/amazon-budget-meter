const emptyMessage = document.getElementById("empty-message");
const form = document.getElementById("budget-form");
const budgetInput = document.getElementById("budget-input");
const budgetError = document.getElementById("budget-error");
const summary = document.getElementById("summary");
const spentText = document.getElementById("spent");
const purchaseList = document.getElementById("purchases");

function formatMoney(amount) {
  return "$" + amount.toFixed(2);
}

// Monday 00:00 local time of the current week, as a timestamp in milliseconds.
function startOfWeek() {
  const now = new Date();
  const daysSinceMonday = (now.getDay() + 6) % 7; // getDay(): Sunday = 0, Monday = 1
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday).getTime();
}

async function render() {
  const { budget, purchases = [] } = await chrome.storage.local.get(["budget", "purchases"]);

  if (typeof budget !== "number") {
    emptyMessage.hidden = false;
    summary.hidden = true;
    return;
  }

  emptyMessage.hidden = true;
  summary.hidden = false;

  // Keep each purchase's position in the saved list so Remove deletes the right one.
  const weekStart = startOfWeek();
  const thisWeek = purchases
    .map((purchase, index) => ({ purchase, index }))
    .filter(({ purchase }) => purchase.date >= weekStart);

  const spent = thisWeek.reduce((total, { purchase }) => total + purchase.price, 0);
  spentText.textContent = "Spent " + formatMoney(spent) + " of " + formatMoney(budget) + " this week";

  purchaseList.replaceChildren();
  for (const { purchase, index } of thisWeek) {
    const item = document.createElement("li");

    const title = document.createElement("span");
    title.className = "purchase-title";
    title.textContent = purchase.title;
    title.title = purchase.title;

    const price = document.createElement("span");
    price.textContent = formatMoney(purchase.price);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => removePurchase(index));

    item.append(title, price, removeButton);
    purchaseList.append(item);
  }
}

async function removePurchase(index) {
  const { purchases = [] } = await chrome.storage.local.get("purchases");
  purchases.splice(index, 1);
  await chrome.storage.local.set({ purchases });
  render();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = budgetInput.value.trim();
  const budget = Number(text);

  if (text === "" || !Number.isFinite(budget) || budget <= 0) {
    budgetError.hidden = false;
    return;
  }

  budgetError.hidden = true;
  await chrome.storage.local.set({ budget });
  render();
});

// Show the saved budget in the box when the popup opens.
chrome.storage.local.get("budget").then(({ budget }) => {
  if (typeof budget === "number") {
    budgetInput.value = budget;
  }
});

render();
