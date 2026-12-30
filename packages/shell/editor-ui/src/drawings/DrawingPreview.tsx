import { Suspense } from 'react';
import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { useDrawnSheet } from './useDrawnSheet';
/** The sheet that Export makes, as wide as the space it is placed in. */
export function DrawingPreview(): ReactElement {
  return (
    <figure className="drawing-preview">
      <Suspense fallback={<div className="blank" />}>
        <Sheet />
      </Suspense>
    </figure>
  );
}
function Sheet(): ReactElement {
  const { projectName } = usePreferences();
  const { svg, sheet, width, height, scale, title, note } = useDrawnSheet();
  const printed = `1:${String(scale)}`;
  return (
    <>
      <img
        src={pictureOf(svg)}
        width={width}
        height={height}
        alt={`${title} of ${projectName}, ${printed} on ${sheet}`}
      />
      <figcaption>{note ?? `${sheet} · ${printed}`}</figcaption>
    </>
  );
}
/** The title block of that sheet by itself, so that its small writing can be read. */
export function TitleBlockPreview(): ReactElement {
  return (
    <Suspense>
      <TitleBlock />
    </Suspense>
  );
}
function TitleBlock(): ReactElement {
  const { office, author, projectName } = usePreferences();
  return (
    <img
      src={pictureOf(useDrawnSheet().titleBlock)}
      alt={`Title block: ${office}, ${projectName}, drawn by ${author}`}
    />
  );
}
const pictureOf = (svg: string): string =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`;
