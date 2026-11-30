// Used by both the popup (popup.html) and the product-page panel (manifest.json),
// so the week and the money format are always worked out the same way.

// Shows a number as money: 24.5 -> "$24.50", -5 -> "-$5.00".
function formatMoney(amount) {
  return (amount < 0 ? "-$" : "$") + Math.abs(amount).toFixed(2);
}

// Monday 00:00 local time of the current week, as a timestamp in milliseconds.
function startOfWeek() {
  const now = new Date();
  const daysSinceMonday = (now.getDay() + 6) % 7; // getDay(): Sunday = 0, Monday = 1
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday).getTime();
}
