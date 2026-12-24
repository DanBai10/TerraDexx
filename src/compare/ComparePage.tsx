import { useEffect, useMemo, useState } from 'react';
import { SPECIES } from '../../js/data/species.js';
import { BackBar, TopBar } from '../Frame';
import type { Animal } from '../types';
import { rememberWayBack } from '../wayBack';
import { Model } from './Drawing';
import { pairFrom, rows } from './numbers';
import { Picker } from './Picker';
import { Playground } from './Playground';

const ALL = [...(SPECIES as Animal[])].sort((a, b) => a.name.localeCompare(b.name));
const addressOf = ([a, b]: [Animal, Animal]) => `?a=${encodeURIComponent(a.id)}&b=${encodeURIComponent(b.id)}`;

function CopyLink() {
  const [said, setSaid] = useState('');
  useEffect(() => { if (!said) return; const wait = setTimeout(() => setSaid(''), 2500); return () => clearTimeout(wait); }, [said]);
  const copy = () => navigator.clipboard.writeText(location.href).then(() => setSaid('✓ Link copied'), () => setSaid('Copy it from the address bar'));
  return <button className="chip" onClick={copy}><span aria-live="polite">{said || '🔗 Copy link'}</span></button>;
}

export function ComparePage() {
  const [pair, setPair] = useState(() => pairFrom(location.search, ALL));
  const address = addressOf(pair), table = useMemo(() => rows(...pair), [pair]);

  // The address keeps the two animals, so a link or the back button opens them again.
  useEffect(() => {
    document.title = `${pair[0].name} and ${pair[1].name} — TerraDexx`;
    try { history.replaceState(null, '', address); } catch { /* the address is only a nicety */ }
  }, [address, pair]);

  // Picking the animal that is already on the other side swaps the two.
  const pick = (side: number, a: Animal) => setPair(([l, r]) => (side ? (a === l ? [r, l] : [l, a]) : a === r ? [r, l] : [a, r]));
  function move(side: number, by: number) {
    const rest = ALL.filter(a => a !== pair[1 - side]);
    pick(side, rest[(rest.indexOf(pair[side]) + by + rest.length) % rest.length]);
  }
  function surprise() {
    const rest = ALL.filter(a => !pair.includes(a)), take = () => rest.splice(Math.floor(Math.random() * rest.length), 1)[0];
    setPair([take(), take()]);
  }
  return (
    <>
      <TopBar><a className="chip dex-link" href="dex.html">My Dex</a></TopBar>
      <main className="compare">
        <div className="c-head">
          <div><h1>Compare animals</h1><p>Tap a name to search for an animal, and see how two of them differ.</p></div>
          <div className="c-tools">
            <button className="chip" onClick={() => setPair(([a, b]) => [b, a])}>⇄ Swap</button>
            <button className="chip" onClick={surprise}>🎲 Surprise me</button>
            <CopyLink />
          </div>
        </div>
        <div className="c-gadget">
          <div className="lights" aria-hidden="true"><i /><i /><i /></div>
          <div className="c-screens">
            {pair.map((a, side) => (
              <section className="c-screen" key={side} aria-label={side ? 'Second animal' : 'First animal'}>
                <Model key={a.id} animal={a} flip={side === 1} />
                <div className="c-nav">
                  <button aria-label="Previous animal" onClick={() => move(side, -1)}>◀</button>
                  <Picker label={side ? 'Second animal' : 'First animal'} animal={a} onPick={x => pick(side, x)} />
                  <button aria-label="Next animal" onClick={() => move(side, 1)}>▶</button>
                </div>
                <p><i>{a.sci}</i> <a href={`animal.html?id=${encodeURIComponent(a.id)}`} aria-label={`Open the page of the ${a.name}`} onClick={() => rememberWayBack(`./compare.html${address}`, 'Compare')}>Its page →</a></p>
              </section>
            ))}
          </div>
          <table className="c-table">
            <caption className="sr">The facts side by side. A star marks the higher number.</caption>
            <colgroup><col /><col className="c-mid" /><col /></colgroup>
            <thead className="sr"><tr><th scope="col">{pair[0].name}</th><th scope="col">Fact</th><th scope="col">{pair[1].name}</th></tr></thead>
            <tbody>
              {table.map(r => (
                <tr key={r.name}>
                  <td className={r.star === 'left' ? 'star' : undefined}>{r.left}{r.star === 'left' && <Star />}</td>
                  <th scope="row">{r.name}</th>
                  <td className={r.star === 'right' ? 'star' : undefined}>{r.star === 'right' && <Star />}{r.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="c-key">★ marks the higher number. Numbers are typical values, so two animals of the same kind can differ a lot.</p>
        </div>
        <h2>See the difference</h2>
        <Playground key={address} pair={pair} />
      </main>
      <BackBar />
    </>
  );
}
const Star = () => <span className="c-star" role="img" aria-label="higher">★</span>;
