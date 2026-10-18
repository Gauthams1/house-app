import type { ComponentProps, ReactElement } from 'react';
import { Icon } from '../icons/Icon';
type Glyph = 'close' | 'check' | 'right' | 'down' | 'dot';
const glyphs = { close: '', check: '✓', right: '›', down: '⌄', dot: '●' };
export function PrimitiveGlyph({
  icon,
  ...props
}: ComponentProps<'span'> & { icon: Glyph }): ReactElement {
  return icon === 'close' ? (
    <Icon name="close" {...props} />
  ) : (
    <span aria-hidden="true" {...props}>
      {glyphs[icon]}
    </span>
  );
}
