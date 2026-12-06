# Playwright QA Portfolio

Playwright + TypeScript tests for [Automation Exercise](https://automationexercise.com/),
a public training storefront. This is an independent portfolio sample and does
not use employer systems, real user credentials, or a live payment flow.

## Run locally

Requires Node.js 22 or newer:

```sh
npm ci
npm run lint
npm run typecheck
npm run test:api
```

The API suite uses the [practice API](https://automationexercise.com/api_list).
It checks the public product catalog, search results, and the response to a
missing required field. It sends no mutating requests. For each call, the suite
checks the HTTP status first and then the JSON contract, including the API's
separate `responseCode`.

## API structure

- `api/tests/`: thin specs with scenario data and named Steps calls.
- `api/src/clients/`: endpoint calls using Playwright's `APIRequestContext`.
- `api/src/test-data/`: routes, typed payloads, and expected contracts.
- `api/src/fixtures/`: a test-scoped, anonymous request context.
- `api/src/steps/`: assertions and `@step()` entries in the Playwright report.

The lint command checks test file placement, assertion boundaries, decorated
methods, and the absence of fixed sleeps. Failed tests retain traces. Use
`npx playwright show-report` to open the HTML report.

## Browser suite

```sh
npx playwright install chromium
npm test
```

Run only UI tests with `npx playwright test --project=chromium`. On Linux,
install browser system dependencies with `npx playwright install --with-deps chromium`.

- `ui/tests/` contains specs with readable Steps calls and explicit test data.
- `ui/src/pages/` contains small Page Objects with private locators and
  atomic actions. The page-level `expect…` methods delegate to assertion
  helpers in `ui/src/steps/`.
- `ui/src/steps/` owns the Playwright assertions and composes user actions into
  report steps.
- `ui/src/fixtures/` gives each guest scenario its own browser context, so
  cart state is never shared. No account or order is created.

The browser scenarios cover catalog search, cart quantity and line total, and
the sign-in prompt when a guest tries to check out. See the
[official practice scenarios](https://automationexercise.com/test_cases).
The public site's uptime is an external dependency.
