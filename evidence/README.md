# Evidence register

The [manifest](manifest.csv) indexes the retained screenshots, execution records, request/response evidence and PostgreSQL outputs. IDs correspond to report defects, test cases or named technical investigations. Evidence reflects actual saved runs, not a new execution during packaging.

AI-operated observations are identified in their logs. Short AI runs do not establish any of the three required 45–60-minute candidate sessions. Missing candidate timings and the walkthrough remain outstanding.

Raw Playwright trace archives and generated HTML viewers are withheld from this public-copy candidate because they can contain unreviewed snapshots or runtime metadata. Their originals are retained privately. Focused failure screenshots, error contexts and runner results have been retained in `automation/` under this evidence directory. Some historical runner attachment paths were made repository-relative; omitted raw trace attachments are annotated. No test outcomes were changed.

The manifest preserves its existing candidate-review status. A final candidate review at full image resolution and of text/network outputs is still required before making the repository public. Do not publish credentials, cookies, tokens or unrelated users' records. The SQL fixture is the supplied synthetic assessment dataset.
