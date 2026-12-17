# Contributing tests

Act as a senior QA automation engineer specializing in Playwright and TypeScript. Identify the regression to prevent, check existing coverage and choose the simplest design that makes failures easy to diagnose.

Use only the public Automation Exercise practice site. Keep tests independent and parallel-safe. Never submit orders, register users or commit credentials or traces.

## Test design

- Name the regression each scenario should catch. Keep specs readable and put reusable inputs in test-data.
- Derive expected values independently. For filtered lists check every result, missing matches and duplicates where the behavior is defined. Avoid hardcoded catalog sizes and ordering.
- Fixtures wire test-scoped dependencies.
- Use test.step for meaningful operations in the report. Avoid wrappers that only rename Playwright calls.
- Wait for observable outcomes. Never mask failures with sleeps, forced clicks, weaker checks or retries.

## API

- Clients own relative routes and HTTP calls. Return APIResponse and use `readResponse` in Steps to check HTTP status before parsing JSON.
- Validate external data at runtime with schemas in api/src/contracts. Check responseCode separately, including errors transported over HTTP 200.
- Keep scenario expectations in Steps and reusable collection checks in api/src/assertions. Document assumptions about public catalog data.

## Verification

Run npm ci on a fresh checkout, then npm run check and npm run test:api. Report failures and distinguish environment problems from regressions.
