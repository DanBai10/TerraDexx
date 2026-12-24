import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { search } from '../../js/data/species.js';
import type { Animal } from '../types';
import { Drawing } from './Drawing';

// A search box that shows the chosen animal. The name lies on top of the box (.c-name), because a text box cannot break a long name into two lines.
// Works with the mouse, a finger, or only the keyboard (arrows, Enter, Escape).
export function Picker({ label, animal, onPick }: { label: string; animal: Animal; onPick: (a: Animal) => void }) {
  const [typed, setTyped] = useState<string | null>(null); // null = closed
  const [at, setAt] = useState(0);
  const id = useId(), list = useRef<HTMLUListElement>(null), input = useRef<HTMLInputElement>(null);
  const open = typed !== null;
  const found: Animal[] = open ? (typed.trim() ? search(typed) : [...search('')].sort((a, b) => a.name.localeCompare(b.name))) : [];

  useEffect(() => { list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }, [at, typed]);

  const show = () => { if (!open) { setTyped(''); setAt(0); input.current?.select(); } };
  const pick = (a: Animal) => { setTyped(null); onPick(a); };
  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) show(); else if (found.length) setAt((at + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length);
    } else if (e.key === 'Enter' && open && found[at]) { e.preventDefault(); pick(found[at]); }
    else if (e.key === 'Escape') setTyped(null);
  }
  return (
    <div className="c-picker">
      <div className="c-box">
        <input ref={input} className={open ? undefined : 'closed'} role="combobox" aria-label={label} aria-expanded={open} aria-controls={id} aria-autocomplete="list" aria-activedescendant={open && found[at] ? `${id}-${at}` : undefined}
          autoComplete="off" spellCheck={false} value={typed || (open ? '' : animal.name)} placeholder={animal.name}
          onClick={show} onKeyDown={onKey} onBlur={() => setTyped(null)} onChange={e => { setTyped(e.target.value); setAt(0); }} />
        {!open && <span className="c-name" aria-hidden="true">{animal.name}</span>}
      </div>
      {open && (
        // the mouse must not take the focus away, or the list closes before the click
        <ul className="c-list" id={id} role="listbox" aria-label={label} ref={list} onMouseDown={e => e.preventDefault()}>
          {found.map((a, i) => (
            <li key={a.id} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseMove={() => { if (i !== at) setAt(i); }} onClick={() => pick(a)}>
              <span className="mini"><Drawing animal={a} /></span>{a.name}
            </li>
          ))}
          {!found.length && <li className="none">No animal found. Try another name or a country.</li>}
        </ul>
      )}
    </div>
  );
}
