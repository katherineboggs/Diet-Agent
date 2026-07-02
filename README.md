# Diet Agent

Log your meals, track daily macros against a goal, and find DoorDash restaurant
items that fit whatever's left of your macro budget for the day.

## Features

- **Meal logging** — search a food by name (via USDA FoodData Central) or
  upload a photo and let Claude estimate the meal and its macros.
- **Daily dashboard** — set a calorie/protein/carb/fat goal and see consumed
  vs. remaining macros for today.
- **DoorDash macro matcher** — computes your remaining macros for the day and
  ranks a curated dataset of popular chain-restaurant menu items by how
  closely they fit, with a link to search that restaurant on DoorDash.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes, for photo-based meal logging | Used to call Claude's vision API to estimate a meal's macros from a photo. Without it, the "Photo estimate" tab in Log Meal will fail. |
| `FDC_API_KEY` | No | API key for [USDA FoodData Central](https://fdc.nal.usda.gov/api-key-signup) used for manual food search. Falls back to the public `DEMO_KEY`, which has low rate limits — get a free key for regular use. |

Data is stored locally in a SQLite file at `data/diet-agent.db` (created
automatically on first run, git-ignored). The curated restaurant dataset is
seeded from `data/restaurant-items.seed.json` the first time the app starts.

## How the DoorDash matching works

DoorDash does not offer a public API for browsing restaurant menus or
nutrition data by macro content. Instead of scraping DoorDash (against their
terms of service) or guessing, this app ships with a small curated dataset of
popular chain-restaurant menu items and their publicly known approximate
macros (`data/restaurant-items.seed.json`). Given your remaining macros for
the day, it ranks those items by fit and gives you a DoorDash search link for
the restaurant — it does not add anything to a cart or place an order.

Treat the nutrition figures in the seed dataset as approximate; menus and
recipes change. Feel free to edit `data/restaurant-items.seed.json` and
restart the app to refresh the curated list (only applied if the
`restaurant_item` table is empty).

## Tech stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- SQLite via `better-sqlite3` (no external database needed)
- USDA FoodData Central API for packaged/generic food nutrition lookup
- Anthropic API (`claude-opus-4-8`, vision + forced tool use) for photo-based
  meal estimation
