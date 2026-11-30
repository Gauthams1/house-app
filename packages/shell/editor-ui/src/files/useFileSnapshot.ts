import { useSelector } from 'react-redux';
import { snapshotState } from './file-snapshot';
export function useFileSnapshot(): string {
  return useSelector(snapshotState);
}
