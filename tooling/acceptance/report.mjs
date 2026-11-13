import { deepStrictEqual } from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
/** Records every check; a mismatch throws after being recorded so reports show it. */
export function createRecorder() {
  const checks = [];
  return {
    checks,
    check(name, actual, expected) {
      checks.push({ name, actual, expected });
      deepStrictEqual(actual, expected, name);
    },
    truthy(name, actual) {
      checks.push({ name, actual, expected: 'truthy' });
      if (!actual) throw new Error(`Expected a truthy result: ${name}`);
    },
  };
}
export function writeReport(directory, report) {
  mkdirSync(directory, { recursive: true });
  const file = join(directory, 'native-report.json');
  writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  return file;
}
export function summary(results) {
  const lines = results.map((r) => {
    const mark = r.status === 'passed' ? 'PASS' : 'FAIL';
    return `${mark} ${r.name} (${String(r.checks.length)} checks, ${String(r.ms)} ms)${r.error ? `\n     ${r.error}` : ''}`;
  });
  const failed = results.filter((r) => r.status !== 'passed').length;
  return [
    ...lines,
    `${String(results.length - failed)} passed, ${String(failed)} failed`,
  ].join('\n');
}
