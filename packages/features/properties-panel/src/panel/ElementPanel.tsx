import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { kindName } from '@house/editor-state';
import type { Element, ElementKind } from '@house/editor-state';
import { areaLabel, useLevelName } from '@house/editor-react';
import { SelectedElement, useSelected } from '../edit/SelectedElement';
import { capital, counted } from '../edit/words';
import { LinkRow } from '../fields/LinkRow';
import { FurnitureFields } from '../kinds/FurnitureFields';
import { PartFields } from '../kinds/PartFields';
import { RoomFields } from '../kinds/RoomFields';
import { StairFields } from '../kinds/StairFields';
import { VoidFields } from '../kinds/VoidFields';
import { OpeningFields } from '../openings/OpeningFields';
import { DeleteElement } from './DeleteElement';
import { ElementName } from './ElementName';
import { MoreDetails } from '../details/MoreDetails';
import type { Fold } from '../details/MoreDetails';
import { useUndoKeys } from './useUndoKeys';
const fieldsOf: Record<ElementKind, () => ReactElement> = {
  door: OpeningFields,
  window: OpeningFields,
  room: RoomFields,
  component: PartFields,
  void: VoidFields,
  stair: StairFields,
  ramp: StairFields,
  furniture: FurnitureFields,
};
/** Scrolls only the box around the panel, never the workspace behind it. */
function toStart(node: HTMLElement | null): void {
  let box = node?.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY))
    box = box.parentElement;
  if (box) box.scrollTop = 0;
}
interface Issues {
  /** Number of issues with this element. */
  issues: number;
  openIssues: () => void;
}
interface Props extends Issues {
  element: Element;
  /** Whether More details is open; it stays that way from element to element. */
  more: Fold;
  deleted: () => void;
}
/** Everything about the selected element that can be read or changed. */
export function ElementPanel({ element, more, deleted, ...links }: Props): ReactElement {
  const root = useRef<HTMLDivElement>(null);
  useUndoKeys(root);
  // Another element starts at its name, wherever the last one was scrolled to.
  useEffect(() => {
    toStart(root.current);
  }, []);
  // A stair may sit on any element that joins two floors.
  const Fields = element.circulation ? StairFields : fieldsOf[element.kind];
  return (
    <SelectedElement element={element}>
      <div ref={root}>
        <Heading {...links} />
        <Fields />
        <MoreDetails fold={more} />
        <DeleteElement done={deleted} />
      </div>
    </SelectedElement>
  );
}
/** Ids longer than this say nothing to a person. The wall tells a window from the others. */
const SHORT_ID = 10;
function whichOne({ id, opening }: Element): string | undefined {
  if (id.length < SHORT_ID) return id;
  return opening && `${capital(opening.wall)} wall`;
}
function Heading({ issues, openIssues }: Issues): ReactElement {
  const { element, preferences } = useSelected();
  const floor = useLevelName();
  const kind = kindName(element);

  const noun = element.kind === 'component' ? 'element' : kind.toLowerCase();
  return (
    <>
      <ElementName />
      <p className="sel-sub">
        {[kind, whichOne(element), floor].filter(Boolean).join(' · ')}
      </p>
      {element.kind === 'room' && (
        <p className="sel-area">
          {areaLabel(element.width * element.depth, preferences)}
        </p>
      )}
      {issues > 0 && (
        <div className="sel-issues">
          <LinkRow
            icon="issues"
            text={`${counted(issues, 'issue')} with this ${noun}`}
            open={openIssues}
          />
        </div>
      )}
    </>
  );
}
