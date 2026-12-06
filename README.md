# Playwright QA Portfolio

API automation for [Automation Exercise](https://automationexercise.com/),
a public practice storefront. This is an independent portfolio sample, not a
test suite for any employer or production checkout.

## Run locally

With Node.js 22 or newer:

```sh
npm ci
npm run typecheck
npm run test:api
```

The API suite calls the [documented practice endpoints](https://automationexercise.com/api_list).
It does not need credentials or a browser. The suite exercises catalog reads and
search, including the documented missing-parameter response. No accounts are
created and no orders are placed.

### Test layers

- `*.spec.ts` describe the scenario through named steps.
- `tests/steps/` holds assertions and readable Playwright report steps.
- `tests/api/` builds requests; fixtures supply test-scoped dependencies.
- Failed runs retain Playwright traces. Open the HTML report with
  `npx playwright show-report`.
