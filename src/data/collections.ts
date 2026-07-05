import type { Collection } from '../lib/types';

export const COLLECTIONS: Collection[] = [
  {
    id: 'mediterranean-summer',
    title: 'Mediterranean Summer',
    subtitle: 'Sun-bleached villages, long lunches and warm sea',
    art: ['#0ea5e9', '#fbbf24'], icon: 'sun',
    destIds: ['santorini', 'barcelona', 'lisbon', 'rome'],
  },
  {
    id: 'culinary-capitals',
    title: 'Culinary Capitals',
    subtitle: 'Cities you plan around reservations',
    art: ['#f43f5e', '#f97316'], icon: 'utensils',
    destIds: ['tokyo', 'paris', 'barcelona', 'new-york'],
  },
  {
    id: 'culture-immersion',
    title: 'Deep Culture',
    subtitle: 'Temples, medinas and living traditions',
    art: ['#8b5cf6', '#ec4899'], icon: 'landmark',
    destIds: ['kyoto', 'marrakech', 'rome', 'paris'],
  },
  {
    id: 'wild-nature',
    title: 'Into the Wild',
    subtitle: 'Volcanoes, oceans and big landscapes',
    art: ['#059669', '#0ea5e9'], icon: 'mountain',
    destIds: ['reykjavik', 'cape-town', 'bali'],
  },
  {
    id: 'island-time',
    title: 'Island Time',
    subtitle: 'Slow mornings and salt-water afternoons',
    art: ['#14b8a6', '#67e8f9'], icon: 'palmtree',
    destIds: ['bali', 'santorini'],
  },
];
