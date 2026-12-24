// What an animal must have. TypeScript compares every animal in js/ with this list, so a missing weight is found before the site runs.
export type Habitat = 'land' | 'water' | 'sky';

export interface Stats {
  weight: string;
  length: string;
  speed: string;
  lifespan: string;
  diet: string;
}

// Rough numbers for sorting and comparing. Left out when nobody knows.
export interface Bars {
  speed?: number; // km/h
  weight?: number; // kg
  lifespan?: number; // years
}

export interface Home {
  lat: number;
  lon: number;
  where: string;
  places: string[]; // continents and oceans
  areas: string[]; // country codes and sea ids
}

export interface Animal {
  id: string;
  name: string;
  sci: string;
  group: string;
  hab: Habitat;
  status: string;
  statusCode: string;
  tagline: string;
  about: string;
  eats: string;
  habitat: string;
  facts: string[];
  stats: Stats;
  bars: Bars;
  home: Home;
}

export interface Photo {
  thumb: string;
  page: string;
  credit: string;
}
