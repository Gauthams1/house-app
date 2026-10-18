import type { PanelSide } from '../contracts/panels';
export function resizedWidth(
  key: string,
  side: PanelSide,
  current: number,
  shift: boolean,
): number | null {
  if (key === 'Home') return 220;
  if (key === 'End') return 400;
  if (!['ArrowLeft', 'ArrowRight'].includes(key)) return null;
  return (
    current +
    (key === 'ArrowRight' ? 1 : -1) * (side === 'left' ? 1 : -1) * (shift ? 40 : 10)
  );
}
