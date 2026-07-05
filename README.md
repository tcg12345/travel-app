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

## Plugging in real APIs later

The app is structured so real services can be swapped in cleanly:

- `src/data/*` — the destination/place catalog. Replace with calls to a places API
  (Google Places, Amadeus, TripAdvisor…) behind the same `Destination`/`Place` types.
- `src/data/agent.ts` — the travel agent's reply engine. `agentReply()` is a pure function; swap
  it for a call to a real assistant API (e.g. Claude) without touching the chat UI.
- `src/store/useBookingStore.ts` — demo checkout; wire to a booking provider here.
- `src/components/map/MapView.tsx` — tile provider is one URL; switch to Mapbox/MapTiler by
  changing `tileUrl`.
