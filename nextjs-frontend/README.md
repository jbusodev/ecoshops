# EcoShops frontend

Next.js 15 app of [EcoShops](../README.md). See the root README for setup, the demo mode and deployment.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server on http://localhost:3000 |
| `pnpm build` | Static export to `out/` (set `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_DEMO_MODE`) |
| `pnpm lint` | ESLint |
| `node scripts/serve-pages.mjs` | Serves `out/` the way GitHub Pages does, on http://localhost:4173/ecoshops/ |
| `node scripts/generate-demo-covers.mjs` | Regenerates the demo cover images in `public/assets/images/demo/` |

The in-browser demo backend lives in `app/lib/demo/` (seed data, localStorage database and the axios
adapter that answers the Laravel API routes).
