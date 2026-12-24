// Compare (compare.html): two animals side by side, as facts and as a race, a seesaw and birthday candles.
// ?a=lion&b=tiger opens on those two, so every comparison has its own link.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ComparePage } from './ComparePage';

createRoot(document.getElementById('root')!).render(<StrictMode><ComparePage /></StrictMode>);
