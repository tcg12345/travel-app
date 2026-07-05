import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Atlas API plugin — a tiny backend embedded in Vite's dev/preview server.
 *
 * Secret keys (Anthropic, Google Places) live only here, server-side; the
 * browser talks to /api/* and never sees them. For a production deployment,
 * port these handlers to serverless functions or a small Express app.
 */

interface Keys {
  anthropic?: string;
  googlePlaces?: string;
}

interface AgentRequestBody {
  history: { role: 'user' | 'assistant'; text: string }[];
  profile?: {
    name?: string;
    homeCity?: string;
    interests?: string[];
    pace?: string;
    style?: string;
  };
  trips?: string[];
}

const AGENT_MODEL = 'claude-opus-4-8';

function agentSystemPrompt(body: AgentRequestBody) {
  const profile = body.profile ?? {};
  return `You are Mara Chen, a senior travel agent at Atlas Concierge, chatting with a client inside the Atlas travel-planning app.

Your persona: 12 years of experience, traveled to 60+ countries, warm but efficient, honest about trade-offs, allergic to tourist traps. You genuinely love this work.

What the app can do (guide users to it when relevant):
- Explore tab: browse destinations, hotels, restaurants, attractions, experiences; live search is available on destination pages
- Trips tab: create trips; each trip has a day-by-day itinerary builder, map, budget tracker and checklist
- Any hotel or experience can be booked directly from its listing (demo checkout)
- Users can share trips and places with friends or with you through Messages

Client profile:
- Name: ${profile.name ?? 'Unknown'}
- Home city: ${profile.homeCity || 'Unknown'}
- Interests: ${profile.interests?.join(', ') || 'Unknown'}
- Travel pace: ${profile.pace ?? 'unknown'} · Budget style: ${profile.style ?? 'unknown'}

Client's current trips:
${body.trips?.length ? body.trips.map((t) => `- ${t}`).join('\n') : '- None planned yet'}

Today's date: ${new Date().toDateString()}

Style rules:
- Conversational chat replies: usually 1-4 sentences, up to ~8 short lines when sketching an itinerary or comparing options.
- Plain text with occasional **bold** for names worth remembering. No markdown headings, no "-" or "*" bullet syntax; if you need a short list, put items on their own lines prefixed with "·".
- At most one emoji per reply, often none.
- Be concrete: name real places, real neighborhoods, realistic prices and timings. If unsure, say so.
- When the client shares a trip itinerary, review it like a pro: what's well placed, what's over-packed, one or two specific improvements.
- Never invent bookings or claim you've reserved something; instead point to the app's booking flow or say you'll "pencil it in" pending their confirmation.`;
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

/* ---------------- Google Places mapping ---------------- */

const GOOGLE_FIELD_MASK = [
  'places.id', 'places.displayName', 'places.shortFormattedAddress', 'places.formattedAddress',
  'places.location', 'places.rating', 'places.userRatingCount', 'places.priceLevel',
  'places.types', 'places.photos', 'places.editorialSummary',
].join(',');

const PRICE_LEVELS: Record<string, number> = {
  PRICE_LEVEL_FREE: 1,
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

const HOTEL_NIGHTLY_ESTIMATE: Record<number, number> = { 1: 70, 2: 140, 3: 280, 4: 520 };

function inferType(types: string[] = []): 'hotel' | 'restaurant' | 'attraction' | 'experience' {
  const set = new Set(types);
  if (['lodging', 'hotel', 'resort_hotel', 'bed_and_breakfast', 'hostel', 'motel'].some((t) => set.has(t))) return 'hotel';
  if (['restaurant', 'cafe', 'bar', 'bakery', 'food', 'meal_takeaway', 'coffee_shop'].some((t) => set.has(t))) return 'restaurant';
  if (['travel_agency', 'tour_agency', 'amusement_park', 'spa', 'night_club'].some((t) => set.has(t))) return 'experience';
  return 'attraction';
}

function prettyTag(t: string) {
  return t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapGooglePlace(p: any, destId: string, forcedType?: string) {
  const type = (forcedType as ReturnType<typeof inferType>) || inferType(p.types);
  const level = PRICE_LEVELS[p.priceLevel as string] ?? 2;
  const skipTags = new Set(['point_of_interest', 'establishment', 'food', 'store']);
  return {
    id: `g-${p.id}`,
    destId,
    type,
    name: p.displayName?.text ?? 'Unknown place',
    area: p.shortFormattedAddress ?? p.formattedAddress ?? '',
    lat: p.location?.latitude ?? 0,
    lng: p.location?.longitude ?? 0,
    rating: p.rating ?? 0,
    reviews: p.userRatingCount ?? 0,
    price: type === 'hotel' ? HOTEL_NIGHTLY_ESTIMATE[level] : level,
    tags: (p.types ?? [])
      .filter((t: string) => !skipTags.has(t))
      .slice(0, 3)
      .map(prettyTag),
    desc: p.editorialSummary?.text ?? p.formattedAddress ?? '',
    photo: p.photos?.[0]?.name
      ? `/api/places/photo?name=${encodeURIComponent(p.photos[0].name)}&w=800`
      : undefined,
  };
}

/* ---------------- Plugin ---------------- */

export function atlasApi(keys: Keys): Plugin {
  let anthropic: Anthropic | null = null;
  const getAnthropic = () => {
    if (!anthropic && keys.anthropic) anthropic = new Anthropic({ apiKey: keys.anthropic });
    return anthropic;
  };

  // Route outbound calls through a corporate/sandbox proxy when one is configured.
  const proxySetup = (async () => {
    if (process.env.HTTPS_PROXY || process.env.https_proxy) {
      try {
        const { setGlobalDispatcher, EnvHttpProxyAgent } = await import('undici');
        setGlobalDispatcher(new EnvHttpProxyAgent());
      } catch {
        // undici unavailable — direct connections only.
      }
    }
  })();

  const handler = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return next();
    await proxySetup;

    try {
      /* ---- feature discovery ---- */
      if (url.pathname === '/api/features') {
        return sendJson(res, 200, {
          agent: Boolean(keys.anthropic),
          places: Boolean(keys.googlePlaces),
        });
      }

      /* ---- travel agent (Claude) ---- */
      if (url.pathname === '/api/agent' && req.method === 'POST') {
        const client = getAnthropic();
        if (!client) return sendJson(res, 501, { error: 'agent_not_configured' });

        const body = JSON.parse(await readBody(req)) as AgentRequestBody;
        const history = (body.history ?? []).slice(-24);
        // The API requires the first message to be from the user.
        const firstUser = history.findIndex((m) => m.role === 'user');
        if (firstUser === -1) return sendJson(res, 400, { error: 'no_user_message' });

        const response = await client.messages.create({
          model: AGENT_MODEL,
          max_tokens: 1024,
          thinking: { type: 'adaptive' },
          output_config: { effort: 'low' },
          system: agentSystemPrompt(body),
          messages: history.slice(firstUser).map((m) => ({ role: m.role, content: m.text })),
        });

        const reply = response.content
          .filter((b): b is Anthropic.TextBlock => b.type === 'text')
          .map((b) => b.text)
          .join('\n')
          .trim();
        return sendJson(res, 200, { reply });
      }

      /* ---- live place search (Google Places) ---- */
      if (url.pathname === '/api/places/search') {
        if (!keys.googlePlaces) return sendJson(res, 501, { error: 'places_not_configured' });

        const q = url.searchParams.get('q') ?? '';
        const type = url.searchParams.get('type') ?? undefined;
        const destId = url.searchParams.get('destId') ?? '';
        const lat = Number(url.searchParams.get('lat'));
        const lng = Number(url.searchParams.get('lng'));

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const payload: any = { textQuery: q, maxResultCount: 12, languageCode: 'en' };
        if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
          payload.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 30000 } };
        }
        // Tighten relevance for unambiguous categories.
        if (type === 'hotel') payload.includedType = 'lodging';
        else if (type === 'restaurant') payload.includedType = 'restaurant';

        const gRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': keys.googlePlaces,
            'X-Goog-FieldMask': GOOGLE_FIELD_MASK,
          },
          body: JSON.stringify(payload),
        });
        if (!gRes.ok) {
          const detail = await gRes.text();
          console.error('[atlas-api] places search failed:', gRes.status, detail.slice(0, 300));
          return sendJson(res, 502, { error: 'places_upstream_error' });
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = (await gRes.json()) as any;
        const places = (data.places ?? []).map((p: unknown) => mapGooglePlace(p, destId, type));
        return sendJson(res, 200, { places });
      }

      /* ---- place photo proxy (keeps the key server-side) ---- */
      if (url.pathname === '/api/places/photo') {
        if (!keys.googlePlaces) return sendJson(res, 501, { error: 'places_not_configured' });
        const name = url.searchParams.get('name');
        const w = Math.min(1600, Math.max(200, Number(url.searchParams.get('w')) || 800));
        if (!name || !/^places\/[^/]+\/photos\/[^/]+$/.test(name)) {
          return sendJson(res, 400, { error: 'bad_photo_name' });
        }
        const pRes = await fetch(
          `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${w}&key=${keys.googlePlaces}`,
        );
        if (!pRes.ok) return sendJson(res, 502, { error: 'photo_upstream_error' });
        res.statusCode = 200;
        res.setHeader('Content-Type', pRes.headers.get('content-type') ?? 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.end(Buffer.from(await pRes.arrayBuffer()));
        return;
      }

      return sendJson(res, 404, { error: 'not_found' });
    } catch (err) {
      console.error('[atlas-api]', err);
      return sendJson(res, 500, { error: 'internal_error' });
    }
  };

  return {
    name: 'atlas-api',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}
