import { extname } from 'node:path';
export function houseFilePath(path: string): string {
  return extname(path).toLowerCase() === '.house' ? path : `${path}.house`;
}
