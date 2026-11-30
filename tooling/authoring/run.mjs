import { mkdirSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { withModule } from '../lib/load-ts.mjs';
import { loadRecipe } from './load-recipe.mjs';

const usage = `Usage: pnpm author:run <recipe.json> [--out project.house.json] [--commands dir]
  --out       write the resulting project (compact JSON)
  --commands  write the replayable command batches (for MCP house_apply_changes)`;

function option(name) {
  const at = process.argv.indexOf(name);
  return at < 0 ? undefined : process.argv[at + 1];
}

function writeBatches(dir, batches) {
  mkdirSync(dir, { recursive: true });
  batches.forEach((batch, i) => {
    const name = `${String(i + 1).padStart(3, '0')}.json`;
    writeFileSync(`${dir}/${name}`, JSON.stringify({ commands: batch }));
  });
}

async function main() {
  const path = process.argv[2];
  if (!path || path.startsWith('--')) return process.stdout.write(`${usage}\n`);
  const recipe = loadRecipe(path);
  await withModule(
    '/packages/content/authoring/src/index.ts',
    ({ runRecipe, batches }) => {
      const result = runRecipe(recipe);
      for (const s of result.steps)
        process.stdout.write(
          `${s.id}: ${String(s.commands)} commands, ${String(s.elements)} elements\n`,
        );
      const out = option('--out');
      if (out) writeFileSync(out, JSON.stringify(result.file));
      const dir = option('--commands');
      if (dir) writeBatches(dir, batches(result.commands));
      process.stdout.write(`${String(result.commands.length)} commands in total\n`);
    },
  );
}

await main();
