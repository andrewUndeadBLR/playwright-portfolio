# API tests

- Clients own relative routes and HTTP calls. Return APIResponse and use `readResponse` in Steps to verify HTTP status before parsing JSON.
- Validate external data at runtime with schemas in api/src/contracts. Check responseCode separately, including errors transported over HTTP 200.
- Keep scenario expectations in Steps and collection checks in `api/src/assertions`. Document assumptions about public catalog data.
- Run `npm run test:api` from the repository root. No browser installation is required.
