# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS and Khata ledger application. `server.js` configures Express, serves browser assets, mounts routers, and provides printable invoices. API endpoints live in `routes/`; shared logic is in `lib/` (pricing, tax, coupons, orders, inventory, ledger, reports, dates, and storage). `config.js` contains application settings. The UI is in `public/` (`index.html`, `js/app.js`, `css/style.css`). `data/db.json` is the local store. `docs/architecture.svg` documents the architecture. No test directory is present.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; by default the app listens on port 3000. Set `PORT` to change it.
- `npm test` is a placeholder that exits with an error; there is currently no automated test suite or build step.

Manually check the relevant UI or API flow; order and settlement requests modify `data/db.json`.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`/`module.exports`), two-space indentation, single quotes, and semicolons. Use camelCase for functions and variables; route files are lowercase plural names such as `routes/orders.js`. Keep handlers focused on requests and place shared rules in `lib/`. Preserve callback-based patterns unless intentionally modernizing a full path. No formatter or linter is configured.

## Testing Guidelines

There is no test framework, test naming convention, or coverage requirement in this repository. Do not treat `npm test` as validation: it is only a placeholder. If adding tests, first introduce a test runner and document how to run it. For now, validate changes with focused manual checks and review pricing, tax, inventory, Khata, and invoice behavior together where relevant.

## Commit & Pull Request Guidelines

Git history was unavailable in this workspace, so no repository-specific commit convention could be confirmed. Use a concise imperative subject (for example, `Fix GST invoice slab calculation`). Pull requests should explain the user-visible change, list affected routes/modules, describe verification performed, and include screenshots for UI changes. Call out any changes to `data/db.json`, tax/coupon rules, or configuration.

## Security & Configuration Tips

Do not commit real customer data, credentials, or production database exports. Keep deployment secrets out of `config.js`; the current admin key is hard-coded and should be replaced through environment-based configuration before production use. Treat `data/db.json` as mutable application data and back it up before manual edits.

## Additional Contributor Rules

- Do not change `data/db.json` as part of routine code work; use disposable local data when manually exercising write flows.
- Keep checkout totals and printable invoice calculations aligned when changing pricing, coupon, or GST behavior.
- When a change affects an API route, document the endpoint and its request/response behavior in the pull request.
