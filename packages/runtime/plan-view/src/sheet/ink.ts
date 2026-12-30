import type { Box } from '@house/project-model';
import { mm } from './placement';
import { textWidth } from './letters';
import { BLACK, WHITE } from './pens';
/** What every program that opens the file has: Arial, or a font with the same widths. */
export const FONT = 'Arial, Helvetica, sans-serif';
/** Text for XML: marks escaped, and characters no XML file may hold left out. */
export function escapeXml(text: string): string {
  return text
    .replace(/[^\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/gu, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
interface Stroke {
  /** Line weight in millimetres. */
  pen?: number | undefined;
  fill?: string | undefined;
  dash?: string | undefined;
}
/** One path, complete in itself: programs that ignore styles and groups still draw it. */
export function drawn(d: string, { pen, fill = 'none', dash }: Stroke): string {
  if (!d) return '';
  const line = pen ? `stroke="${BLACK}" stroke-width="${mm(pen)}"` : 'stroke="none"';
  const dashes = pen && dash ? ` stroke-dasharray="${dash}"` : '';
  const ends = pen ? ' stroke-linecap="round" stroke-linejoin="round"' : '';
  return `<path d="${d}" fill="${fill}" ${line}${dashes}${ends}/>`;
}
export interface Lettering {
  x: number;
  /** Baseline. */
  y: number;
  size: number;
  bold?: boolean | undefined;
  anchor?: 'start' | 'middle' | 'end' | undefined;
  /** Reads from the right side of the sheet, as figures beside a drawing do. */
  upright?: boolean | undefined;
}
/**
 * One line of text. Its start is worked out here, because Preview on a Mac centres text
 * only to the next whole unit, and other programs ignore `text-anchor`.
 */
export function words(text: string, at: Lettering): string {
  const before = { start: 0, middle: 0.5, end: 1 }[at.anchor ?? 'start'];
  const x = mm(at.x - before * textWidth(text, at.size, at.bold));
  const y = mm(at.y);
  const turn = at.upright ? ` transform="rotate(-90 ${mm(at.x)} ${y})"` : '';
  // Preview knows the number 700, but not the word bold.
  const weight = at.bold ? ' font-weight="700"' : '';
  const font = `font-family="${FONT}" font-size="${mm(at.size)}"${weight}`;
  return `<text x="${x}" y="${y}" ${font} fill="${BLACK}"${turn}>${escapeXml(text)}</text>`;
}
/** Paper kept clear behind words. */
export function blank({ x, y, right, bottom }: Box): string {
  const size = `width="${mm(right - x)}" height="${mm(bottom - y)}"`;
  return `<rect x="${mm(x)}" y="${mm(y)}" ${size} fill="${WHITE}" stroke="none"/>`;
}
/** A named group. Illustrator and Inkscape show it as a layer that can be switched off. */
export function layer(name: string, parts: string[]): string {
  const content = parts.join('');
  return content && `<g id="${name}">${content}</g>`;
}
