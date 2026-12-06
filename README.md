# Playwright QA Portfolio

This independent sample uses Playwright Test and TypeScript to cover a fictional vehicle-shipping workflow. It runs against a local demo with synthetic data, not a production system. State lives in memory and resets when the demo exits.

## Run locally

With Node.js 22 or newer:

```sh
npm ci
npm run typecheck
npm run test:api
```

Playwright starts the demo automatically. No credentials or browser binaries are needed for API tests. To view the HTML report, run `npx playwright show-report`.

## API coverage

| Business risk | What the suite checks |
| --- | --- |
| A booking is acknowledged but lost | Create a shipment, then retrieve its route and initial status |
| Shipment status jumps ahead | Advance through pickup and delivery; reject a jump and verify the stored state is unchanged |
| Invalid data or links are accepted | Reject a blank destination; return 404 for an unknown booking |

Each stateful case creates its own shipment, so tests can run in parallel without shared records.

## Browser coverage

Install Chromium once, then run the full suite:

```sh
npx playwright install chromium
npm test
```

To run only the UI checks: `npx playwright test --project=chromium`.

The browser tests cover a successful booking cross-checked against the API,
required-field validation, and a retry after a simulated one-time service outage.
Only the first response in the outage test is stubbed; retry uses the real local
demo API. Tests use accessible locators and Playwright's auto-waiting assertions.
