// Only for `npm run check`: compares every animal in the lists with types.ts. No page loads this file.
import { LAND } from '../js/animals.js';
import { HOME } from '../js/places.js';
import { SKY } from '../js/sky.js';
import { WATER } from '../js/water.js';
import type { Animal, Home } from './types';

// species.js adds the habitat and the home, and "Mammal" when an animal names no other group.
type Entry = Omit<Animal, 'hab' | 'home' | 'group'> & { group?: string };

LAND satisfies Entry[];
WATER satisfies Entry[];
SKY satisfies Entry[];
HOME satisfies Record<string, Omit<Home, 'areas'> & { areas: string }>; // written as one line of codes, split into a list by places.js
