import process from 'node:process';
import { analyseCut, closure, folderEdges, matching } from './cut.mjs';
import { importGraph, isTest } from './imports.mjs';

const usage = `Usage: node tooling/graph/cli.mjs <command> <package-dir> [globs...]
  folders              edge counts between top-level folders
  closure <seeds...>   smallest set that must move with the seed files/globs
  cut <globs...>       files a glob set imports from the rest (must be empty)`;

function out(lines) {
  process.stdout.write(`${lines.join('\n')}\n`);
}

function describeCut(graph, globs) {
  const cut = analyseCut(graph, matching([...graph.keys()], globs));
  const tests = cut.inside.filter(isTest).length;
  return [
    `inside: ${String(cut.inside.length)} files (${String(tests)} tests)`,
    `leaving (blocks a cut): ${String(cut.leaving.length)}`,
    ...cut.leaving.map((e) => `  ${e.from} -> ${e.to}`),
    `entering (becomes public API): ${String(cut.entering.length)}`,
    ...cut.entering.slice(0, 40).map((e) => `  ${e.from} -> ${e.to}`),
  ];
}

function run([command, dir, ...globs]) {
  if (!command || !dir) return [usage];
  const graph = importGraph(`${dir}/src`);
  if (command === 'folders')
    return folderEdges(graph).map(([k, n]) => `${String(n)}\t${k}`);
  if (command === 'cut') return describeCut(graph, globs);
  if (command === 'closure') return closure(graph, matching([...graph.keys()], globs));
  return [usage];
}

out(run(process.argv.slice(2)));
