/**
 * Letter widths of Arial, and just the same of Helvetica and Liberation Sans, from the
 * space to the tilde. In thousandths of the font size.
 */
const regular = `
  278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556
  556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667
  556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556
  556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722
  500 500 500 334 260 334 584`;
const bold = `
  278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556
  556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722
  611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556
  611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778
  556 556 500 389 280 389 584`;
const FIRST = 32;
const tables = [regular, bold].map((text) => text.trim().split(/\s+/).map(Number));
const signs: Record<string, number> = {
  '²': 333,
  '±': 549,
  '−': 584,
  '–': 556,
  '…': 1000,
  '’': 278,
  ß: 611,
};
/** Chinese, Japanese and Korean letters are square; most others are like wide Latin ones. */
const square = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uff60]/;
const OTHER = 700;
/** Length of a line of text, in the unit of the font size. */
export function textWidth(text: string, size: number, heavy = false): number {
  const table = tables[heavy ? 1 : 0];
  // An accent stands above its letter and takes no width.
  const letters = Array.from(text.normalize('NFD').replace(/\p{M}/gu, ''));
  const sum = letters.reduce((total, l): number => {
    const known = table?.[(l.codePointAt(0) ?? 0) - FIRST] ?? signs[l];
    return total + (known ?? (square.test(l) ? 1000 : OTHER));
  }, 0);
  return (sum / 1000) * size;
}
export interface Space {
  width: number;
  /** Most lines the text may take. */
  lines: number;
  /** Font sizes to try, the best one first. */
  sizes: number[];
  bold?: boolean | undefined;
}
export interface SetText {
  lines: string[];
  size: number;
}
/** Where Arial is missing, its substitute may be a little wider. */
const RESERVE = 1.03;
/** Sets text into a cell: on more lines, then smaller, and only at last shortened. */
export function setText(text: string, space: Space): SetText {
  const words = text.split(/\s+/).filter(Boolean);
  const { lines, sizes } = space;
  const whole = sizes.find((s): boolean => {
    const fits = fitting(space, s);
    return words.every(fits) && wrapped(words, ' ', fits).length <= lines;
  });
  const size = whole ?? Math.min(...sizes);
  const fits = fitting(space, size);
  const pieces = words.flatMap((w) => wrapped(Array.from(w), '', fits));
  const set = wrapped(pieces, ' ', fits);
  if (set.length <= lines) return { lines: set, size };
  const last = shortened(set.slice(lines - 1).join(' '), fits);
  return { lines: [...set.slice(0, lines - 1), last], size };
}
function fitting({ width, bold: heavy }: Space, size: number): Fits {
  return (line) => textWidth(line, size, heavy) * RESERVE <= width;
}
type Fits = (line: string) => boolean;
/** Fills lines with parts: a text with its words, or a word that is too long with letters. */
function wrapped(parts: string[], glue: string, fits: Fits): string[] {
  return parts.reduce<string[]>((lines, part) => {
    const longer = `${lines.at(-1) ?? ''}${glue}${part}`;
    return lines.length && fits(longer)
      ? [...lines.slice(0, -1), longer]
      : [...lines, part];
  }, []);
}
/** Leaves out the end, down to nothing but the dots. */
function shortened(text: string, fits: Fits): string {
  let letters = Array.from(text);
  const short = (): string => `${letters.join('').trimEnd()}…`;
  while (letters.length && !fits(short())) letters = letters.slice(0, -1);
  return short();
}
