# Playwright QA Portfolio

[![Playwright QA](https://github.com/andrewUndeadBLR/playwright-portfolio/actions/workflows/qa.yml/badge.svg)](https://github.com/andrewUndeadBLR/playwright-portfolio/actions/workflows/qa.yml)

Independent TypeScript tests for the [Automation Exercise](https://automationexercise.com/) practice store. No credentials, account creation or orders are required.

## Run locally

Use Node.js 22 or newer from the repository root.

```sh
npm ci
npm run check
npm run test:api
npx playwright install chromium
npm run test:ui
npm test
```

Run `npm run report` after a test run to inspect the HTML report. Failed tests retain traces. The default target is the public site. Only set `BASE_URL` for a compatible practice instance.

## API coverage

Seven tests cover product and brand contracts, two category searches, an empty result, a missing field and an unsupported method. See the [practice API](https://automationexercise.com/api_list) and [API pull request](https://github.com/andrewUndeadBLR/playwright-portfolio/pull/1).

## Browser coverage

Six Chromium tests cover matching and empty searches, quantity and total, guest checkout, persistence after reload and removing one of two products. See the [UI pull request](https://github.com/andrewUndeadBLR/playwright-portfolio/pull/2).

On Linux, use `npx playwright install --with-deps chromium`. Run `npm run test:debug` for interactive debugging. GitHub Actions runs checks and both suites on pull requests and pushes to main. Download the HTML report from the workflow run within seven days.

## Design decisions

- Page Objects own scoped locators and page assertions. Steps combine actions and compare values across pages. Each test gets a fresh guest browser context.
- The cart test calculates the expected total from the displayed product price and the selected quantity.

- Specs select scenarios. Test-scoped fixtures supply Steps and an anonymous request client.
- Clients return raw responses. `api/src/utils/read-response.ts` verifies HTTP status before Zod parses the JSON envelope. The practice API carries application errors such as 400 and 405 over HTTP 200.
- For `tshirt` and `jeans`, the suite expects all products from the corresponding category. The assertions in `api/src/assertions` compare full product records sorted by ID against a fresh catalog. This catches unrelated products, omissions and duplicates without fixing the catalog size.
- Category membership is an observed assumption for these two queries. Changes to the public data, search semantics or availability can affect the results.

See [AGENTS.md](AGENTS.md) for conventions. The check script runs TypeScript, ESLint and Prettier.
