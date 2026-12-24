// Where things are: the continents, oceans and sky you can visit, and where each animal lives.

// Pin spot on the globe (one point inside the animal's range), the continents or oceans it lives in, and its areas:
// country codes (KE = Kenya) and sea area ids from areas.js. Countries are where it lives in the wild (for the llama: its homeland).
export const HOME = {
  lion: { lat: -3, lon: 34, places: ['africa'], areas: 'AO BJ BW BF CM CF TD CD ET KE MW MZ NA NE NG RW SN SO ZA SS SD SZ TZ UG ZM ZW IN', where: 'Africa (and a few in India)' },
  elephant: { lat: -20, lon: 22, places: ['africa'], areas: 'AO BJ BW BF CM CF TD CD CI ER ET GH KE MW ML MZ NA NE NG RW SO ZA SS SZ TZ TG UG ZM ZW', where: 'Sub-Saharan Africa' },
  giraffe: { lat: 4, lon: 37, places: ['africa'], areas: 'AO BW CM CF TD CD ET KE MZ NA NE SO ZA SS SZ TZ UG ZM ZW', where: 'East & Southern Africa' },
  zebra: { lat: -12, lon: 31, places: ['africa'], areas: 'BW CD ET KE MW MZ NA RW ZA SS SZ TZ UG ZM ZW', where: 'East & Southern Africa' },
  fox: { lat: 50, lon: 8, places: ['europe', 'asia', 'namerica'], areas: 'AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IE IT XK LV LI LT LU MD ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB MA DZ TN LY EG SD TR SY LB IL PS JO IQ IR SA YE OM AE QA KW GE AM AZ KZ UZ TM KG TJ AF PK IN NP BT MN CN KP KR JP US CA', where: 'Europe, Asia & North America' },
  panda: { lat: 31, lon: 104, places: ['asia'], areas: 'CN', where: 'Central China' },
  kangaroo: { lat: -25, lon: 134, places: ['australia'], areas: 'AU', where: 'Australia' },
  wolf: { lat: 60, lon: -110, places: ['namerica', 'europe', 'asia'], areas: 'US CA GL MX RU CN MN KP KZ KG TJ TM UZ AF PK IN NP BT IR IQ SY JO IL SA YE OM TR GE AM AZ AL AT BY BE BA BG HR CZ DK EE FI FR DE GR HU IT XK LV LT LU MD ME NL MK NO PL PT RO RS SK SI ES SE CH UA', where: 'North America, Europe & Asia' },
  jaguar: { lat: -8, lon: -60, places: ['samerica', 'namerica'], areas: 'MX BZ GT HN NI CR PA CO VE GY SR GF BR EC PE BO PY AR', where: 'Central & South America' },
  sloth: { lat: -3, lon: -66, places: ['samerica', 'namerica'], areas: 'HN NI CR PA CO VE EC PE BO BR', where: 'Central & South America' },
  llama: { lat: -15, lon: -70, places: ['samerica'], areas: 'PE BO CL AR EC', where: 'The Andes, South America' },
  gorilla: { lat: 1, lon: 14, places: ['africa'], areas: 'CM CF CG GA GQ AO NG', where: 'West-central Africa' },
  lemur: { lat: -23, lon: 45, places: ['africa'], areas: 'MG', where: 'Madagascar' },
  orangutan: { lat: 0, lon: 113, places: ['asia'], areas: 'ID MY', where: 'Borneo, Southeast Asia' },
  penguin: { lat: -76, lon: 25, places: ['antarctica'], areas: 'AQ', where: 'Antarctica' },
  dolphin: { lat: 28, lon: -45, places: ['atlantic', 'pacific', 'indian'], areas: 'northatlantic caribbean mediterranean southatlantic northpacific tropicalpacific southpacific coralsea indian', where: 'Warm and mild seas worldwide' },
  eagle: { lat: 56, lon: -128, places: ['namerica'], areas: 'US CA MX', where: 'North America' },
  philippineeagle: { lat: 8.1, lon: 124.9, places: ['asia'], areas: 'PH', where: 'The Philippines' },
  tiger: { lat: 22.3, lon: 80.6, places: ['asia'], areas: 'IN NP BT BD MM TH MY ID CN RU', where: 'South & Southeast Asia, China and Russia' },
  polarbear: { lat: 75, lon: -94.5, places: ['namerica', 'europe', 'asia'], areas: 'CA GL NO RU US', where: 'Around the Arctic Ocean' },
  seaturtle: { lat: -11.5, lon: 144.6, places: ['pacific', 'atlantic', 'indian'], areas: 'tropicalpacific northpacific southpacific coralsea northatlantic caribbean mediterranean southatlantic indian', where: 'Warm seas around the world' },
  clownfish: { lat: 6.5, lon: 104, places: ['pacific', 'indian'], areas: 'tropicalpacific indian', where: 'Reefs of Southeast Asia and north-west Australia' },
  shark: { lat: 29, lon: -119, places: ['pacific', 'atlantic', 'indian'], areas: 'northpacific southpacific northatlantic southatlantic mediterranean indian', where: 'Cool and mild seas worldwide' },
  humpback: { lat: 22.5, lon: -157.5, places: ['pacific', 'atlantic', 'indian', 'arctic', 'southern'], areas: 'northpacific tropicalpacific southpacific coralsea northatlantic caribbean southatlantic indian arctic southern', where: 'All the big oceans' },
  octopus: { lat: 40.5, lon: 1.2, places: ['atlantic'], areas: 'mediterranean northatlantic', where: 'Mediterranean Sea and north-east Atlantic' },
  barnowl: { lat: 52.6, lon: 0.2, places: ['europe', 'africa', 'asia'], areas: 'AL AT BY BE BA BG HR CZ DK FR DE GR HU IE IT XK LT LU MK MD ME NL PL PT RO RU RS SK SI ES CH UA GB TR CY GE AZ BH IR IQ IL JO KW LB OM PS QA SA SY AE YE DZ AO BJ BW BF BI CM CV CF TD KM CG CD CI EG GQ ER ET GA GM GH GN GW KE LS LR LY MG MW ML MR MA MZ NA NE NG RW ST SN SL SO ZA SS SD SZ TZ TG TN UG EH ZM ZW', where: 'Europe, Africa and south-west Asia' },
  macaw: { lat: -12.8, lon: -69.3, places: ['samerica', 'namerica'], areas: 'MX BZ GT HN NI CR PA CO VE GY SR GF EC PE BO BR', where: 'Central & South America' },
  hummingbird: { lat: 35.6, lon: -83.5, places: ['namerica'], areas: 'US CA MX GT BZ SV HN NI CR PA', where: 'North & Central America' },
};
for (const h of Object.values(HOME)) h.areas = h.areas.split(' ');

