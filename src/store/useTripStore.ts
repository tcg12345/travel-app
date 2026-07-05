import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChecklistItem, ItineraryStop, Trip } from '../lib/types';
import { datesBetween, uid } from '../lib/utils';

const DEFAULT_CHECKLIST = [
  'Passport valid 6+ months',
  'Book flights',
  'Book accommodation',
  'Travel insurance',
  'Download offline maps',
  'Notify bank of travel',
];

interface TripState {
  trips: Trip[];
  createTrip: (input: {
    name: string;
    destId: string;
    startDate: string;
    endDate: string;
    travelers: number;
    budget: number;
  }) => Trip;
  updateTrip: (id: string, patch: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  addStop: (tripId: string, dayId: string, stop: Omit<ItineraryStop, 'id'>) => void;
  removeStop: (tripId: string, dayId: string, stopId: string) => void;
  moveStop: (tripId: string, dayId: string, stopId: string, dir: -1 | 1) => void;
  moveStopToDay: (tripId: string, fromDayId: string, toDayId: string, stopId: string) => void;
  updateStop: (tripId: string, dayId: string, stopId: string, patch: Partial<ItineraryStop>) => void;
  toggleChecklist: (tripId: string, itemId: string) => void;
  addChecklistItem: (tripId: string, text: string) => void;
  removeChecklistItem: (tripId: string, itemId: string) => void;
}

const mapTrip = (trips: Trip[], id: string, fn: (t: Trip) => Trip) =>
  trips.map((t) => (t.id === id ? fn(t) : t));

export const useTripStore = create<TripState>()(
  persist(
    (set) => ({
      trips: [],

      createTrip: (input) => {
        const trip: Trip = {
          id: uid('trip'),
          ...input,
          notes: '',
          days: datesBetween(input.startDate, input.endDate).map((date) => ({
            id: uid('day'),
            date,
            stops: [],
          })),
          checklist: DEFAULT_CHECKLIST.map((text): ChecklistItem => ({ id: uid('chk'), text, done: false })),
          createdAt: Date.now(),
        };
        set((s) => ({ trips: [trip, ...s.trips] }));
        return trip;
      },

      updateTrip: (id, patch) =>
        set((s) => ({
          trips: mapTrip(s.trips, id, (t) => {
            const next = { ...t, ...patch };
            // If dates changed, re-map days while keeping existing stops in order.
            if ((patch.startDate || patch.endDate) && !patch.days) {
              const dates = datesBetween(next.startDate, next.endDate);
              next.days = dates.map((date, i) => ({
                id: t.days[i]?.id ?? uid('day'),
                date,
                stops: t.days[i]?.stops ?? [],
              }));
              const orphaned = t.days.slice(dates.length).flatMap((d) => d.stops);
              if (orphaned.length && next.days.length) {
                const last = next.days[next.days.length - 1]!;
                last.stops = [...last.stops, ...orphaned];
              }
            }
            return next;
          }),
        })),

      deleteTrip: (id) => set((s) => ({ trips: s.trips.filter((t) => t.id !== id) })),

      addStop: (tripId, dayId, stop) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            days: t.days.map((d) =>
              d.id === dayId ? { ...d, stops: [...d.stops, { ...stop, id: uid('stop') }] } : d,
            ),
          })),
        })),

      removeStop: (tripId, dayId, stopId) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            days: t.days.map((d) =>
              d.id === dayId ? { ...d, stops: d.stops.filter((st) => st.id !== stopId) } : d,
            ),
          })),
        })),

      moveStop: (tripId, dayId, stopId, dir) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            days: t.days.map((d) => {
              if (d.id !== dayId) return d;
              const i = d.stops.findIndex((st) => st.id === stopId);
              const j = i + dir;
              if (i < 0 || j < 0 || j >= d.stops.length) return d;
              const stops = [...d.stops];
              [stops[i], stops[j]] = [stops[j]!, stops[i]!];
              return { ...d, stops };
            }),
          })),
        })),

      moveStopToDay: (tripId, fromDayId, toDayId, stopId) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => {
            const stop = t.days.find((d) => d.id === fromDayId)?.stops.find((st) => st.id === stopId);
            if (!stop) return t;
            return {
              ...t,
              days: t.days.map((d) => {
                if (d.id === fromDayId) return { ...d, stops: d.stops.filter((st) => st.id !== stopId) };
                if (d.id === toDayId) return { ...d, stops: [...d.stops, stop] };
                return d;
              }),
            };
          }),
        })),

      updateStop: (tripId, dayId, stopId, patch) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            days: t.days.map((d) =>
              d.id === dayId
                ? { ...d, stops: d.stops.map((st) => (st.id === stopId ? { ...st, ...patch } : st)) }
                : d,
            ),
          })),
        })),

      toggleChecklist: (tripId, itemId) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            checklist: t.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
          })),
        })),

      addChecklistItem: (tripId, text) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            checklist: [...t.checklist, { id: uid('chk'), text, done: false }],
          })),
        })),

      removeChecklistItem: (tripId, itemId) =>
        set((s) => ({
          trips: mapTrip(s.trips, tripId, (t) => ({
            ...t,
            checklist: t.checklist.filter((c) => c.id !== itemId),
          })),
        })),
    }),
    { name: 'atlas-trips' },
  ),
);
