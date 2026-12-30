import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { elevationText, FloorMenu } from '@house/building-controls';
import type { Floor } from '@house/editor-react';
import { usePanelController, useWindow } from '@house/panel-system';
import { HouseModel } from '@house/plan-view';
import { PlateOutline } from './PlateOutline';
import { drawingWidth, stackSizes } from './stack-metrics';
import type { StackSizes } from './stack-metrics';
import { useFloorModel } from './useFloorModel';
import type { FloorModel } from './useFloorModel';
import { useShowFloor } from './useShowFloor';
import './floors.css';
const px = (n: number): string => `${n.toFixed(1)}px`;
/** All floors in one drawing, each a button with its name and height beside its plate. */
export function FloorStack(): ReactElement {
  const model = useFloorModel();
  const { layout, widest } = usePanelController();
  const windowHeight = useWindow((_, height) => height);
  const show = useShowFloor();
  const sizes = stackSizes({
    floors: model.floors.length,
    model: model.size,
    width: drawingWidth(Math.min(layout.left.width, widest)),
    windowHeight,
  });
  const { scale, step, height, strip, bottoms } = sizes;
  const style = {
    height: px(height),
    '--model-scale': px(scale),
    '--floor-step': `${step.toFixed(3)}px`,
    '--floor-names': px(model.size.width * scale + 12),
    '--floor-strip': px(strip),
    // Lines of a long name, above the height of the floor.
    '--floor-lines': Math.max(1, Math.floor((strip - 19) / 16)),
  };
  return (
    <div className="floor-stack" role="group" aria-label="Floors">
      <FloorMenu />
      <div
        className="floor-scroll"
        style={{ maxHeight: Math.round(windowHeight * 0.42) }}
      >
        <div className="floor-pile" style={style}>
          <FloorDrawing model={model} sizes={sizes} />
          {model.floors
            .map((floor, i) => (
              <FloorButton
                key={floor.id}
                floor={floor}
                current={floor.id === model.current}
                bottom={bottoms[i] ?? 0}
                show={show}
              />
            ))
            .reverse()}
        </div>
      </div>
    </div>
  );
}
function FloorDrawing({
  model: { floors, drawn, elements, building, current, house },
  sizes: { scale, bases },
}: {
  model: FloorModel;
  sizes: StackSizes;
}): ReactElement {
  return (
    <div className="floor-drawing">
      {floors.map(({ id }, i) =>
        drawn.has(id) ? null : (
          <PlateOutline
            key={id}
            house={house}
            scale={scale}
            current={id === current}
            style={{ left: px(0.3 * scale), bottom: px(bases[i] ?? 0) }}
          />
        ),
      )}
      {drawn.size > 0 && (
        <HouseModel elements={elements} building={building} current={current} gap={0} />
      )}
    </div>
  );
}
interface ButtonProps {
  floor: Floor;
  current: boolean;
  /** In pixels from the bottom of the pile. */
  bottom: number;
  show: (floor: string) => void;
}
function FloorButton({ floor, current, bottom, show }: ButtonProps): ReactElement {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (current) button.current?.scrollIntoView({ block: 'nearest' });
  }, [current]);
  return (
    <button
      ref={button}
      type="button"
      className="floor-plate"
      aria-pressed={current}
      data-floor={floor.name}
      title={floor.name.length > 12 ? floor.name : undefined}
      style={{ bottom: px(bottom) }}
      onClick={(): void => {
        show(floor.id);
      }}
    >
      <span>
        <b>{floor.name}</b>
        {elevationText(floor.elevation)}
      </span>
    </button>
  );
}
