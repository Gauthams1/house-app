import type { ReactElement } from 'react';
/** An H drawn as a plan: two walls, and between them a wall with a door in it. */
export function BrandMark(): ReactElement {
  return (
    <svg className="brand-mark" viewBox="1 1 26 26" aria-hidden="true">
      <path d="M2 2h5v11h3v4H7v9H2zM21 2h5v24h-5v-9h-3v-4h3z" />
      <path className="brand-door" d="M10 13V5a8 8 0 0 1 8 8" />
    </svg>
  );
}
