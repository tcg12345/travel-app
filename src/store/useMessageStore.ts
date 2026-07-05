import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChatMessage, Conversation } from '../lib/types';
import { uid } from '../lib/utils';
import { AGENT_CONTACT, CONTACTS, FRIEND_REPLIES, FRIEND_SHARE_REPLIES, contactById } from '../data/contacts';
import { agentReply, AGENT_WELCOME } from '../data/agent';
import { useAppStore } from './useAppStore';
import { useTripStore } from './useTripStore';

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

        // Simulate the other side responding.
        const isShare = Boolean(msg.tripId || msg.placeId || msg.destId);
        let replies: string[];
        if (contact?.isAgent) {
          const { user } = useAppStore.getState();
          const { trips } = useTripStore.getState();
          replies = isShare
            ? [
                'Thanks for sharing — reviewing it now. 👀',
                'This looks well balanced overall. I’d pre-book anything marked “book ahead” and keep one afternoon free as a buffer. Want me to price out the hotels on it?',
              ]
            : agentReply(msg.text ?? '', { user, trips });
        } else {
          const n = get().replyCounter;
          set({ replyCounter: n + 1 });
          replies = isShare
            ? [FRIEND_SHARE_REPLIES[n % FRIEND_SHARE_REPLIES.length]!]
            : [FRIEND_REPLIES[n % FRIEND_REPLIES.length]!];
        }

        replies.forEach((text, i) => {
          setTimeout(() => {
            const theirs: ChatMessage = { id: uid('msg'), sender: 'them', text, ts: Date.now() };
            set((s) => ({ conversations: pushMessages(s.conversations, conv.id, [theirs], true) }));
          }, 1400 + i * 1800 + Math.random() * 600);
        });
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