// lat/lon is where the camera lands and where the bubble floats; coast is a point in the sea next to it.
export const PLACES = [
  { id: 'africa', name: 'Africa', lat: 2, lon: 22, coast: { lat: -10, lon: 0 } },
  { id: 'europe', name: 'Europe', lat: 50, lon: 15, coast: { lat: 44, lon: -16 } },
  { id: 'asia', name: 'Asia', lat: 38, lon: 95, coast: { lat: 20, lon: 136 } },
  { id: 'namerica', name: 'North America', lat: 45, lon: -100, coast: { lat: 34, lon: -66 } },
  { id: 'samerica', name: 'South America', lat: -15, lon: -60, coast: { lat: -22, lon: -28 } },
  { id: 'australia', name: 'Australia', lat: -25, lon: 134, coast: { lat: -32, lon: 162 } },
];
export const SEAS = [
  { id: 'atlantic', name: 'Atlantic Ocean', lat: 27, lon: -45 },
  { id: 'pacific', name: 'Pacific Ocean', lat: 5, lon: -155 },
  { id: 'indian', name: 'Indian Ocean', lat: -18, lon: 78 },
  { id: 'arctic', name: 'Arctic Ocean', lat: 78, lon: 0 },
  { id: 'southern', name: 'Southern Ocean', lat: -58, lon: 30 },
];
// Tappable, but with no bubble until an animal lives there.
const ANTARCTICA = { id: 'antarctica', name: 'Antarctica', lat: -80, lon: 20, coast: { lat: -62, lon: 20 } };
export const findPlace = id => [...PLACES, ...SEAS, ANTARCTICA].find(p => p.id === id);
