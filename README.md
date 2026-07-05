# Atlas — Travel Studio 🧭

A sleek, modern travel planning app: discover destinations, build day-by-day itineraries,
book stays and experiences, and plan together with friends and your personal travel agent.

Built as a responsive single-page app that works great on desktop and mobile — ready to grow
into a full desktop website.

## Features

- **Onboarding** — a polished multi-step flow (profile, interests, travel pace & budget style)
  that personalizes recommendations across the app.
- **Explore** — search 12 destinations and 120+ hand-picked hotels, restaurants, attractions and
  experiences; filter by category, browse curated collections, and flip between grid and full
  interactive map views.
- **Trip planner** — create trips with dates, travelers and budget; Atlas scaffolds a
  day-by-day itinerary you fill from the guide or with custom stops. Reorder stops, add times
  and notes, and see everything on a per-day route map.
- **Budget & checklist** — automatic cost estimates from your itinerary, a budget tracker, trip
  notes, and a pre-departure checklist.
- **Booking** — book hotels and experiences with a demo checkout; confirmations live under
  Bookings and can be cancelled.
- **Messaging** — share trips, places and destinations with friends as rich cards; simulated
  friends reply so the flow feels alive.
- **Travel agent** — a dedicated concierge chat (Mara) with a context-aware assistant that knows
  your trips and preferences and answers questions about hotels, budgets, timing and itineraries.
- **Maps everywhere** — Leaflet + CARTO tiles with custom pins on Explore, destination pages,
  place details, trip itineraries and the home dashboard. Light and dark tile sets.
- **Saved wishlist, global ⌘K search, dark mode, animated transitions** throughout.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 (custom design system, dark mode) |
| Animation | Framer Motion |
| Maps | Leaflet + react-leaflet (OpenStreetMap/CARTO tiles — no API key) |
| State | Zustand with localStorage persistence |
| Routing | React Router 7 |

## Running

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

No API keys or backend required — all catalog data ships with the app and user data persists in
`localStorage`. Use **Settings → Reset Atlas** to replay onboarding.

## Live integrations (optional API keys)

Copy `.env.example` to `.env.local` and add any of these keys — each one upgrades a feature, and
everything falls back gracefully when a key is absent:

| Key | What it unlocks |
| --- | --- |
| `ANTHROPIC_API_KEY` | Mara becomes a **real AI travel agent** (Claude, `claude-opus-4-8`) with your profile and trips as context — including genuine reviews of itineraries you share with her |
| `GOOGLE_PLACES_API_KEY` | **Live search** of real hotels/restaurants/attractions with photos: a free-text search box on every destination page, plus "From the web" results in Explore |
| `VITE_MAPBOX_TOKEN` | Premium **Mapbox** light/dark map tiles (otherwise free CARTO/OSM tiles) |

Secret keys never reach the browser: `server/atlasApi.ts` runs inside Vite's dev/preview server
and exposes only `/api/*` endpoints (`/api/agent`, `/api/places/search`, `/api/places/photo`,
`/api/features`). For production hosting, port those handlers to serverless functions or a small
Express app. The Mapbox token is a public token by design — restrict it to your domains in the
Mapbox console.

Live places are cached in `localStorage`, so saving them, adding them to itineraries, sharing
them and booking them all work exactly like catalog places.

## Architecture seams

- `src/data/*` — the built-in destination/place catalog (also the fallback dataset).
- `src/data/agent.ts` — the rule-based agent used when no Anthropic key is configured.
- `server/atlasApi.ts` — the entire server-side integration surface.
- `src/store/useBookingStore.ts` — demo checkout; wire to a booking provider here.
- `src/components/map/MapView.tsx` — map tiles/provider selection.
