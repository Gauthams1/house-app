import { useMemo } from 'react';
import { pickUp, useShowElement, useWorkspace } from '@house/editor-react';
import {
  assetCategoryName,
  elementIcon,
  kindName,
  shortAssetName,
} from '@house/editor-state';
import type { AssetRecord, Element } from '@house/editor-state';
import { usePanelController } from '@house/panel-system';
import type { IconName } from '@house/ui';
import { findItems } from './find-items';
import type { FoundElement } from './find-items';
/** One line of the list, and what happens when it is chosen. */
export interface FoundRow {
  id: string;
  icon: IconName;
  name: string;
  about: string;
  choose: () => void;
}
interface FoundRows {
  elements: FoundRow[];
  assets: FoundRow[];
}
/** What the text finds. An element is shown on its floor, an item is taken in hand. */
export function useFoundRows(text: string, done: () => void): FoundRows {
  const workspace = useWorkspace();
  const show = useShowElement();
  const { dispatch } = usePanelController();
  const found = useMemo(() => findItems(text, workspace), [text, workspace]);
  const take = ({ id, width, depth }: AssetRecord): void => {
    dispatch({ type: 'open', id: 'assets' });
    if (!workspace.readOnly) pickUp({ tool: 'asset', item: id, width, depth });
    done();
  };
  return {
    elements: found.elements.map((hit) => ({
      ...elementRow(hit),
      choose: (): void => {
        show(hit.element.id, hit.floor?.id);
        done();
      },
    })),
    assets: found.assets.map((asset) => ({
      ...assetRow(asset),
      choose: (): void => {
        take(asset);
      },
    })),
  };
}
type Look = Omit<FoundRow, 'choose'>;
/** Windows of one room share a name, so the wall tells them apart. */
function kindOf({ opening, ...element }: Element): string {
  const kind = kindName(element);
  if (element.kind !== 'window' || !opening) return kind;
  const side = opening.wall;
  return `${side.charAt(0).toUpperCase()}${side.slice(1)} ${kind.toLowerCase()}`;
}
function elementRow({ element, floor }: FoundElement): Look {
  const kind = kindOf(element);
  return {
    id: `find-${element.id}`,
    icon: elementIcon(element),
    name: element.name,
    about: floor ? `${kind} · ${floor.name}` : kind,
  };
}
function assetRow({ id, name, category }: AssetRecord): Look {
  return {
    id: `find-library-${id}`,
    icon: 'library',
    name: shortAssetName(name),
    about: assetCategoryName(category),
  };
}
