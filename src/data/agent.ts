import { DESTINATIONS, destById } from './destinations';
import { placesFor } from './places';
import type { Trip, UserProfile } from '../lib/types';
import { fmtDateRange, tripLengthDays } from '../lib/utils';

interface AgentContext {
  user: UserProfile | null;
  trips: Trip[];
}

/**
 * Rule-based concierge. In production this would call a real assistant API —
 * the interface (async reply generation) is designed so that swap is trivial.
 */
export function agentReply(raw: string, ctx: AgentContext): string[] {
  const text = raw.toLowerCase();
  const name = ctx.user?.name?.split(' ')[0];
  const nextTrip = [...ctx.trips].sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

  const mentioned = DESTINATIONS.find(
    (d) => text.includes(d.name.toLowerCase()) || text.includes(d.id.replace('-', ' ')),
  );

  if (/^(hi|hey|hello|yo|good (morning|afternoon|evening))\b/.test(text)) {
    return [
      `Hi${name ? ` ${name}` : ''}! 👋 Great to hear from you.`,
      nextTrip
        ? `I can see your ${destById(nextTrip.destId)?.name ?? ''} trip (${fmtDateRange(nextTrip.startDate, nextTrip.endDate)}) on file. Want me to look at flights, hotels, or day-by-day planning for it?`
        : 'Are we dreaming up a new trip today? Tell me a vibe — beach, culture, food, adventure — and a rough month, and I’ll shortlist destinations.',
    ];
  }

  if (text.includes('flight')) {
    const dest = mentioned ?? (nextTrip ? destById(nextTrip.destId) : undefined);
    return [
      dest
        ? `On flights to ${dest.name}: for the best fares I’d book 6–10 weeks out and fly Tuesday or Wednesday. I’m seeing typical round-trips in the mid-range for that route right now.`
        : 'Happy to look at flights. Which destination and rough dates are we working with?',
      'I can hold two options for 24 hours once you confirm dates — just say the word and I’ll send them over for approval. ✈️',
    ];
  }

  if (text.includes('hotel') || text.includes('stay') || text.includes('accommodation') || text.includes('riad') || text.includes('resort')) {
    const dest = mentioned ?? (nextTrip ? destById(nextTrip.destId) : undefined);
    if (dest) {
      const hotels = placesFor(dest.id, 'hotel').slice(0, 3);
      return [
        `For ${dest.name} I’d shortlist: ${hotels.map((h) => `**${h.name}** (${h.area}, ~$${h.price}/night)`).join(', ')}.`,
        `Given your ${ctx.user?.style ?? 'comfort'} style, ${hotels[0] ? `**${hotels[0].name}**` : 'the first one'} is my pick — want me to request a quote or check dates? You can also book it directly from its page in Explore.`,
      ];
    }
    return ['Tell me which city and your dates, and I’ll shortlist three stays across price points with my honest take on each.'];
  }

  if (text.includes('book') || text.includes('reserve') || text.includes('reservation')) {
    return [
      'Consider it started. 📝 For hotels and experiences you can book instantly from any listing in Explore — I’ll get an alert and double-check the confirmation on my side.',
      'For anything that needs a human touch (special requests, upgrades, tricky connections), reply here with the details and I’ll handle it within a few hours.',
    ];
  }

  if (text.includes('budget') || text.includes('cost') || text.includes('cheap') || text.includes('expensive') || text.includes('price')) {
    const dest = mentioned ?? (nextTrip ? destById(nextTrip.destId) : undefined);
    return [
      dest
        ? `${dest.name} typically runs about $${dest.avgDaily}/day per person for a ${ctx.user?.style ?? 'comfort'}-style trip — that covers stay, food and activities, excluding flights.`
        : 'A useful rule of thumb: Southeast Asia $60–120/day, Southern Europe $130–220/day, big US/Japan cities $180–300/day per person, excluding flights.',
      'If you set a budget on the trip itself, I’ll flag when the itinerary starts drifting past it.',
    ];
  }

  if (text.includes('itinerary') || text.includes('plan') || text.includes('schedule') || text.includes('days')) {
    if (nextTrip) {
      const d = destById(nextTrip.destId);
      const len = tripLengthDays(nextTrip.startDate, nextTrip.endDate);
      return [
        `For your ${len}-day ${d?.name ?? ''} trip, my rule: one anchor sight per day, one neighborhood to wander, one meal worth booking — and keep afternoons loose.`,
        `Open the trip and tap “Add stop” on any day; everything in Explore can be dropped straight into your itinerary. Share it with me when you have a draft and I’ll flag anything over-packed. 🗓️`,
      ];
    }
    return ['Create the trip first (Trips → New trip) and I’ll help you shape the days. My golden rule: one anchor per day, and never two museums back-to-back.'];
  }

  if (text.includes('weather') || text.includes('when') || text.includes('best time') || text.includes('season')) {
    const dest = mentioned ?? (nextTrip ? destById(nextTrip.destId) : undefined);
    return [
      dest
        ? `Best window for ${dest.name}: **${dest.bestTime}**. Shoulder weeks on either side get you the same weather with fewer crowds and better rates.`
        : 'Tell me the destination and I’ll give you the ideal window — as a rule, shoulder season beats peak almost everywhere.',
    ];
  }

  if (text.includes('recommend') || text.includes('suggest') || text.includes('where') || text.includes('idea')) {
    const interests = ctx.user?.interests ?? [];
    const scored = DESTINATIONS.map((d) => ({ d, s: d.tags.filter((t) => interests.includes(t)).length }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((x) => x.d);
    return [
      interests.length
        ? `Based on your interests (${interests.slice(0, 3).join(', ')}), I’d look at **${scored.map((d) => d.name).join('**, **')}** first.`
        : `Crowd-pleasers I’m loving right now: **Lisbon**, **Kyoto** and **Cape Town** — great value, incredible food, very walkable.`,
      'Want me to sketch a 5-day outline for any of them? Just name one.',
    ];
  }

  if (mentioned) {
    const tops = placesFor(mentioned.id).filter((p) => p.type !== 'hotel').slice(0, 3);
    return [
      `${mentioned.name} — excellent instinct. ${mentioned.tagline.toLowerCase().replace(/^./, (c) => c.toUpperCase())}.`,
      `Don’t miss ${tops.map((t) => `**${t.name}**`).join(', ')}. Best time to go: ${mentioned.bestTime}. Want a draft itinerary or hotel shortlist?`,
    ];
  }

  if (text.includes('thank')) {
    return [`Anytime${name ? `, ${name}` : ''}! That’s what I’m here for. 🧭 Ping me whenever the next idea strikes.`];
  }

  if (text.includes('cancel') || text.includes('refund') || text.includes('change')) {
    return [
      'No problem — changes happen. Anything booked through Atlas can be viewed under Bookings; most rates are flexible until 48h before.',
      'Tell me the booking code (it starts with ATL-) and what you’d like to change, and I’ll take care of the rest.',
    ];
  }

  return [
    'Got it — let me look into that for you.',
    'While I do: if it helps, I can shortlist destinations, sketch itineraries day-by-day, compare hotels, or watch fares for your dates. What would move your planning forward fastest?',
  ];
}

export const AGENT_WELCOME = (userName?: string) => [
  `Hi${userName ? ` ${userName}` : ''}, I’m Mara — your dedicated Atlas travel agent. 🌍`,
  'I can shortlist destinations, build day-by-day itineraries, compare hotels and handle bookings or changes for you. Think of me as the human layer behind the app.',
  'What are we planning first?',
];

export const AGENT_QUICK_PROMPTS = [
  'Where should I go next?',
  'Find me a hotel',
  'Help me plan my itinerary',
  'What’s the best time to visit Kyoto?',
  'How much would a week in Bali cost?',
];
