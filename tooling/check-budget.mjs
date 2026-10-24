import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { measureWorkspace } from './budgets/measure.mjs';
import { budgetFailures } from './budgets/validate.mjs';
const policy = JSON.parse(
  readFileSync(new URL('./budgets/policy.json', import.meta.url), 'utf8'),
);
const metrics = measureWorkspace(process.cwd());
const failures = budgetFailures(metrics, policy);
if (process.argv.includes('--report'))
  process.stdout.write(`${JSON.stringify(metrics, null, 2)}\n`);
if (failures.length) {
  for (const failure of failures) process.stderr.write(`${failure}\n`);
  process.stderr.write(
    'Budget gate failed; see docs/monorepo/B13.md and tooling/budgets/policy.json\n',
  );
  process.exitCode = 1;
}
