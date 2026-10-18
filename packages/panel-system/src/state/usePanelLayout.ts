import { useReducer, useState } from 'react';
import type { PanelDefinition, PanelAction, PanelSide } from '../contracts/panels';
import type { PanelController } from './PanelContext';
import { layoutReducer } from './layout-reducer';
import { readLayout, saveLayout } from './layout-storage';
export function usePanelLayout(panels: PanelDefinition[]): PanelController {
  const [layout, dispatch] = useReducer(layoutReducer, panels, readLayout);
  const [focused, setFocused] = useState(false);
  const [activeSide, setActiveSide] = useState<PanelSide | null>(
    layout.left ? 'left' : layout.right ? 'right' : null,
  );
  const [message, setMessage] = useState('');
  function update(action: PanelAction): void {
    setFocused(false);
    if (action.type === 'hide') setActiveSide(null);
    if ('id' in action)
      setActiveSide(
        action.type === 'move' ? action.side : (layout.placement[action.id] ?? null),
      );
    if (action.type === 'reset') setActiveSide('left');
    setMessage(saveLayout(layoutReducer(layout, action)));
    dispatch(action);
  }
  return {
    layout,
    activeSide,
    dispatch: update,
    focused,
    toggleFocus: (): void => {
      setFocused(!focused);
    },
    message,
  };
}
