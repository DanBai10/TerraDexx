// My Dex (dex.html): the collection, shown as an explorer's gadget with a screen and a numbered list.
// Every animal starts as a pixel shadow and fills in once its photo was revealed. ?id=wolf opens on that animal.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DexPage } from './DexPage';

createRoot(document.getElementById('root')!).render(<StrictMode><DexPage /></StrictMode>);
