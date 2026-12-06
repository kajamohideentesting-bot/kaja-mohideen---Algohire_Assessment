# Playwright JavaScript automation

Run on Windows PowerShell from the repository root:

```powershell
Set-Location .\automation
npm.cmd ci
npx.cmd playwright install chromium firefox
npm.cmd run check:inputs
```

Use the blank `.env.example` as a variable reference. Set required values in your local process environment; never commit credentials. The browser configuration uses one worker and zero retries to limit shared-environment traffic. Edge requires Microsoft Edge to be installed locally.

## Run the assessment cases

```powershell
npm.cmd test
npm.cmd run report
# Headed Edge: required cases only
npx.cmd playwright test guest.spec.js --project=edge
# Optional Firefox run (only if permitted)
npx.cmd playwright test guest.spec.js --project=firefox
```

The three required cases are TC-01, TC-02 and TC-26. Their saved run is in [PW-01](../evidence/PW-01/results.json). `tests/ui/` contains additional navigation and accessibility checks. The room-image identification regression is a known product failure, not a test to silently change to passing.

The original global setup calls `../check-window.ps1`. It refuses live execution outside the official assessment window and is Windows/PowerShell specific. This safeguard has not been bypassed. For a later evaluator-led live run, confirm the permitted timing with the evaluator; the submitted evidence remains available without running tests.

## Reproduce other technical checks

- Import `../api/collection.json` and `../api/environment.json` in Postman. Set the practice-service credentials locally and run the standalone folders in order, then the independent website replay. Alternatively use `node tools/run-api.js` during the permitted window. The scripts write new local evidence; preserve the submitted snapshot before running them.
- In DB Fiddle choose PostgreSQL 16, load `../sql/seed.sql` into Schema SQL and `../sql/queries.sql` into Query SQL.
- `tools/` contains focused evidence-capture and API/SQL execution utilities. Use only synthetic owned records and the assessment's request limits.

Generated local browser reports appear in `artifacts/`, which is excluded by `.gitignore`. Keep raw traces private unless individually reviewed and sanitized. Review retained screenshots and execution evidence before public publication.
