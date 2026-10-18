import type { ReactElement } from 'react';
import { iconAssets } from './catalog';
import type { IconName } from './catalog';
export function Icon({ name }: { name: IconName }): ReactElement {
  return (
    <span
      className="house-icon"
      aria-hidden="true"
      style={{ maskImage: `url("${iconAssets[name]}")` }}
    />
  );
}
