import { useEffect, useRef } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import { Button, Checkbox, ChoiceGroup, IconButton } from '@house/ui';
import { useWorkspace } from '@house/editor-react';
import type { RenderSettings } from '@house/project-model';
import { siteLook } from '@house/scene';
import type { BuildingView } from '@house/scene';
import { RenderRange } from './RenderRange';
import type { RangeKey, RangeProps } from './RenderRange';
import { useRenderSettings } from './useRenderSettings';
import { useImageSize } from './useImageSize';
import './render-studio.css';
interface Props {
  view: BuildingView;
  /** Holds the canvas. */
  host: RefObject<HTMLDivElement | null>;
  live: (value: RenderSettings) => void;
  close: () => void;
}
const qualities = [
  { id: 'edit' as const, label: 'Fast' },
  { id: 'balanced' as const, label: 'Balanced' },
  { id: 'presentation' as const, label: 'Presentation' },
];
/** Light, camera and quality of the 3D picture, beside the picture they change. */
export function RenderPanel({ view, host, live, close }: Props): ReactElement {
  const { reset, ...settings } = useRenderSettings(live);
  const size = useImageSize(host);
  const panel = useRef<HTMLElement>(null);
  useEffect((): void => {
    panel.current?.querySelector<HTMLElement>('.render-head button')?.focus();
  }, []);
  return (
    <section
      className="render-panel"
      id="render-settings"
      aria-labelledby="render-title"
      ref={panel}
    >
      <div className="render-head">
        <h2 id="render-title">Render settings</h2>
        <IconButton icon="close" label="Close" onClick={close} />
      </div>
      <div className="render-controls">
        <p>{size}</p>
        <Quality {...settings} />
        <Light {...settings} view={view} />
        <Group title="Camera and materials">
          <RenderRange field="fov" {...settings} />
          <RenderRange field="texture" {...settings} />
        </Group>
        <p>Applies to all projects. You can change these in read-only projects too.</p>
      </div>
      <div className="render-foot">
        <Button onClick={reset}>Reset render settings</Button>
      </div>
    </section>
  );
}
function Quality({ value, show, keep }: RangeProps): ReactElement {
  return (
    <Group title="Quality">
      <ChoiceGroup
        label="Quality"
        value={value.quality}
        options={qualities}
        change={(quality): void => {
          keep({ quality });
        }}
      />
      <RenderRange field="exposure" value={value} show={show} keep={keep} />
    </Group>
  );
}
/** The time of day of a project overrules the sun and the brightness of the sky. */
function Light({ view, ...settings }: RangeProps & Pick<Props, 'view'>): ReactElement {
  const { site } = useWorkspace().building ?? {};
  const timed = site !== undefined;
  const lit = { ...settings, value: siteLook(site, settings.value) };
  return (
    <>
      <Group title="Environment">
        <RenderRange field="environment" {...lit} disabled={timed} />
        <RenderRange field="rotation" {...lit} />
      </Group>
      <Group title="Sun">
        {sunFields.map((field) => (
          <RenderRange key={field} field={field} {...lit} disabled={timed} />
        ))}
        {timed && <p>The time of day of this project sets the sun and the sky.</p>}
        <Contact {...settings} view={view} />
      </Group>
    </>
  );
}
const sunFields: RangeKey[] = ['sun', 'azimuth', 'elevation'];
function Group({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): ReactElement {
  return (
    <div className="render-group">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
function Contact({
  value,
  view,
  keep,
}: Pick<RangeProps, 'value' | 'keep'> & Pick<Props, 'view'>): ReactElement {
  const blocked = view === 'section' || view === 'cutaway' || value.quality === 'edit';
  return (
    <>
      <label className="render-check" htmlFor="render-contact">
        <Checkbox
          id="render-contact"
          checked={value.contact}
          disabled={blocked}
          onCheckedChange={(contact): void => {
            keep({ contact });
          }}
        />
        Contact shadows
      </label>
      {blocked && <p>Not available in Fast quality or cut views; your choice is kept.</p>}
    </>
  );
}
