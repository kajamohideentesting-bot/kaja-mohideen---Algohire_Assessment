# Algohire QA Engineer assessment

## Scope and status

This project covers the Shady Meadows B&B booking website and its own service, the independent Restful-booker API, and the supplied synthetic PostgreSQL booking fixture. They are separate systems; findings do not imply a shared database.

The retained technical artifacts contain 35 designed cases, eight ranked automation candidates, 22 Postman requests, a seven-request chained flow, four mandatory SQL result sets and 15 documented issues. Three required Playwright cases have saved passing results. The execution audit records 15 passed, 12 partial and eight not-run workbook cases. Three qualifying 45–60-minute exploratory sessions and candidate review remain outstanding; the PDF is an incomplete assessment report, not a claim of full completion.

## Deliverables

| Deliverable | Location |
|---|---|
| Assessment report (Parts 1, 2, 4, 6, 7; also SQL audit summary) | [Report PDF](report/report.pdf) |
| Website test cases and execution audit | [Test cases](test-cases/test-cases.xlsx) |
| API collection and blank runtime environment | [Collection](api/collection.json) · [Environment](api/environment.json) |
| PostgreSQL fixture, queries and audit explanation | [Seed](sql/seed.sql) · [Queries](sql/queries.sql) · [Audit notes](report/data-audit.md) |
| Defects and evidence | [Bug reports](report/bug-reports.md) · [Defect index](report/defect-index.md) · [Evidence manifest](evidence/manifest.csv) |
| Automation and execution instructions | [Playwright README](automation/README.md) |
| Supporting findings | [Product](report/product-flows-and-risks.md) · [Exploration](report/exploratory-session-notes.md) · [API](report/api-findings.md) · [Strategy](report/test-strategy.md) · [Execution summary](report/execution-summary.md) |
| Walkthrough video (maximum 3 minutes) | **Pending candidate recording and public-view link** |

## Execution environment

Website: https://automationintesting.online/; standalone API: https://restful-booker.herokuapp.com/; synthetic SQL: PostgreSQL 16.11 on https://www.db-fiddle.com/ with reference instant 2026-03-01 00:00. Saved runs used Windows build 26300, Chromium 159.0.8154.6, Microsoft Edge 158.0.4370.45 and Newman 6.2.3. See evidence records for the specific environment and timestamp of each run.

## AI usage

Codex helped create the technical assets, execute checks and compare findings with saved browser, Newman and PostgreSQL outputs. ChatGPT reviewed and organized the retained deliverables. AI-operated activities remain separately attributed; the candidate's own verification, qualifying exploratory sessions and final review are pending.

## Reproduction and publication

Use only synthetic owned test records, keep traffic low and follow the original assessment timing and scope. See the automation instructions. Raw traces and development-only files have been excluded from this cleaned copy; originals are retained privately. The candidate must review the evidence, complete the outstanding requirements, refresh the report and add the real walkthrough link before publication and submission.

## Walkthrough Video
[Walkthrough Video]  https://drive.google.com/file/d/15n89_DyRePSiiSwSu8ghVIJJ9p5jBwGe/view?usp=sharing