import { expect, it } from 'vitest';
import { fileNameOf } from './project-file';
it.each([
  ['Villa 3/4: north, Exterior', 'Villa 3 4 north, Exterior.png'],
  ['Vila São João, 家 🏡', 'Vila São João, 家 🏡.png'],
  ['../../etc', 'etc.png'],
  ['.hidden. ', 'hidden.png'],
  ['One\nline\u202e <b>"x"</b>', 'One line b x b.png'],
  ['House "South", Exterior', 'House South, Exterior.png'],
  ['???', 'Project.png'],
])('calls a file after %j, as every system takes it', (title, name) => {
  expect(fileNameOf(title, 'png')).toBe(name);
});
