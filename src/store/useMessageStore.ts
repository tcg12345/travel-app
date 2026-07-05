import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChatMessage, Conversation } from '../lib/types';
import { fmtDateRange, uid } from '../lib/utils';
import { AGENT_CONTACT, CONTACTS, FRIEND_REPLIES, FRIEND_SHARE_REPLIES, contactById } from '../data/contacts';
import { agentReply, AGENT_WELCOME } from '../data/agent';
import { askAgent, type AgentTurn } from '../lib/api';
import { destById } from '../data/destinations';
import { placeById } from '../data/places';
import { useAppStore } from './useAppStore';
import { useTripStore } from './useTripStore';
import { useFeaturesStore } from './useFeaturesStore';

/** Render any message (including shares) as text for the AI agent's context. */
function messageAsText(m: ChatMessage): string {
  if (m.text) return m.text;
  if (m.tripId) {
    const trip = useTripStore.getState().trips.find((t) => t.id === m.tripId);
    if (!trip) return '[Shared a trip that no longer exists]';
    const dest = destById(trip.destId);
    const days = trip.days
      .map((d, i) => {
        const names = d.stops
          .map((s) => s.customName ?? (s.placeId ? placeById(s.placeId)?.name : ''))
          .filter(Boolean);
        return names.length ? `Day ${i + 1}: ${names.join(', ')}` : `Day ${i + 1}: (free)`;
      })
      .join('; ');
    return `[Shared my trip "${trip.name}" — ${dest?.name}, ${fmtDateRange(trip.startDate, trip.endDate)}, ${trip.travelers} travelers, budget $${trip.budget}. Itinerary: ${days}. Please review it.]`;
  }
  if (m.placeId) {
    const p = placeById(m.placeId);
    return p ? `[Shared a place: ${p.name} (${p.type}) in ${p.area}]` : '[Shared a place]';
  }
  if (m.destId) {
    const d = destById(m.destId);
    return d ? `[Shared a destination: ${d.name}, ${d.country}]` : '[Shared a destination]';
  }
  return '';
}

interface MessageState {
  conversations: Conversation[];
  replyCounter: number;
  ensureSeeded: () => void;
  conversationWith: (contactId: string) => Conversation;
  sendMessage: (contactId: string, msg: Omit<ChatMessage, 'id' | 'ts' | 'sender'>) => void;
  markRead: (conversationId: string) => void;
  totalUnread: () => number;
}

function pushMessages(convs: Conversation[], convId: string, msgs: ChatMessage[], incrementUnread: boolean) {
  return convs.map((c) =>
    c.id === convId
      ? { ...c, messages: [...c.messages, ...msgs], unread: incrementUnread ? c.unread + msgs.length : c.unread }
      : c,
  );
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set, get) => ({
      conversations: [],
      replyCounter: 0,

      ensureSeeded: () => {
        if (get().conversations.length > 0) return;
        const userName = useAppStore.getState().user?.name?.split(' ')[0];
        const now = Date.now();
        const seeded: Conversation[] = [
          {
            id: uid('conv'),
            contactId: AGENT_CONTACT.id,
            unread: 1,
            messages: AGENT_WELCOME(userName).map((text, i) => ({
              id: uid('msg'), sender: 'them' as const, text, ts: now - 60000 + i * 1000,
            })),
          },
          {
            id: uid('conv'),
            contactId: 'c-sofia',
            unread: 1,
            messages: [
              { id: uid('msg'), sender: 'them', text: 'Hey! Are we still doing that spring trip? ✈️', ts: now - 3600_000 * 26 },
              { id: uid('msg'), sender: 'them', text: 'Plan something in Atlas and share it with me — I want to see the itinerary!', ts: now - 3600_000 * 25 },
            ],
          },
          {
            id: uid('conv'),
            contactId: 'c-james',
            unread: 0,
            messages: [
              { id: uid('msg'), sender: 'them', text: 'That ramen place in Tokyo I mentioned is Ichiran — it’s in the Explore tab 🍜', ts: now - 3600_000 * 50 },
            ],
          },
        ];
        set({ conversations: seeded });
      },

      conversationWith: (contactId) => {
        const existing = get().conversations.find((c) => c.contactId === contactId);
        if (existing) return existing;
        const conv: Conversation = { id: uid('conv'), contactId, messages: [], unread: 0 };
        set((s) => ({ conversations: [conv, ...s.conversations] }));
        return conv;
      },

      sendMessage: (contactId, msg) => {
        const conv = get().conversationWith(contactId);
        const contact = contactById(contactId);
        const mine: ChatMessage = { ...msg, id: uid('msg'), sender: 'me', ts: Date.now() };
        set((s) => ({ conversations: pushMessages(s.conversations, conv.id, [mine], false) }));

        const pushReplies = (replies: string[], baseDelay = 1400) => {
          replies.forEach((text, i) => {
            setTimeout(() => {
              const theirs: ChatMessage = { id: uid('msg'), sender: 'them', text, ts: Date.now() };
              set((s) => ({ conversations: pushMessages(s.conversations, conv.id, [theirs], true) }));
            }, baseDelay + i * 1800 + Math.random() * 600);
          });
        };

        const isShare = Boolean(msg.tripId || msg.placeId || msg.destId);

        if (contact?.isAgent) {
          const { user } = useAppStore.getState();
          const { trips } = useTripStore.getState();

          if (useFeaturesStore.getState().agent) {
            // Real AI agent via the Claude API (server-side key).
            const current = get().conversations.find((c) => c.id === conv.id);
            const history: AgentTurn[] = (current?.messages ?? [mine])
              .map((m) => ({
                role: m.sender === 'me' ? ('user' as const) : ('assistant' as const),
                text: messageAsText(m),
              }))
              .filter((t) => t.text);
            askAgent(history, user, trips)
              .then((reply) => {
                const parts = reply.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).slice(0, 3);
                pushReplies(parts.length ? parts : [reply], 300);
              })
              .catch(() => {
                // API unavailable — fall back to the built-in concierge.
                pushReplies(agentReply(msg.text ?? 'hello', { user, trips }));
              });
            return;
          }

          pushReplies(
            isShare
              ? [
                  'Thanks for sharing — reviewing it now. 👀',
                  'This looks well balanced overall. I’d pre-book anything marked “book ahead” and keep one afternoon free as a buffer. Want me to price out the hotels on it?',
                ]
              : agentReply(msg.text ?? '', { user, trips }),
          );
          return;
        }

        const n = get().replyCounter;
        set({ replyCounter: n + 1 });
        pushReplies(
          isShare
            ? [FRIEND_SHARE_REPLIES[n % FRIEND_SHARE_REPLIES.length]!]
            : [FRIEND_REPLIES[n % FRIEND_REPLIES.length]!],
        );
      },

      markRead: (conversationId) =>
        set((s) => ({
          conversations: s.conversations.map((c) => (c.id === conversationId ? { ...c, unread: 0 } : c)),
        })),

      totalUnread: () => get().conversations.reduce((n, c) => n + c.unread, 0),
    }),
    { name: 'atlas-messages', partialize: (s) => ({ conversations: s.conversations, replyCounter: s.replyCounter }) },
  ),
);

export { CONTACTS };
