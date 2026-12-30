import type { ReactElement } from 'react';
import { mergeFaces } from './blocks';
import type { Face, Piece } from './blocks';
interface Props {
  pieces: Piece[];
  selected?: string | undefined;
}
/** Paints pieces in their order. The sawn tops of the walls come last, as one black shape. */
export function FacePaths({ pieces, selected }: Props): ReactElement {
  const faces = pieces.flatMap((p) =>
    p.id && p.id === selected ? p.faces.map(inHand) : p.faces,
  );
  const cut = faces.filter((f) => f.className === 'model-cut').map((f) => f.d);
  const rest = mergeFaces(faces.filter((f) => f.className !== 'model-cut'));
  return (
    <>
      {rest.map(({ className, d, transform }, i) => (
        <path key={i} className={className} d={d} transform={transform} />
      ))}
      {cut.length > 0 && <path className="model-cut" d={cut.join('')} />}
    </>
  );
}
/** The selected element is made of blue foam. */
function inHand(face: Face): Face {
  return { ...face, className: face.className.replace(/of-\w+/, 'of-foam') };
}
