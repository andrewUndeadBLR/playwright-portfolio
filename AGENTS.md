# Playwright test-writing instructions

These rules apply to all code changes in this portfolio. Use the public Automation Exercise practice site, not employer systems or production accounts.

## Test design

- Check the existing coverage first. Give each test one behavior and a name that explains the expected outcome. Add supporting checks only when they clarify a failure.
- Tests must pass on their own and in parallel. Use fresh test-scoped state or shared read-only data. Do not rely on execution order, records from another test, or exact counts of a shared catalog.
- Place specs in `api/tests/` or `ui/tests/`. Specs select typed cases and call named Steps in the order a reader would describe the scenario. Keep selectors, HTTP mechanics, and direct Playwright `expect()` calls out of specs.
- Keep reusable inputs and expected values in the relevant `src/test-data/` directory. Fixtures own setup and teardown. If an authorized scenario creates a record, register its ID for cleanup as soon as it is returned. Attempt every cleanup, even after a failure, and delete children before parents unless cascading is confirmed.
- Preserve strict assertions. For a confirmed product bug, keep the expected behavior; use `test.fixme()` only with a link to a tracked issue. Do not make a test pass by weakening checks, adding fixed sleeps, or enabling retries to hide instability.

## API tests

- Use Playwright's `APIRequestContext` through a fixture. Set the base URL in config or a fixture. Keep relative routes, typed payloads, status codes, and response contracts in `api/src/test-data/`. Clients handle HTTP and return the raw response.
- Assert the exact HTTP status in Steps **before** reading the body. Then check required fields, types, and meaningful values. Assert that a collection is an array even when it may be empty. For errors, check a stable code or validation field. Automation Exercise can return HTTP 200 with an application error in the JSON `responseCode`; assert both layers.
- If the contract includes role restrictions, use real requests in the appropriate authenticated or anonymous context. Use one Playwright test per route/role case and assert the documented status for each. Do not invent roles or credentials.
- Keep assertions in named API Steps. Decorate async Steps methods with `@step()` without arguments. Include the operation and expected result in failure messages. Poll observable, stable state with a named timeout for asynchronous operations; no fixed waits.

## UI tests

- Put user journeys in Steps and browser interactions in Page Objects. Each Page Object should extend `BasePage`, model one page or standalone component, and declare private locators at the top of the class.
- Keep Page Object actions atomic. Use `expect…` names for Page Object checks and `verify…` for Steps checks. Page Object check methods delegate to assertion helpers under `ui/src/steps/`; the actual Playwright `expect()` calls belong only in Steps files. Decorate async Page Object and Steps methods with `@step()`.
- Prefer `getByRole`, then `getByLabel`, `getByPlaceholder`, `getByTestId`, and stable CSS only as a last resort. Use exact matching for stable labels and scope selectors to the relevant dialog, row, or panel. Avoid generated classes and positional selectors.
- Wait for visible outcomes: a confirmation, a dismissed dialog, a finished loader, or a saved record. For a negative case, assert the user-visible error, blocked action, or preserved state. If testing generated output, wait for completion and check stable content or structure rather than exact wording.
- Use an authenticated fixture for authenticated flows and a fresh guest fixture for public or guest flows. The current practice suite uses guest contexts and read-only API scenarios; do not create real accounts or submit orders.

## Before opening or updating a PR

1. Run `npm run lint` and `npm run typecheck`.
2. Run the scenarios you changed: `npm run test:api` for API or `npx playwright test --project=chromium` for UI. Run `npm test` for shared changes that affect both suites.
3. Report what passed and what could not run. Distinguish an external site or browser failure from a product or test failure.
