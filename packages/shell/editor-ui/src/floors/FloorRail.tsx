import { useMemo } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import { elevationText, FloorMenu } from '@house/building-controls';
import type { Floor } from '@house/editor-react';
import { usePanelController } from '@house/panel-system';
import { HouseModel } from '@house/plan-view';
import { PlateOutline } from './PlateOutline';
import { useFloorModel } from './useFloorModel';
import type { FloorModel } from './useFloorModel';
import { useShowFloor } from './useShowFloor';
import './floors.css';
/** Width of the small pictures. */
const PICTURE = 40;
/** The floors as one small picture each, for a tray that is put away. */
export function FloorRail(): ReactElement {
  const model = useFloorModel();
  const show = useShowFloor();
  const { narrow } = usePanelController();
  return (
    <div className="floor-rail" role="group" aria-label="Floors">
      {[...model.floors].reverse().map((floor) => {
        const text = `${floor.name}, ${elevationText(floor.elevation)}`;
        // The rail of a wide window has no room for names.
        const short = narrow ? floor.name : floor.id;
        return (
          <button
            key={floor.id}
            type="button"
            title={text}
            aria-label={narrow ? text : `${short}: ${text}`}
            aria-pressed={floor.id === model.current}
            data-floor={floor.name}
            onClick={(): void => {
              show(floor.id);
            }}
          >
            <FloorPicture floor={floor} model={model} />
            <span>{short}</span>
          </button>
        );
      })}
      <FloorMenu />
      <hr />
    </div>
  );
}
function FloorPicture({
  floor: { id },
  model: { building, current, drawn, elements, house, size },
}: {
  floor: Floor;
  model: FloorModel;
}): ReactElement {
  const floors = useMemo(() => [id], [id]);
  const scale = PICTURE / size.width;
  if (!drawn.has(id))
    return <PlateOutline house={house} scale={scale} current={id === current} />;
  return (
    <span style={{ '--model-scale': `${String(scale)}px` } as CSSProperties}>
      <HouseModel
        elements={elements}
        building={building}
        floors={floors}
        current={current}
      />
    </span>
  );
}
