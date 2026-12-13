# Orbis City Build & Project Optimizer (GitHub Pages Edition)

100% client-side Politics & War city build optimizer, bulk-import playbook generator, and project ROI advisor.

## Features
- **Zero backend required** — talks directly to `https://api.politicsandwar.com/graphql` from your browser (API key is stored only in `localStorage`).
- **Exact 2026 PnW Mechanics** — verified against live in-game Revenue, Projects, and City pages (`1653 + 1 Subway = 125%`, exact quadratic food consumption, exact Nuclear Power uranium usage, global + continent radiation).
- **Alliance MMR Locking** — input any 4-digit `B-F-H-D` military requirement (e.g. `1350`, `2251`, `5553`).
- **Price Basis Toggle** — switch instantaneously between **Today's Prices** and **90-Day Average Prices**.
- **Join Builds for Convenience** — merges same-infra city builds when total income difference is under `$10,000/day`.
- **Strict PnW Bulk Import Playbook** — at most one bulk import per city infra size in strictly increasing infra order, with remaining unique builds placed at the bottom as individual imports, each with a 1-click P&W import JSON string.

## Deploy to GitHub Pages
1. Create a new GitHub repository and push the contents of this `city-optimizer/` folder to `main`.
2. In GitHub: **Settings → Pages → Source → GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and publishes automatically on every push.
