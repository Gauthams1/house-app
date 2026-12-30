import { isAbsolute } from 'node:path';
const paths: string[] = [];
let asked = false;
export function queueOpenedFile(path: string): void {
  if (!isAbsolute(path) || path.length > 4096) throw new Error('Invalid opened file');
  if (paths.length < 20) paths.push(path);
}
/** Someone chose Open without a window: the next one asks which file. */
export function askForFile(): void {
  asked = true;
}
export function takeOpenedFile(): string | undefined {
  asked = false;
  return paths.shift();
}
export function hasOpenedFile(): boolean {
  return asked || paths.length > 0;
}
export function clearOpenedFiles(): void {
  asked = false;
  paths.length = 0;
}
