import type { ReactElement } from 'react';
import { NativeFileActions } from '../files/NativeFileActions';
export function NativeProjectControls(): ReactElement | null {
  return window.houseDesktop?.files ? <NativeFileActions /> : null;
}
