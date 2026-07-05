import type { Place, Trip, UserProfile } from './types';
import { destById } from '../data/destinations';
import { fmtDateRange } from './utils';

/** Client for the Atlas API layer (server/atlasApi.ts). All calls fail soft. */

export interface Features {
  agent: boolean;
  places: boolean;
}

export async function fetchFeatures(): Promise<Features> {
  try {
    const res = await fetch('/api/features');
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as Features;
  } catch {
    return { agent: false, places: false };
  }
}

export interface AgentTurn {
  role: 'user' | 'assistant';
  text: string;
}

export async function askAgent(
  history: AgentTurn[],
  profile: UserProfile | null,
  trips: Trip[],
): Promise<string> {
  const tripSummaries = trips.map((t) => {
    const dest = destById(t.destId);
    const stops = t.days
      .map((d, i) => {
        const names = d.stops.map((s) => s.customName ?? s.placeId ?? '').filter(Boolean);
        return names.length ? `Day ${i + 1}: ${names.join(', ')}` : null;
      })
      .filter(Boolean)
      .join('; ');
    return `"${t.name}" — ${dest?.name ?? t.destId}, ${fmtDateRange(t.startDate, t.endDate)}, ${t.travelers} travelers, budget $${t.budget}${stops ? `. Itinerary: ${stops}` : ' (itinerary empty)'}`;
  });

  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      history,
      profile: profile ?? undefined,
      trips: tripSummaries,
    }),
  });
  if (!res.ok) throw new Error(`agent api ${res.status}`);
  const data = (await res.json()) as { reply?: string };
  if (!data.reply) throw new Error('empty reply');
  return data.reply;
}

export async function searchLivePlaces(params: {
  q: string;
  type?: string;
  destId?: string;
  lat?: number;
  lng?: number;
}): Promise<Place[]> {
  const search = new URLSearchParams({ q: params.q });
  if (params.type) search.set('type', params.type);
  if (params.destId) search.set('destId', params.destId);
  if (params.lat !== undefined) search.set('lat', String(params.lat));
  if (params.lng !== undefined) search.set('lng', String(params.lng));

  const res = await fetch(`/api/places/search?${search}`);
  if (!res.ok) throw new Error(`places api ${res.status}`);
  const data = (await res.json()) as { places?: Place[] };
  return data.places ?? [];
}
