# Repository Guidelines

## Project structure

This pnpm workspace contains two TypeScript apps. The NestJS/Fastify API loads the root `service-usage.json` snapshot once at startup. Keep HTTP handling in `apps/api/src/*.controller.ts` and pure normalization, metric, and alert logic in `apps/api/src/usage/`. When a row is excluded or adjusted, record a typed data issue so the dashboard can explain its coverage.

The React/Vite dashboard lives in `apps/web/src/`. Put TanStack Query hooks in `api/`, display helpers in `lib/`, and UI components in `components/`. Keep dashboard styles in `styles.css`. The API computes the metrics that React displays. When changing the report contract, update both copies of `usage.types.ts`.

## Development commands

Use Node 20.19+ and enable the pinned pnpm with `corepack enable`. Run commands from the repository root.

- `pnpm install && pnpm dev` starts both apps. Open the dashboard on port 5173. Vite proxies `/api` to port 3000.
- `pnpm build && pnpm start` builds the web app, compiles the API, and serves both on port 3000 on macOS/Linux.
- `pnpm format` applies Prettier across the workspace.
- `pnpm verify` runs a frozen-lockfile install, all tests, and both production builds.

## Coding style

Use strict TypeScript, two-space indentation, and single quotes. Name React components in PascalCase (`ServiceTable.tsx`) and hooks in camelCase with a `use` prefix (`useUsageReport.ts`). Keep alert thresholds in `usage.constants.ts` so tests and reporting logic use the same values.

## Testing

Colocate Vitest tests with the code they exercise using `*.test.ts`. Use small fixtures for edge cases and the supplied snapshot for end-to-end report calculations. For example, test that a missing latency value reduces latency coverage while preserving request counts. Run `pnpm test` for both apps or `pnpm --filter @usage/api test` for the API suite.

## Commits and pull requests

Keep each commit focused and use a short imperative subject, as in `Add usage report endpoint`. In a pull request, describe the observable change and how you verified it. Link a related issue when available and include a screenshot for visible dashboard changes.
