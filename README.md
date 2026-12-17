# Playwright QA Portfolio

Independent TypeScript tests for the [Automation Exercise](https://automationexercise.com/) practice store. No credentials, account creation or orders are required.

## Run locally

Use Node.js 22 or newer from the repository root.

```sh
npm ci
npm run check
npm run test:api
```

Run `npm run report` after a test run to inspect the HTML report. Failed tests retain traces. The default target is the public site. Only set `BASE_URL` for a compatible practice instance.

## API coverage

Seven tests cover product and brand contracts, two category searches, an empty result, a missing field and an unsupported method. See the [practice API](https://automationexercise.com/api_list) and [API pull request](https://github.com/andrewUndeadBLR/playwright-portfolio/pull/1).

## Design decisions

- Specs select scenarios. Test-scoped fixtures supply Steps and an anonymous request client.
- Clients return raw responses. `api/src/utils/read-response.ts` verifies HTTP status before Zod parses the JSON envelope. The practice API carries application errors such as 400 and 405 over HTTP 200.
- For `tshirt` and `jeans`, the suite expects all products from the corresponding category. The assertions in `api/src/assertions` compare full product records sorted by ID against a fresh catalog. This catches unrelated products, omissions and duplicates without fixing the catalog size.
- Category membership is an observed assumption for these two queries. Changes to the public data, search semantics or availability can affect the results.

See [AGENTS.md](AGENTS.md) for conventions. The check script runs TypeScript, ESLint and Prettier.
