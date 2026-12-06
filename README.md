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

### API test structure

- `tests/api/shipments.client.ts`: endpoint paths, typed requests and response parsing.
- `tests/fixtures/shipment-api.fixture.ts`: a test-scoped client and opt-in setup for booked shipments.
- `tests/shipments.api.spec.ts`: scenarios and assertions, not transport details.

A mutation test never shares its shipment with another test. The runner starts a
fresh in-memory service, so no test data survives the run.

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

### Browser test structure

- `tests/pages/shipment-booking.page.ts`: the booking page's locators and actions.
- `tests/fixtures/shipment-ui.fixture.ts`: browser setup and opt-in fault injection.
- `tests/shipments.ui.spec.ts`: scenarios and user-visible expectations.

The Page Object does not make assertions or know about the API. The spec owns
the assertions and uses the same API client as the API suite to cross-check
a booked shipment against the stored record.
