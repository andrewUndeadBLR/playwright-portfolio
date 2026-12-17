# UI tests

- Import `test` from the storefront fixture. Keep browser tests independent of API clients and fixtures. Read expected prices from the product details page.
- Use BasePage checks for visibility, count and text. Supply a meaningful subject such as a product name or search query. Keep the default assertion timeout unless a specific operation has a documented reason for an override. Use native Playwright matchers for one-off checks.
- Page Objects own locators, atomic interactions and local web-first assertions. Share behavior through BasePage when useful.
- Prefer accessible names and scoped locators. Explain CSS fallbacks where markup is ambiguous.
- Steps compose journeys and compare data across pages. Avoid position-based selectors that conceal duplicates.
- Use a fresh Playwright browser context for each guest scenario. Install Chromium and run `npm run test:ui` from the repository root.
