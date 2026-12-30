import { Suspense, useMemo } from 'react';
import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { newProject } from '@house/project-model';
import { HouseModel, ItemSymbol, PlanSnapshot } from '@house/plan-view';
import type { SettingsDrawings } from '@house/settings';
import { BrandMark } from '../bar/BrandMark';
import { DrawingPreview, TitleBlockPreview } from '../drawings/DrawingPreview';
import { useDrawnSheet } from '../drawings/useDrawnSheet';
export const settingsDrawings: SettingsDrawings = {
  mark: () => (
    <span className="app-brand">
      <BrandMark />
      Home
    </span>
  ),
  plan: () => <PlanSnapshot marks={false} />,
  canvas: () => <CanvasPicture />,
  sheet: () => <DrawingPreview />,
  titleBlock: () => <TitleBlockPreview />,
  sheetSize: () => (
    <Suspense>
      <SheetSize />
    </Suspense>
  ),
  sheetNote: () => (
    <Suspense fallback="Schematic draft">
      <SheetNote />
    </Suspense>
  ),
  firstRoom: () => <FirstRoom />,
  item: (asset, large) =>
    asset.texture ? (
      <TextureImage src={asset.texture} />
    ) : (
      <ItemSymbol asset={asset} grid={large} />
    ),
};
/** As the canvas opens it: on its plot, at the chosen zoom, with names and sizes. */
function CanvasPicture(): ReactElement {
  return <PlanSnapshot zoom={usePreferences().zoom} />;
}
function TextureImage({ src }: { src: string }): ReactElement {
  return <img loading={usePreferences().thumbnailMode} src={src} alt="" />;
}
function SheetSize(): ReactElement {
  const { sheet, scale } = useDrawnSheet();
  return <>{`${sheet} · 1:${String(scale)}`}</>;
}
/** Says so when the sheet had to take a smaller scale than the one chosen. */
function SheetNote(): ReactElement | string {
  const { note } = useDrawnSheet();
  return note ? <b>{note}</b> : 'Schematic draft';
}
function FirstRoom(): ReactElement {
  const preferences = usePreferences();
  const { defaultWidth, defaultDepth, defaultFinish } = preferences;
  const room = useMemo(
    () =>
      newProject('First room', {
        ...preferences,
        defaultWidth,
        defaultDepth,
        defaultFinish,
      }),
    [preferences, defaultWidth, defaultDepth, defaultFinish],
  );
  return (
    <div className="settings-model">
      <HouseModel elements={room.elements} detailed />
    </div>
  );
}
