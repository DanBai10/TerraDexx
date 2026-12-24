import { useEffect, useRef, useState } from 'react';
import { frame } from '../../js/data/animals.js';
import { snapshot } from '../../js/world/lowpoly.js';
import type { Animal } from '../types';

export interface Pose { moving?: boolean; i?: number }
// Draws one moment of an animal without the empty space around it. One row stays free, because walking animals bob up and down.
export function paint(cv: HTMLCanvasElement, animal: Animal, pose: Pose = {}) {
  const f = frame(animal, pose), { x0, y0, w, h } = frame(animal).bounds;
  cv.width = w; cv.height = h + 1; // this also clears it
  cv.getContext('2d')!.drawImage(f, -x0, 1 - y0);
}

export function Drawing({ animal, flip = false }: { animal: Animal; flip?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => paint(canvas.current!, animal), [animal]);
  return <canvas ref={canvas} className={flip ? 'flip' : undefined} />;
}

// The 3D picture. The pixel drawing stands in while it is being made. The right animal looks to the left, so the two face each other.
export function Model({ animal, flip }: { animal: Animal; flip: boolean }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let gone = false;
    snapshot(animal.id, { size: 320 }).then((url: string) => { if (!gone) setSrc(url); }).catch(() => { /* keep the drawing */ });
    return () => { gone = true; };
  }, [animal.id]);
  return <div className="c-pic">{src ? <img src={src} alt="" className={flip ? 'flip' : undefined} /> : <Drawing animal={animal} flip={flip} />}</div>;
}
