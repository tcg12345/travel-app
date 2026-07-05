import type { Contact } from '../lib/types';

export const AGENT_CONTACT: Contact = {
  id: 'agent-mara',
  name: 'Mara Chen',
  initials: 'MC',
  color: '#8b5cf6',
  status: 'Your travel agent · Atlas Concierge',
  isAgent: true,
};

export const CONTACTS: Contact[] = [
  AGENT_CONTACT,
  { id: 'c-sofia', name: 'Sofia Reyes', initials: 'SR', color: '#f43f5e', status: 'Always up for a beach trip' },
  { id: 'c-james', name: 'James Park', initials: 'JP', color: '#0ea5e9', status: 'Foodie · 23 countries' },
  { id: 'c-nina', name: 'Nina Okafor', initials: 'NO', color: '#f97316', status: 'Weekend explorer' },
  { id: 'c-leo', name: 'Leo Martins', initials: 'LM', color: '#22c55e', status: 'Hiking & photography' },
];

export const contactById = (id: string) => CONTACTS.find((c) => c.id === id);

/** Casual friend replies, rotated per message. */
export const FRIEND_REPLIES = [
  'Ooh this looks amazing! 😍 When are you thinking of going?',
  'Okay I’m officially jealous. Count me in for the next one!',
  'I’ve heard incredible things about this place. Great pick!',
  'Adding this to my own wishlist right now 📌',
  'Love it!! Have you sorted flights yet?',
  'This itinerary is so well planned, teach me your ways 🙌',
  'Yes!! Also heard the food scene there is unreal.',
  'Wow. Booking my calendar block before you change your mind 😄',
];

/** Replies used when a trip/place is shared with a friend. */
export const FRIEND_SHARE_REPLIES = [
  'Just looked through the whole plan — it’s 🔥. Day 2 looks perfect.',
  'Okay this trip looks incredible. Can I crash it?',
  'Saved! Let’s compare notes this weekend.',
  'That hotel choice is elite. Great taste as always ✨',
];
