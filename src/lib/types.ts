export type PlaceType = 'hotel' | 'restaurant' | 'attraction' | 'experience';

export interface Destination {
  id: string;
  name: string;
  country: string;
  continent: string;
  lat: number;
  lng: number;
  tagline: string;
  desc: string;
  bestTime: string;
  /** Rough daily budget per person, USD */
  avgDaily: number;
  tags: string[];
  /** Gradient stops for generated cover art */
  art: [string, string];
  icon: string;
  popular?: boolean;
}

export interface Place {
  id: string;
  destId: string;
  type: PlaceType;
  name: string;
  area: string;
  lat: number;
  lng: number;
  rating: number;
  reviews: number;
  /** Hotels: USD per night. Others: price level 1–4. */
  price: number;
  tags: string[];
  desc: string;
  /** Photo URL for live (Google) places; catalog places use generated art. */
  photo?: string;
}

export interface Collection {
  id: string;
  title: string;
  subtitle: string;
  art: [string, string];
  icon: string;
  destIds: string[];
}

/* ---------------- Trips ---------------- */

export interface ItineraryStop {
  id: string;
  placeId?: string;
  /** For custom stops not tied to a catalog place */
  customName?: string;
  customType?: PlaceType | 'note' | 'transit';
  time?: string;
  notes?: string;
}

export interface ItineraryDay {
  id: string;
  date: string; // ISO yyyy-MM-dd
  stops: ItineraryStop[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Trip {
  id: string;
  name: string;
  destId: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  notes: string;
  days: ItineraryDay[];
  checklist: ChecklistItem[];
  createdAt: number;
}

/* ---------------- Messaging ---------------- */

export interface Contact {
  id: string;
  name: string;
  initials: string;
  color: string;
  status: string;
  isAgent?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text?: string;
  tripId?: string;
  placeId?: string;
  destId?: string;
  ts: number;
}

export interface Conversation {
  id: string;
  contactId: string;
  messages: ChatMessage[];
  unread: number;
}

/* ---------------- Bookings ---------------- */

export type BookingStatus = 'confirmed' | 'pending' | 'cancelled';

export interface Booking {
  id: string;
  placeId: string;
  tripId?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  total: number;
  status: BookingStatus;
  code: string;
  createdAt: number;
}

/* ---------------- User ---------------- */

export interface UserProfile {
  name: string;
  homeCity: string;
  avatarColor: string;
  interests: string[];
  pace: 'relaxed' | 'balanced' | 'packed';
  style: 'budget' | 'comfort' | 'luxury';
}
