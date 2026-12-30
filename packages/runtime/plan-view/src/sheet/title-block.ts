import type { Box } from '@house/project-model';
import { SMALL } from './dimensions';
import { drawn, words } from './ink';
import { setText } from './letters';
import type { Space } from './letters';
import type { Pens } from './pens';
import { mm } from './placement';
import type { SheetTitles } from './sheet-titles';
/** Font sizes in millimetres. Each is the next lettering height: 1.8, 2.5, 3.5 and 5 mm. */
export const LETTERING = { small: SMALL, value: 3.5, title: 4.9, number: 7 } as const;
const { small, value, title, number } = LETTERING;
/** From the edge of a cell to its text. */
export const PAD = 3;
/** Baseline of a label, line height, space under the text, and the least height of a row. */
const LABEL = 4.2;
const LEAD = 1.25;
const UNDER = 3;
const ROW = 12;
const NOTICE = 7.5;
interface Cell {
  label: string;
  text: string;
  space: Pick<Space, 'lines' | 'sizes' | 'bold'>;
}
const plain = { lines: 2, sizes: [value, small] };
const strong = { lines: 3, sizes: [title, value, small], bold: true };
function rowsOf(t: SheetTitles): Cell[][] {
  return [
    [{ label: 'Project', text: t.project, space: strong }],
    [{ label: 'Drawing', text: t.drawing, space: strong }],
    [
      { label: 'Floor', text: t.floor, space: plain },
      { label: 'Level', text: t.level, space: plain },
    ],
    [
      { label: 'Drawn by', text: t.author, space: plain },
      { label: 'Date', text: t.date, space: plain },
    ],
    [
      { label: 'Scale', text: t.scale, space: plain },
      { label: 'Sheet', text: t.sheet, space: plain },
    ],
    [
      {
        label: 'Drawing number',
        text: t.number,
        space: { lines: 1, sizes: [number], bold: true },
      },
    ],
  ];
}
interface Block {
  marks: string[];
  /** Upper edge, in millimetres. */
  top: number;
}
/** Rows of cells that stand on the lower edge of the strip. */
export function titleBlock(titles: SheetTitles, strip: Box, pens: Pens): Block {
  const notice = { x: strip.x + PAD, y: strip.bottom - 2.6, size: small, bold: true };
  const start: Block = {
    marks: [words('Schematic, not for construction', notice)],
    top: strip.bottom - NOTICE,
  };
  return rowsOf(titles).reduceRight(({ marks, top }, cells): Block => {
    const row = drawRow(cells, { ...strip, bottom: top }, pens);
    return { marks: [...marks, ...row.marks], top: row.top };
  }, start);
}
function drawRow(cells: Cell[], { x, right, bottom }: Box, pens: Pens): Block {
  const width = (right - x) / cells.length;
  const set = cells.map(({ label, text, space }, i) => ({
    label,
    bold: space.bold,
    left: x + i * width,
    ...setText(text, { ...space, width: width - 2 * PAD + 1 }),
  }));
  const heights = set.map((s) => LABEL + s.lines.length * s.size * LEAD + UNDER);
  const top = bottom - Math.max(ROW, ...heights);
  const rules = [
    `M${mm(x)} ${mm(bottom)}L${mm(right)} ${mm(bottom)}`,
    ...set.slice(1).map((s) => `M${mm(s.left)} ${mm(top)}L${mm(s.left)} ${mm(bottom)}`),
  ];
  const texts = set.flatMap(({ label, lines, size, left, bold }) => [
    words(label, { x: left + PAD, y: top + LABEL, size: small }),
    ...lines.map((line, i) =>
      words(line, {
        x: left + PAD,
        y: top + LABEL + 0.4 + (i + 1) * size * LEAD,
        size,
        bold,
      }),
    ),
  ]);
  return { marks: [drawn(rules.join(''), { pen: pens.fine }), ...texts], top };
}
