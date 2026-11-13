import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildingIssueReport, buildingIssues } from './building-issues';
import { issueChecks, issueNotChecked } from './issue-catalog';
import { parseProject } from '../project-file';
import type { ProjectFile } from '../project-file';
const load = (name: string): ProjectFile =>
  parseProject(
    readFileSync(new URL(`../examples/${name}.house.json`, import.meta.url), 'utf8'),
  );
const fixture = (): ProjectFile => load('test-mcp');
const codes = (file: ProjectFile, code: string): string[] =>
  buildingIssues(file)
    .filter((i): boolean => i.code === code)
    .map((i): string => i.id);
it('gives every issue a stable code and a severity from the catalog', (): void => {
  const issues = buildingIssues(fixture());
  expect(issues.length).toBeGreaterThan(0);
  const known = new Set(issueChecks.map((c): string => c.code));
  for (const issue of issues) {
    expect(known.has(issue.code)).toBe(true);
    const check = issueChecks.find((c): boolean => c.code === issue.code);
    expect(issue.severity).toBe(check?.severity);
  }
});
it('reports the fixture cars that overhang the plot as errors and vehicles in the setback', (): void => {
  const file = fixture();
  expect(codes(file, 'object-outside-plot')).toEqual(['F1', 'F2', 'F3']);
  expect(codes(file, 'vehicle-in-setback')).toEqual(['F1', 'F2', 'F3']);
  const car = buildingIssues(file).find(
    (i): boolean => i.id === 'F1' && i.code === 'object-outside-plot',
  );
  expect(car?.severity).toBe('error');
  expect(car?.message).toContain('Car 1 extends outside the plot');
  expect(car?.message).toContain('y -0.40–4.40 m');
});
it('reports the basement ramp that sits outside the footprint as an advisory', (): void => {
  const file = fixture();
  const ramp = buildingIssues(file).find(
    (i): boolean => i.code === 'object-outside-footprint',
  );
  expect(ramp).toMatchObject({ id: 'V4', levelId: 'G', severity: 'advisory' });
  expect(ramp?.message).toContain('x 26.00–29.00 m');
  expect(ramp?.message).toContain('x 5.00–25.00 m');
});
it('flags a stair that straddles a room boundary but not one inside a room', (): void => {
  const file = fixture();
  expect(codes(file, 'circulation-crosses-room')).toEqual([]);
  const moved = file.elements.map((e) => (e.id === 'V2' ? { ...e, x: 14.5 } : e));
  const issue = buildingIssues({ ...file, elements: moved }).find(
    (i): boolean => i.code === 'circulation-crosses-room',
  );
  expect(issue).toMatchObject({ id: 'V2', severity: 'advisory' });
  expect(issue?.message).toContain('straddles the boundary');
});
it('keeps the existing readable messages and adds room-overlap as an error', (): void => {
  const file = fixture();
  const texts = buildingIssues(file).map((i): string => i.message);
  expect(texts).toContain('Headroom unresolved: no overhead slabs modeled.');
  expect(texts).toContain('Guards and structural support require design review.');
  const twin = file.elements.find((e): boolean => e.id === 'R5');
  if (!twin) throw new Error('fixture room R5 missing');
  const overlap = buildingIssues({
    ...file,
    elements: [...file.elements, { ...twin, id: 'R99', name: 'Twin' }],
  });
  const found = overlap.find((i): boolean => i.code === 'room-overlap');
  expect(found?.severity).toBe('error');
  expect(found?.message).toContain('rooms overlap');
});
it('returns issues with the checks run and not run, even when nothing is wrong', (): void => {
  const report = buildingIssueReport(load('glass-pavilion'));
  expect(report.issues).toEqual([]);
  expect(report.counts).toEqual({ error: 0, advisory: 0 });
  expect(report.checked.map((c): string => c.code)).toEqual(
    expect.arrayContaining(['room-overlap', 'object-outside-plot', 'vehicle-in-setback']),
  );
  expect(report.notChecked.map((c): string => c.code)).toEqual(
    expect.arrayContaining(issueNotChecked.map((c): string => c.code)),
  );
  expect(report.notChecked.map((c): string => c.code)).toEqual(
    expect.arrayContaining([
      'structure',
      'fire-egress',
      'accessibility',
      'zoning-bylaws',
    ]),
  );
});
it('counts severities and filters the report by level', (): void => {
  const all = buildingIssueReport(fixture());
  expect(all.counts.error).toBe(3);
  expect(all.counts.advisory).toBe(all.issues.length - 3);
  const basement = buildingIssueReport(fixture(), 'B1');
  expect(basement.issues.every((i): boolean => i.levelId === 'B1')).toBe(true);
  expect(basement.counts.error).toBe(0);
});
it('says which checks were skipped when there is no building to measure against', (): void => {
  const bare: ProjectFile = { version: 1, name: 'Legacy', elements: [] };
  const report = buildingIssueReport(bare);
  expect(report.checked.map((c): string => c.code)).not.toContain('object-outside-plot');
  const skipped = report.notChecked.find(
    (c): boolean => c.code === 'object-outside-plot',
  );
  expect(skipped?.description).toContain('Not run');
});
