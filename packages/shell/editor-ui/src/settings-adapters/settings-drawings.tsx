import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { usePreferences, useVisibleWorkspace } from '@house/editor-react';
import { newProject } from '@house/project-model';
import { HouseModel, ItemSymbol, PlanSnapshot } from '@house/plan-view';
import type { SettingsDrawings } from '@house/settings';
import { BrandMark } from '../bar/BrandMark';
import { DrawingPreview } from '../drawings/DrawingPreview';
import { fitsSheet } from './sheet-fit';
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
  sheetNote: () => <SheetNote />,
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
/** Says so when the open floor is larger than the paper at this scale. */
function SheetNote(): ReactElement | string {
  const preferences = usePreferences();
  const { elements } = useVisibleWorkspace();
  if (fitsSheet(elements, preferences)) return 'Schematic draft';
  return <b>The house does not fit. Choose a larger sheet or a smaller scale.</b>;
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
