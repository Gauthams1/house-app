import { isAbsolute } from 'node:path';
const paths: string[] = [];
export function queueOpenedFile(path: string): void {
  if (!isAbsolute(path) || path.length > 4096) throw new Error('Invalid opened file');
  if (paths.length < 20) paths.push(path);
}
export function takeOpenedFile(): string | undefined {
  return paths.shift();
}
export function hasOpenedFile(): boolean {
  return paths.length > 0;
}
export function clearOpenedFiles(): void {
  paths.length = 0;
}
