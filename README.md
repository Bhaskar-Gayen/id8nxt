# Service usage dashboard

A morning dashboard for an operations lead monitoring eight services. Open it to see which service needs investigation, how many requests failed, and whether latency and spend changed. Filters and dates are shareable through the URL.

**Live:** https://ops-dashboard-t0qs.onrender.com (Render free tier, so the first load may take ~30 s if the instance has been idle).

## Run it

Requires Node 20.19+ (tested on Node 24) and pnpm via `corepack enable`.

- Development: run `pnpm install && pnpm dev` and open http://localhost:5173. The API listens on port 3000.
- Production (macOS/Linux): run `pnpm build && pnpm start` and open http://localhost:3000 for the dashboard and API.

Run `pnpm test` for both apps. The API reads the root snapshot once at startup. Optional environment variables are `DATA_PATH`, `WEB_DIST`, `PORT` (3000) and `HOST` (0.0.0.0; use 127.0.0.1 for local-only access).

## What you'll see

The page opens on October 1–30, 2026. The attention panel flags **search** as critical. Its error rate rose from 0.84% to 2.70% and weighted daily p95 from 336 to 1,105 ms, comparing October 24–30 with October 17–23. The headline tiles summarize reliability, latency and spend. Select a service in the breakdown to inspect its daily trends and expand the data notes to see gaps or exclusions.

## Decisions

- Error rate measures the share of requests that failed. Latency catches slow successful requests. Spend shows budget impact. The table gives failed-request counts to prioritize investigation.
- Weekly windows include weekdays and weekends. Traffic dips on weekends, making a one-day comparison noisy. Short selections use their actual days and the seven days immediately before them as baseline.
- A service needs at least five observed days in each window. An error-rate warning requires a ratio of at least 1.5 and a rise of at least 0.3 percentage points. Latency requires a ratio of at least 1.5 and five latency observations per window. Both signals together are critical. Alerts are ranked by current failed requests.
- The API computes metrics, comparisons and alerts. The web formats the report and plots its daily observations. A local file supplies the read-only dataset, so the app needs neither accounts nor a database.

## Data issues handled

All dates below are in October 2026. Row numbers count JSON objects starting at 1. The page reports partial coverage in service-days.

| Issue                               | Source row    | Handling and reason                                                                                                                         |
| ----------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Missing media-resize p95, Oct 5     | 38            | Exclude from latency. Traffic and spend are still usable.                                                                                   |
| Negative search cost, Oct 9         | 67            | Exclude −$130.28 from spend. The source does not identify it as a credit.                                                                   |
| Duplicate payments-api, Oct 12      | 90–91         | Keep one identical observation to avoid doubling traffic and cost.                                                                          |
| Missing auth-api p95, Oct 15        | 114           | Leave latency blank and keep the other metrics.                                                                                             |
| Payments-API name collision, Oct 19 | 147 and 152   | Keep the canonical row. The variant resembles web-gateway (588,035 requests, 46 ms p95), but its identity is unconfirmed, so quarantine it. |
| Missing web-gateway, Oct 19         | No source row | Show a chart gap. Zero traffic would imply a measurement that never arrived.                                                                |

## Project layout

```text
service-usage.json                  Supplied snapshot
apps/api/src/usage/normalize.ts     Validation, deduplication and issue notes
apps/api/src/usage/metrics.ts       Window totals and weighted comparisons
apps/api/src/usage/flags.ts         Alert thresholds and severity evaluation
apps/api/src/usage/report.ts        Filtered report assembly
apps/api/src/usage.controller.ts    HTTP query validation and responses
apps/api/src/static.ts             Production dashboard and SPA routing
apps/web/src/api/useUsageReport.ts  Fetch and cache filtered reports
apps/web/src/components/           Filters, metrics, trends and data notes
```

## Tests

`pnpm test` checks the six real snapshot issues, malformed and conflicting records, weighting and coverage, alert rules, invalid queries, report assembly, display formatting and the API retry rule. `pnpm verify` also verifies the frozen dependency install and both production builds.

## How I used Codex

I chose the stack and broke the assignment into milestones: plan, scaffold, data normalization with tests, API, dashboard, production build and README. I ran Codex through an instruction file one milestone at a time. It did the step, reported what it ran, and stopped for review before the next one. I used Claude as the reviewer: it checked each step's code and tests and drafted the next instruction, which I approved.

What I pushed back on or threw away:

- Codex's first plan used totals and averages. I switched to week-over-week error rate, p95 and spend, because single days are noisy (traffic dips at weekends).
- It dropped the valid payments-api row for Oct 19 along with the mislabelled `Payments-API` row. Only the mislabelled row is now excluded.
- Its alert compared Oct 30 with an already-degraded week, which understated the search problem.
- Review also removed a hard-coded special case for one row, fixed conflicting rows being counted twice, fixed coverage counted in dates instead of service-days, and replaced a `pnpm ci` script that pnpm does not support.
- The startup retry fix (`apps/web/src/api/retry.ts`) was written with Claude rather than Codex.

## What I'd change with more time

Make the alert thresholds configurable and push alerts (Slack or email) instead of relying on someone opening the page. I would also compute true p95 from latency histograms, because averaging per-service p95 values is only an approximation.

## Known limitations

The request-weighted average of daily p95 values approximates latency. An exact combined p95 needs underlying latency distributions. Alert thresholds are fixed in the API, and the API and web TypeScript report contracts are maintained separately.
