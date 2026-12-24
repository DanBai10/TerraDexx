import { useSyncExternalStore } from 'react';
import { onProgress } from '../js/parts/progress.js';

// Draws the component again when the saved progress changes, also when another tab changed it.
let version = 0;
onProgress(() => { version += 1; });
const subscribe = (changed: () => void) => onProgress(changed);
export const useProgress = () => useSyncExternalStore(subscribe, () => version);
