export function capital(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
/** "1 issue", "4 issues". */
export function counted(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? '' : 's'}`;
}
