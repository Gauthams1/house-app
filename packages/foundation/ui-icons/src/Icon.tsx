import type { ReactElement } from 'react';
import { drawingOf } from './catalog';
import type { IconName } from './catalog';
interface Props {
  name: IconName;
  className?: string;
}
/** A decorative drawing in the colour of the text beside it. Name the control, not the icon. */
export function Icon({ name, className = '' }: Props): ReactElement {
  const { line, solid, cut } = drawingOf(name);
  return (
    <svg className={`house-icon ${className}`} viewBox="0 0 16 16" aria-hidden="true">
      {line && <path d={line} />}
      {solid && <path className="solid" d={solid} />}
      {cut && <path className="solid" fillRule="evenodd" d={cut} />}
    </svg>
  );
}
