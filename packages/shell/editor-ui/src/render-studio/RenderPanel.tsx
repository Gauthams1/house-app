import { Button } from '@house/ui';
import { RenderQuality } from './RenderQuality';
import { RenderContact } from './RenderContact';
import type { ReactElement } from 'react';
import type { BuildingView } from '../BuildingViewControls';
import { useRenderSettings } from './useRenderSettings';
import { RenderRange } from './RenderRange';
import type { RangeKey } from './RenderRange';
export function RenderPanel({
  view,
  close,
}: {
  view: BuildingView;
  close: () => void;
}): ReactElement {
  const { value, change, reset } = useRenderSettings();
  const blocked = ['section', 'cutaway'].includes(view) || value.quality === 'edit';
  return (
    <aside className="render-panel" id="render-panel" aria-label="Render controls">
      <header>
        <strong>Render</strong>
        <Button type="button" onClick={close} aria-label="Close Render controls">
          Close
        </Button>
      </header>
      <div className="render-controls">
        <RenderQuality value={value} change={change} />
        {groups.map(([title, fields]) => (
          <section key={title}>
            <h3>{title}</h3>
            {fields.map((field) => (
              <RenderRange key={field} field={field} value={value} change={change} />
            ))}
          </section>
        ))}
        <RenderContact value={value} change={change} blocked={blocked} />
        <section>
          <h3>Camera & materials</h3>
          <RenderRange field="fov" value={value} change={change} />
          <RenderRange field="texture" value={value} change={change} />
          <small>
            Surface appearance only; model dimensions and imported model UVs stay
            unchanged.
          </small>
        </section>
        <section>
          <Button type="button" onClick={reset}>
            Reset render defaults
          </Button>
          <p>Saved for this workspace. Read-only projects allow presentation changes.</p>
        </section>
      </div>
    </aside>
  );
}
const groups: [string, RangeKey[]][] = [
  ['Environment', ['environment', 'rotation']],
  ['Sun', ['sun', 'azimuth', 'elevation']],
];
