import { useEffect, useRef, useState } from 'react';
import { calm } from '../../js/parts/ui.js';
import type { Animal } from '../types';
import { Drawing, paint } from './Drawing';
import { candles, compare, laneOf, sentence, tilt, weightSentence, yearsPerCandle } from './numbers';

const RACE = 3200; // ms, for the faster animal

function Race({ pair }: { pair: [Animal, Animal] }) {
  const result = compare(...pair, 'speed'), known = result.kind !== 'unknown';
  const [state, setState] = useState<'ready' | 'running' | 'done'>('ready');
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runners = [...track.current!.querySelectorAll('canvas')];
    const top = Math.max(...pair.map(a => a.bars.speed ?? 0)), start = performance.now(), widths = runners.map(cv => cv.offsetWidth);
    let next = 0;
    function step(now: number) {
      const done = state === 'done' || calm ? 1 : Math.max(0, Math.min(1, (now - start) / RACE));
      runners.forEach((cv, i) => {
        paint(cv, pair[i], { moving: done < 1, i: Math.floor((now - start) / 80) });
        cv.style.left = `calc((100% - 16px - ${widths[i]}px) * ${(done * pair[i].bars.speed!) / top})`;
      });
      if (done < 1) next = requestAnimationFrame(step); else if (state === 'running') setState('done');
    }
    if (state === 'ready') runners.forEach((cv, i) => { paint(cv, pair[i]); cv.style.left = '0'; });
    else step(start);
    return () => cancelAnimationFrame(next);
  }, [state, pair]);

  return (
    <section className="c-race">
      <h3>Who is faster?{known && <button className="go" disabled={state === 'running'} onClick={() => setState('running')}>{state === 'done' ? 'Again!' : 'Go!'}</button>}</h3>
      <div className="track" ref={track} aria-hidden="true">
        {pair.map(a => <div key={a.id} className={`lane ${laneOf(a)}`}><canvas /></div>)}
      </div>
      <p aria-live="polite">{!known || state === 'done' ? sentence(result, 'speed') : state === 'ready' ? 'Press Go to start the race.' : 'And they are off!'}
        {known && state === 'done' && laneOf(pair[0]) !== laneOf(pair[1]) && <small> One reaches its top speed {WHERE[laneOf(pair[0])]}, the other {WHERE[laneOf(pair[1])]}.</small>}</p>
    </section>
  );
}
const WHERE = { land: 'on land', water: 'in the water', sky: 'in the air' };

function Seesaw({ pair }: { pair: [Animal, Animal] }) {
  const result = compare(...pair, 'weight');
  const [angle, setAngle] = useState(0); // starts level, then tips over
  useEffect(() => { const wait = setTimeout(() => setAngle(tilt(result, pair[0])), 150); return () => clearTimeout(wait); }, [pair]);
  return (
    <section>
      <h3>Who is heavier?</h3>
      <div className={`saw${result.kind === 'unknown' ? ' unknown' : ''}`} aria-hidden="true">
        <div className="plank" style={{ transform: `rotate(${angle}deg)` }}><div><Drawing animal={pair[0]} /></div><div><Drawing animal={pair[1]} flip /></div></div>
        <div className="foot" />
      </div>
      <p>{weightSentence(result)}</p>
    </section>
  );
}

function Cakes({ pair }: { pair: [Animal, Animal] }) {
  const years = yearsPerCandle(...pair);
  return (
    <section>
      <h3>Who lives longer? <small>1 candle = {years === 1 ? '1 year' : `${years} years`}</small></h3>
      <div className="cakes" aria-hidden="true">
        {pair.map(a => (
          <div className="cake" key={a.id}><Drawing animal={a} /><div className="candles">{candles(a, years).map((part, i) => <i key={i} style={{ height: `${4 + 10 * part}px` }} />)}</div></div>
        ))}
      </div>
      <p>{sentence(compare(...pair, 'lifespan'), 'lifespan')}</p>
    </section>
  );
}

export const Playground = ({ pair }: { pair: [Animal, Animal] }) => (
  <div className="playground"><Race pair={pair} /><Seesaw pair={pair} /><Cakes pair={pair} /></div>
);
