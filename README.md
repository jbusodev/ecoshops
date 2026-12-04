# EcoShops

A map of local producers: farm shops, self-service stands, markets and craftspeople.
Visitors find what is sold near them; registered users add missing shops, claim the ones they own
and list their products.

**Live demo:** https://jbusodev.github.io/ecoshops/

> The demo is a static build of the frontend. The Laravel API is replaced by a small backend that
> runs in the browser and stores everything in `localStorage`, so you can register, log in, add shops
> and products without any server. All shops, products and people are fictional.
> Demo account: `demo@ecoshops.dev` / `Demo-1234`.

## Features

- Shop list sorted by distance, with search, category filter and pagination
- Interactive map (Leaflet + OpenStreetMap) with category markers and shop previews
- Shop pages with image carousel, opening hours, contact details and products
- Accounts: register, log in, password reset, email verification, profile, account deletion
- Add, edit, claim and report shops; manage products with images and price ranges
- Address autocomplete and reverse geocoding (Photon / OpenStreetMap), "pick on map", "use my position"
- French, German, English and Italian
- Responsive layout with separate list and map views on mobile, light and dark themes

## Stack

| Part | Technology |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, NextUI, next-intl, SWR, Zod |
| Map | Leaflet / react-leaflet, OpenStreetMap tiles, Photon geocoding |
| API | Laravel 10 (PHP 8.1), Sanctum session authentication, MySQL |
| Back office | Headless WordPress (content editing for moderators) |
| Demo | Static export on GitHub Pages, axios adapter emulating the API in the browser |

## Repository layout

```
nextjs-frontend/   Next.js app (also builds the static demo)
backend/           Laravel API + headless WordPress
docker-compose.yml Local stack: MySQL, Laravel (Sail), WordPress
.github/workflows/ GitHub Pages deployment of the demo
```

## Running the frontend

Requirements: Node.js 22, pnpm 10.

```bash
cd nextjs-frontend
cp .env.example .env.local   # NEXT_PUBLIC_DEMO_MODE=true runs without the API
pnpm install
pnpm dev                      # http://localhost:3000
```

Static demo build, as deployed:

```bash
NEXT_PUBLIC_BASE_PATH=/ecoshops NEXT_PUBLIC_DEMO_MODE=true pnpm build
node scripts/serve-pages.mjs  # serves out/ like GitHub Pages: http://localhost:4173/ecoshops/
```

To use the real API instead, set `NEXT_PUBLIC_DEMO_MODE=false` and `NEXT_PUBLIC_BACKEND_URL` to the
Laravel URL. The static export only works in demo mode; with the API, run `pnpm build && pnpm start`
after removing `output: "export"` from `next.config.mjs`.

## Running the backend

Requirements: Docker, PHP 8.1, Composer.

```bash
cd backend
composer install
cp .env.example .env          # fill in database and mail settings
cd .. && docker compose up -d
docker exec -it ecoshops-backend php artisan key:generate
docker exec -it ecoshops-backend php artisan migrate --seed
```

The seeders create shop types and categories. The original data dumps (`database/seeders/sql/`)
contain real users and businesses and are not part of this repository; the seeders skip them.
See [backend/README.md](backend/README.md) for more details.

## Deployment

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the
static demo and publishes it to GitHub Pages (Settings → Pages → Source: GitHub Actions).

## License

Portfolio project by [jbusodev](https://github.com/jbusodev). All rights reserved unless stated otherwise.
