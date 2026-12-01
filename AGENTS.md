# AGENTS.md

Rules for any AI agent working in this repo.

- Read PROPOSAL.md before writing code. Build only what it describes, one feature at a time, and wait for me before starting the next one.
- Use the simplest code that works, and add nothing I did not ask for.
- Chrome Manifest V3 only. `manifest.json` stays in the repo root. Never use `browser_action`, `background.scripts` or `chrome.tabs.executeScript`.
- Plain HTML, CSS and JavaScript. No React, no Tailwind, no build step, no libraries, nothing loaded from a CDN.
- Content script `matches` is `<all_urls>`, as PROPOSAL.md describes. Keep the cart, checkout, account and order `exclude_matches` from PROPOSAL.md, and never run on those pages. The only permission is `storage`. Do not add `tabs`, `activeTab`, `host_permissions` or any other permission without asking me first and explaining why.
- Never use `innerHTML`. Build elements with `createElement` and set text with `textContent`, including the product title and price read from the page.
- Money: store prices as numbers, show them with two decimals and a `$`.
- If any `fetch` is ever added, wrap it in `try/catch` and check `response.ok`.
- No API keys or secrets anywhere in the repo.
- Every state in PROPOSAL.md (empty, in use, cannot run, invalid input, no price, remove) must look exactly as written there, including the messages.
- After each change, tell me which files you changed, what to reload, and which test in PROPOSAL.md to run.
