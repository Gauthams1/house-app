import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { followTyping, stepFor, stepHere } from './text-steps';
/** A field of the page. `staged` says whether it is one that shows a value of the project. */
class Field {
  value: string;
  staged: string | undefined;
  constructor(value: string, staged?: string) {
    this.value = value;
    this.staged = staged;
  }
  matches(selector: string): boolean {
    return selector.includes('staged') ? this.staged === 'clean' : true;
  }
}
const button = { matches: (): boolean => false };
let active: unknown;
let note: (event: { target: unknown }) => void;
const native = { undo: [] as (() => void)[], redo: [] as (() => void)[] };
function type(field: Field, text: string): void {
  active = field;
  note({ target: field });
  const { value } = field;
  native.undo.push((): void => {
    field.value = value;
  });
  native.redo = [];
  field.value = text;
}
/** One history for the whole page, like the one of a browser. */
function exec(step: 'undo' | 'redo'): void {
  native[step].pop()?.();
  if (step === 'undo') native.redo.push(() => undefined);
}
const project = vi.fn<() => void>();
beforeEach(() => {
  Object.assign(native, { undo: [], redo: [] });
  project.mockClear();
  vi.stubGlobal('Element', Field);
  vi.stubGlobal('document', {
    get activeElement() {
      return active;
    },
    addEventListener: (_type: string, listener: typeof note): void => {
      note = listener;
    },
    queryCommandEnabled: (step: 'undo' | 'redo') => native[step].length > 0,
    execCommand: exec,
  });
  followTyping();
});
afterEach(() => {
  vi.unstubAllGlobals();
});
it('leaves the steps of the project to every place without a text', () => {
  active = button;
  expect([stepFor('undo'), stepFor('redo')]).toEqual(['project', 'project']);
  stepHere('undo', project);
  expect(project).toHaveBeenCalledOnce();
});
it('leaves a text alone that was typed somewhere else', () => {
  const office = new Field('Studio');
  type(office, 'Our studio');
  active = new Field('Untitled house');
  expect(stepFor('undo')).toBeUndefined();
  stepHere('undo', project);
  expect(office.value).toBe('Our studio');
  expect(project).not.toHaveBeenCalled();
});
it('goes back to what a text said before, and no further', () => {
  const name = new Field('Untitled house');
  type(name, 'Villa');
  expect([stepFor('undo'), stepFor('redo')]).toEqual(['text', undefined]);
  stepHere('undo', project);
  expect(name.value).toBe('Untitled house');
  expect([stepFor('undo'), stepFor('redo')]).toEqual([undefined, 'text']);
});
it('goes on with the project once a half-typed value is back', () => {
  const width = new Field('5.00', 'clean');
  type(width, '7.35');
  width.staged = 'open';
  expect(stepFor('undo')).toBe('text');
  stepHere('undo', project);
  width.staged = 'clean';
  expect([stepFor('undo'), stepFor('redo')]).toEqual(['project', 'text']);
  stepHere('undo', project);
  expect(project).toHaveBeenCalledOnce();
  expect(stepFor('redo')).toBe('project');
});
it('does not type again over a value that changed since', () => {
  const width = new Field('5.00', 'clean');
  type(width, '7.35');
  stepHere('undo', project);
  // The wall was dragged in the plan.
  width.value = '4.20';
  expect(stepFor('redo')).toBe('project');
});
it('begins again after a value was used', () => {
  const width = new Field('5.00', 'clean');
  type(width, '7.35');
  type(width, '5.00');
  width.staged = 'open';
  expect(stepFor('undo')).toBe('text');
  stepHere('undo', project);
  expect(width.value).toBe('7.35');
});
