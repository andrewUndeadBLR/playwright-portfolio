# Playwright QA Portfolio

[![Playwright QA](https://github.com/andrewUndeadBLR/playwright-portfolio/actions/workflows/qa.yml/badge.svg)](https://github.com/andrewUndeadBLR/playwright-portfolio/actions/workflows/qa.yml)

Independent TypeScript tests for the [Automation Exercise](https://automationexercise.com/) practice store. No credentials, account creation or orders are required.

## Explore the suites

The shared setup supports two independent suites. Each can run on its own. Review [API Automation](https://github.com/andrewUndeadBLR/playwright-portfolio/pulls?q=is%3Apr+head%3Aportfolio%2Fapi-automation) and [UI Automation](https://github.com/andrewUndeadBLR/playwright-portfolio/pulls?q=is%3Apr+head%3Aportfolio%2Fui-automation) separately.

| Suite | Directory | Coverage | Command |
| --- | --- | --- | --- |
| API | `api/` | Catalog contracts, search and error responses | `npm run test:api` |
| UI | `ui/` | Chromium search, cart pricing and guest checkout | `npm run test:ui` |

## Run locally

Use Node.js 22 or newer. From the repository root, install dependencies and check TypeScript, ESLint and Prettier.

```sh
npm ci
npm run check
```

Run the command for a suite present in your checkout. The framework alone has no test cases. For UI tests, first run `npx playwright install chromium` or `npx playwright install --with-deps chromium` on Linux.

Use `npm test` to run all available tests, `npm run test:debug` to debug and `npm run report` to open the last HTML report. Failures retain Playwright traces.

## Continuous integration

GitHub Actions checks the framework on pull requests and pushes to main. It runs the suites present in the checkout and retains the HTML report for seven days.

The practice site is a public dependency. Data changes, rate limits and outages may affect results. Only set `BASE_URL` for a compatible practice instance. See [AGENTS.md](AGENTS.md) for contribution guidelines.
