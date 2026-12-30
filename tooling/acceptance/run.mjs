import { assertBuilt, killApp, launchApp, quitApp, removeProfile } from './app.mjs';
import { parseArgs, selectScenarios } from './cli.mjs';
import { createRecorder, summary, writeReport } from './report.mjs';
import { scenarios } from './scenarios/index.mjs';
import { Buffer } from 'node:buffer';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
function context(app, rec) {
  const state = {
    app,
    rec,
    memo: {},
    get client() {
      return state.app.client;
    },
    quit: () => quitApp(state.app),
    crash: () => killApp(state.app),
    /** Starts the app again on the same profile, with files to open if any. */
    async start(files) {
      const { profile, port } = state.app;
      state.app = await launchApp({ profile, port, files });
    },
    async restart(files) {
      await state.quit();
      await state.start(files);
    },
  };
  return state;
}
async function capture(state, directory, name) {
  try {
    const shot = await state.client.send('Page.captureScreenshot', { format: 'png' });
    mkdirSync(directory, { recursive: true });
    writeFileSync(
      join(directory, `${name}-failure.png`),
      Buffer.from(shot.data, 'base64'),
    );
  } catch {
    return;
  }
}
async function runOne(state, item, directory) {
  const started = Date.now();
  state.rec = createRecorder();
  state.memo = {};
  const result = { name: item.name, status: 'passed' };
  try {
    await item.run(state);
  } catch (error) {
    result.status = 'failed';
    result.error = error instanceof Error ? error.message.split('\n')[0] : String(error);
    await capture(state, directory, item.name);
  }
  return { ...result, ms: Date.now() - started, checks: state.rec.checks };
}
async function execute(options) {
  const state = context(await launchApp(), createRecorder());
  const results = [];
  for (const item of selectScenarios(scenarios, options.scenarios))
    results.push(await runOne(state, item, options.reportDir));
  const report = {
    finishedAt: new Date().toISOString(),
    profile: state.app.profile,
    results,
  };
  const file = writeReport(options.reportDir, report);
  process.stdout.write(`${summary(results)}\nReport: ${file}\n`);
  await quitApp(state.app);
  if (!options.keepProfile) removeProfile(state.app.profile);
  return results.every((r) => r.status === 'passed') ? 0 : 1;
}
async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.list) {
    process.stdout.write(`${scenarios.map((s) => s.name).join('\n')}\n`);
    return 0;
  }
  assertBuilt();
  return execute(options);
}
main().then(
  (code) => {
    process.exit(code);
  },
  (error) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(2);
  },
);
