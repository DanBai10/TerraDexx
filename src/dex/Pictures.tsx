import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { frame } from '../../js/data/animals.js';
import { snapshot } from '../../js/world/lowpoly.js';
import { calm } from '../../js/parts/ui.js';
import { mainPhoto } from '../../js/parts/wiki.js';
import type { Animal, Photo } from '../types';
import { found, isNew } from './collection';

// The animal's pixel drawing, or only its shadow while it is not found.
export function Sprite({ animal, shadow }: { animal: Animal; shadow: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const got = found(animal);
  useEffect(() => {
    const cv = canvas.current!, c = cv.getContext('2d')!, f = frame(animal);
    cv.width = f.width; cv.height = f.height; // this also clears it
    c.drawImage(f, 0, 0);
    if (got) return;
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = shadow;
    c.fillRect(0, 0, cv.width, cv.height);
  }, [animal, got, shadow]);
  return <canvas ref={canvas} />;
}

// The 3D picture. The pixel drawing stands in while it is being made.
export function ModelPicture({ animal }: { animal: Animal }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let gone = false;
    snapshot(animal.id, { size: 320 }).then((url: string) => { if (!gone) setSrc(url); }).catch(() => { /* keep the drawing */ });
    return () => { gone = true; };
  }, [animal.id]);
  const look = ['pic', !found(animal) && 'dark', isNew(animal) && !calm && 'fills-in'].filter(Boolean).join(' ');
  return <div className={look}>{src ? <img src={src} alt="" /> : <Sprite animal={animal} shadow="#050d18" />}</div>;
}

// undefined = still loading, null = there is no photo to show
export function usePhoto(animal: Animal, wanted: boolean) {
  const [photo, setPhoto] = useState<Photo | null>();
  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    mainPhoto(animal).then((p: Photo) => { if (!gone) setPhoto(p); }).catch(() => { if (!gone) setPhoto(null); });
    return () => { gone = true; };
  }, [animal, wanted]);
  return [photo, setPhoto] as const;
}

// The real photo, whole, on a blurred copy of itself.
export function RealPhoto({ animal, photo, onBroken }: { animal: Animal; photo?: Photo; onBroken: () => void }) {
  const [ready, setReady] = useState(false);
  const blurred = ready && photo ? { '--photo': `url("${photo.thumb}")` } as CSSProperties : undefined;
  return (
    <div className={`pic shot${ready ? ' has-photo' : ''}`} style={blurred}>
      {photo && <img src={photo.thumb} alt={`Photo: ${animal.name}`} hidden={!ready} onLoad={() => setReady(true)} onError={onBroken} />}
    </div>
  );
}
