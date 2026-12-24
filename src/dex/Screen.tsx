import type { Animal } from '../types';
import { rememberWayBack } from '../wayBack';
import { found, hintOf, isNew, nameOf, numberOf, starred } from './collection';
import { ModelPicture, RealPhoto, usePhoto } from './Pictures';

export function Badges({ animal }: { animal: Animal }) {
  return (
    <>
      {starred(animal) && <span className="star" title="Quiz star">★</span>}
      {isNew(animal) && <span className="new">New</span>}
    </>
  );
}

// The gadget's screen: one animal, or a hint while it is not found. Both have the same parts, so the gadget keeps its size.
export function Screen({ animal }: { animal: Animal }) {
  const got = found(animal);
  const [photo, setPhoto] = usePhoto(animal, got);
  const facts = [['Weight', animal.stats.weight], ['Speed', animal.stats.speed], ['Lifespan', animal.stats.lifespan], ['Status', animal.status]].filter(([, value]) => value);
  return (
    <>
      <div className="g-pics">
        <ModelPicture animal={animal} />
        {got
          ? photo !== null && <RealPhoto animal={animal} photo={photo} onBroken={() => setPhoto(null)} />
          : <div className="pic shot secret" aria-hidden="true">?</div>}
      </div>
      <p className="no">No. {numberOf(animal)} <Badges animal={animal} /></p>
      <h2>{nameOf(animal)}</h2>
      <p className={got ? 'sci' : undefined}>{got ? animal.sci : 'Not found yet.'}</p>
      <p>{got ? `${animal.tagline}.` : `Hint: ${hintOf(animal)}`}</p>
      <dl aria-hidden={!got}>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{got ? value : '???'}</dd></div>)}</dl>
      <a className="btn" href={`animal.html?id=${encodeURIComponent(animal.id)}`} onClick={() => rememberWayBack(`./dex.html?id=${encodeURIComponent(animal.id)}`, 'My Dex')}>{got ? 'Open its page' : 'Go and reveal it'}</a>
      <p className="credit">{got && photo && <>Photo: {photo.credit}, <a href={photo.page} target="_blank" rel="noopener">Wikimedia Commons</a></>}</p>
    </>
  );
}
