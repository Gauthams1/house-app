import { ExchangePreview } from '../drawings/ExchangePreview';
import type { ReactElement } from 'react';
import { ThemeControl } from '../ThemeControl';
import { PlanSnapshot } from '@house/plan-view';
import { DrawingPreview } from '../drawings/DrawingPreview';
import { SettingsAssets } from '@house/asset-library';
import { CanvasPreferences } from '../CanvasPreferences';
import { usePreferences } from '@house/editor-react';
import { lengthLabel, areaLabel } from '@house/editor-react';
export function SettingsPreview({ kind }: { kind: string }): ReactElement | null {
  const p = usePreferences();
  if (kind === 'assets') return <SettingsAssets />;
  if (kind === 'drawings') return <DrawingPreview />;
  if (kind === 'exchange') return <ExchangePreview />;
  if (kind === 'units')
    return (
      <div className="dimension-preview">
        <span>Sample room · SI dimensions 5 × 4 m</span>
        <strong>
          {lengthLabel(5, p)} × {lengthLabel(4, p)}
        </strong>
        <span>{areaLabel(20, p)}</span>
      </div>
    );
  return (
    <div>
      {kind === 'appearance' ? <ThemeControl /> : <CanvasPreferences />}
      <div className="plan-preview">
        <PlanSnapshot />
      </div>
      <small>Preview uses the current project. Texture colours stay unchanged.</small>
    </div>
  );
}
