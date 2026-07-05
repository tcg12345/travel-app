import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Booking } from '../lib/types';
import { uid } from '../lib/utils';

interface BookingState {
  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'code' | 'createdAt' | 'status'>) => Booking;
  cancelBooking: (id: string) => void;
}

function confirmationCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `ATL-${s}`;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      bookings: [],
      addBooking: (b) => {
        const booking: Booking = {
          ...b,
          id: uid('bkg'),
          code: confirmationCode(),
          status: 'confirmed',
          createdAt: Date.now(),
        };
        set((s) => ({ bookings: [booking, ...s.bookings] }));
        return booking;
      },
      cancelBooking: (id) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b)),
        })),
    }),
    { name: 'atlas-bookings' },
  ),
);
