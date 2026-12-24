import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BackBar, TopBar } from '../Frame';
import { useProgress } from '../useProgress';
import type { Animal } from '../types';
import { ALL, choose, found, labelOf, listFor, message, nameOf, numberOf, placesWithAnimals, SHOWS, starred, type Show } from './collection';
import { Sprite } from './Pictures';
import { Badges, Screen } from './Screen';

export function DexPage() {
  const progress = useProgress();
  const [show, setShow] = useState<Show>('all');
  const [place, setPlace] = useState('');
  const [picked, setPicked] = useState(() => new URLSearchParams(location.search).get('id') ?? '');
  const gadget = useRef<HTMLDivElement>(null), screen = useRef<HTMLDivElement>(null), rows = useRef<HTMLDivElement>(null);

  const list = listFor(show, place), current = choose(list, picked), got = ALL.filter(found).length;

  // The address keeps the picked animal, so a link or the back button opens it again.
  useEffect(() => {
    if (!current) return;
    setPicked(current.id);
    try { history.replaceState(null, '', `?id=${encodeURIComponent(current.id)}`); } catch { /* the address is only a nicety */ }
  }, [current]);

  // A new list starts with the picked animal in view.
  useLayoutEffect(() => {
    const box = rows.current, b = box?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (box && b) box.scrollTop = b.offsetTop - (box.clientHeight - b.offsetHeight) / 2;
  }, [show, place, progress]);

  function pick(a: Animal) {
    setPicked(a.id);
    // on phones the screen sits above the list: bring it back into view
    if (screen.current!.getBoundingClientRect().top < 60) gadget.current!.scrollIntoView({ block: 'start' });
  }

  return (
    <>
      <TopBar>
        <a className="chip" href="compare.html">Compare</a>
        <span className="found" title="Quiz stars">★ {ALL.filter(starred).length}/{ALL.length}</span>
      </TopBar>
      <main className="dex">
        <div className="dex-head">
          <div>
            <h1>My Dex</h1>
            <p aria-live="polite">{message()}</p>
          </div>
          <div className="dex-count">
            <b>{got} of {ALL.length} found</b>
            <div className="meter" aria-hidden="true"><span style={{ width: `${(got / ALL.length) * 100}%` }} /></div>
          </div>
        </div>
        <div className="dex-tools">
          <div className="habs" role="group" aria-label="Which animals to show">
            {SHOWS.map(s => (
              <button key={s.id} className={`chip${s.id === show ? ' on' : ''}`} aria-pressed={s.id === show} onClick={() => setShow(s.id)}>{s.name} <small>{listFor(s.id, place).length}</small></button>
            ))}
          </div>
          <select aria-label="Where in the world" value={place} onChange={e => setPlace(e.target.value)}>
            <option value="">Everywhere</option>
            {placesWithAnimals().map(p => <option key={p.id} value={p.id}>{`${p.name} (${p.found}/${p.all})`}</option>)}
          </select>
        </div>
        {current ? (
          <div className="gadget" ref={gadget}>
            <div>
              <div className="lights" aria-hidden="true"><i /><i /><i /></div>
              <div className="screen" ref={screen} aria-live="polite"><Screen key={current.id} animal={current} /></div>
            </div>
            <div className="g-right">
              <div className="rows" ref={rows} role="group" aria-label="Animals">
                {list.map(a => (
                  <button key={a.id} className={found(a) ? 'is-found' : 'is-missing'} aria-label={labelOf(a)} aria-pressed={a === current} onClick={() => pick(a)}>
                    <span className="no">{numberOf(a)}</span>
                    <span className="mini"><Sprite animal={a} shadow="#4a6485" /></span>
                    <b>{nameOf(a)}</b>
                    <Badges animal={a} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="none">{show === 'missing' ? 'Nothing missing here. You found them all!' : 'Nothing found here yet. Try "All" and pick a shadow.'}</p>
        )}
      </main>
      <BackBar />
    </>
  );
}
