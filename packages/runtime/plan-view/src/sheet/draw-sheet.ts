import type { Preferences, ProjectFile } from '@house/editor-state';
import type { Box } from '@house/project-model';
import { dimensionMarks } from './dimensions';
import { contentBox, projectFloors, shownFloor } from './floor-content';
import type { ProjectFloors } from './floor-content';
import { blank, drawn, escapeXml, layer, words } from './ink';
import { drawingArea, frameBox, layOut, papers, scaled, stripBox } from './paper';
import type { Layout, Paper } from './paper';
import { pensFor } from './pens';
import type { Pens } from './pens';
import { boxPath } from './placement';
import { planMarks } from './plan-marks';
import { roomNames } from './room-names';
import type { RoomEntry, RoomNames } from './room-names';
import { sheetTitles } from './sheet-titles';
import type { SheetTitles } from './sheet-titles';
import { officeName, stripNotes } from './strip-notes';
import { LETTERING, PAD, titleBlock } from './title-block';
export interface SheetRequest {
  file: ProjectFile;
  /** Floor to draw, by id. Without it: the floor all elements are on, else the ground. */
  level?: string | undefined;
  preferences: Preferences;
  date?: Date | undefined;
}
export interface DrawnSheet {
  /** A complete file: no styles, scripts, fonts or patterns that a program could miss. */
  svg: string;
  /** Only the office and the title block, for a picture in which they can be read. */
  titleBlock: string;
  sheet: Preferences['sheet'];
  /** Size of the paper in millimetres. */
  width: number;
  height: number;
  /** The scale really used: 100 for 1:100. */
  scale: number;
  /** For example `Ground floor plan`. */
  title: string;
  /** Tells when the drawing did not fit at the scale that was asked for. */
  note?: string | undefined;
}
/** One floor at a true scale, in black on white paper, with its title block. */
export function drawSheet(request: SheetRequest): DrawnSheet {
  const { file, preferences, date = new Date() } = request;
  const { sheet } = preferences;
  const wanted = Number(preferences.scale);
  const floor = shownFloor(file, request.level);
  const floors = projectFloors(file, floor);
  const layout = layOut(floors.extent, sheet, wanted);
  const { scale } = layout;
  const titles = sheetTitles({ file, floor, scale, preferences }, date);
  const pens = pensFor(preferences.lineWeight);
  return {
    svg: page(
      papers[sheet],
      drawAll({ file, floor, floors, layout, preferences, titles, pens }),
      titles,
    ),
    titleBlock: drawBlock(titles, papers[sheet].strip, pens),
    sheet,
    width: papers[sheet].width,
    height: papers[sheet].height,
    scale,
    title: titles.drawing,
    note: scale > wanted ? `Drawn at ${titles.scale} to fit ${sheet}` : undefined,
  };
}
interface Job {
  file: ProjectFile;
  floor: string;
  floors: ProjectFloors;
  layout: Layout;
  preferences: Preferences;
  titles: SheetTitles;
  pens: Pens;
}
function drawAll(job: Job): string[] {
  const { marks, names } = drawPlan(job);
  return [...marks, drawStrip(job, names.rooms)];
}
function drawPlan(job: Job): { marks: string[]; names: RoomNames } {
  const { file, floor, floors, layout, preferences, pens } = job;
  const { paper, garden } = layout;
  const content = garden ? floors.full : floors.house;
  const { elements, arrivals } = content;
  const names = roomNames([...elements, ...arrivals], paper, preferences);
  const site = garden && Boolean(file.building);
  const plan = { level: floor, content, building: file.building, site };
  const measured = {
    elements,
    house: onSheet(contentBox(floors.house) ?? floors.extent.house, layout),
    area: drawingArea(preferences.sheet),
    garden: site,
  };
  return {
    names,
    marks: [
      ...planMarks(plan, paper, { pens, names: names.boxes }),
      layer('dimensions', dimensionMarks(measured, { paper, pens, preferences })),
      layer('names', elements.length ? names.marks : [emptyNote(measured.house)]),
    ],
  };
}
function onSheet(box: Box, { paper }: Layout): Box {
  const { x, y, right, bottom } = scaled(box, paper.scale);
  return {
    x: x + paper.x,
    y: y + paper.y,
    right: right + paper.x,
    bottom: bottom + paper.y,
  };
}
function emptyNote({ x, y, right, bottom }: Box): string {
  const middle = { x: (x + right) / 2, y: (y + bottom) / 2 };
  return words('No rooms on this floor yet', {
    ...middle,
    size: LETTERING.value,
    anchor: 'middle',
  });
}
/** Heaviest frame, in millimetres. */
const FRAME = 0.7;
/** The strip along the right edge: notes above, the title block below, and the frame. */
function drawStrip(job: Job, rooms: RoomEntry[]): string {
  const { file, layout, preferences, titles, pens } = job;
  const strip = stripBox(preferences.sheet);
  const block = titleBlock(titles, strip, pens);
  const notes = {
    office: titles.office,
    north: file.building?.plot.north ?? 0,
    paper: layout.paper,
    preferences,
    rooms,
  };
  return layer('title-block', [
    ...stripNotes(notes, { ...strip, bottom: block.top }, pens),
    ...block.marks,
    drawn(boxPath(strip) + boxPath({ ...strip, y: block.top }), { pen: pens.opening }),
    drawn(boxPath(frameBox(preferences.sheet)), { pen: Math.min(pens.cut, FRAME) }),
  ]);
}
/** Paper around the title block that is drawn by itself, in millimetres. */
const EDGE = 5;
/** The two parts of the strip that say whose drawing it is, one right below the other. */
function drawBlock(titles: SheetTitles, wide: number, pens: Pens): string {
  const [x, y, right] = [EDGE, EDGE, EDGE + wide];
  const head = { x: x + PAD, y, right: right - PAD, bottom: y };
  const name = officeName(titles.office, head);
  const high = -titleBlock(titles, { x, y, right, bottom: 0 }, pens).top;
  const strip = { x, y, right, bottom: name.bottom + high };
  const block = titleBlock(titles, strip, pens);
  const frame = boxPath({ ...strip, y: name.bottom }) + boxPath(strip);
  return page(
    { width: right + EDGE, height: strip.bottom + EDGE },
    [...name.marks, ...block.marks, drawn(frame, { pen: pens.opening })],
    titles,
  );
}
/** One unit is one millimetre on paper. */
function page(
  { width, height }: Pick<Paper, 'width' | 'height'>,
  parts: string[],
  titles: SheetTitles,
): string {
  const [w, h] = [String(width), String(height)];
  const { project, drawing, scale, sheet } = titles;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">`,
    `<title>${escapeXml(`${project}, ${drawing}, ${scale} on ${sheet}`)}</title>`,
    blank({ x: 0, y: 0, right: width, bottom: height }),
    ...parts,
    '</svg>',
  ].join('\n');
}
