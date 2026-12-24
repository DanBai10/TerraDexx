// Keeps the 3D smooth: a sharper picture on fast devices, a slightly softer one on slow devices, and heavy work in small pieces.

// Use once per renderer, then call the result every frame with the milliseconds since the last frame.
export function keepSmooth(renderer) {
  const best = Math.min(devicePixelRatio, 2);
  let ratio = best, frames = -40, sum = 0, before = 0, done = false; // the first frames are always slow, so they do not count
  const set = r => { ratio = r; renderer.setPixelRatio(r); };
  set(best);
  return ms => {
    if (done || ms > 200) return; // a hidden tab or a page that was busy says nothing about the 3D
    if (++frames <= 0) return;
    sum += ms;
    if (frames < 45) return;
    const mean = sum / frames;
    frames = -5; sum = 0;
    if (before && mean > before * 0.92) { set(best); done = true; return; } // softer did not help, so it was not the picture
    if (mean < 21 || ratio <= 0.75) { before = 0; return; }
    before = mean; set(Math.max(0.75, ratio * 0.8));
  };
}

// Waits for a quiet moment, so big jobs do not land in the middle of an animation.
export const quiet = (most = 250) => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: most }) : setTimeout(r, 16)));
