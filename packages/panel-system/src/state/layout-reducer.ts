import type { PanelAction, PanelLayout } from '../contracts/panels';
export function layoutReducer(state: PanelLayout, action: PanelAction): PanelLayout {
  switch (action.type) {
    case 'reset':
      return action.layout;
    case 'resize':
      return {
        ...state,
        widths: {
          ...state.widths,
          [action.side]: Math.max(220, Math.min(400, action.width)),
        },
      };
    case 'pin':
      return {
        ...state,
        pinned: { ...state.pinned, [action.side]: !state.pinned[action.side] },
      };
    case 'hide':
      return { ...state, [action.side]: null };
    case 'move':
      return movePanel(state, action.id, action.side);
    default:
      return activatePanel(state, action);
  }
}
function activatePanel(
  state: PanelLayout,
  action: Extract<PanelAction, { id: string }>,
): PanelLayout {
  const side = state.placement[action.id];
  if (!side) return state;
  return {
    ...state,
    [side]: action.type === 'toggle' && state[side] === action.id ? null : action.id,
  };
}
function movePanel(state: PanelLayout, id: string, side: 'left' | 'right'): PanelLayout {
  const source = state.placement[id];
  if (!source) return state;
  return {
    ...state,
    [source]: null,
    [side]: id,
    placement: { ...state.placement, [id]: side },
  };
}
