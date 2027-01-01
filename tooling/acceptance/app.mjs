import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, openClient, openSocket } from './cdp.mjs';
import { sleep } from './input.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const launcher = join(here, 'native-launch.mjs');
const electronPath = createRequire(import.meta.url)('electron');
export function assertBuilt() {
  const outputs = [
    'apps/desktop/dist/main.js',
    'packages/shell/editor-ui/dist/index.html',
  ];
  const missing = outputs.filter((file) => !existsSync(join(root, file)));
  if (missing.length)
    throw new Error(`Run pnpm build first; missing ${missing.join(', ')}`);
}
async function freePort() {
  const server = net.createServer();
  await new Promise((done) => {
    server.listen(0, '127.0.0.1', done);
  });
  const { port } = server.address();
  await new Promise((done) => {
    server.close(done);
  });
  return port;
}
async function findPage(port) {
  try {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    return targets.find((t) => t.type === 'page' && t.url.startsWith('file:'));
  } catch {
    return undefined;
  }
}
async function waitForPage(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const page = await findPage(port);
    if (page) return page.webSocketDebuggerUrl;
    await sleep(250);
  }
  throw new Error(`Home did not open a window on debugging port ${String(port)}`);
}
/** Starts the compiled app on a profile, with files to open if any; reuse `profile` and `port` to restart it. */
export async function launchApp({ profile, port, files = [] } = {}) {
  const dir = profile ?? mkdtempSync(join(tmpdir(), 'house-acceptance-'));
  const debugPort = port ?? (await freePort());
  const flags = [
    '--remote-debugging-address=127.0.0.1',
    `--remote-debugging-port=${String(debugPort)}`,
  ];
  const env = { ...process.env, HOUSE_ACCEPTANCE_PROFILE: dir };
  const args = [...flags, launcher, ...files];
  const stdio = ['ignore', 'ignore', 'ignore', 'ipc'];
  const child = spawn(electronPath, args, { env, stdio });
  const client = await openClient(await waitForPage(debugPort, 30_000));
  await sleep(800);
  return { client, child, profile: dir, port: debugPort };
}
/** Asks the app itself for what its page can't see. The answers are in native-launch.mjs. */
export async function ask({ child }, question, value) {
  const heard = once(child, 'message');
  child.send({ question, value });
  const late = sleep(5_000).then(() => {
    throw new Error(`Home did not answer: ${question}`);
  });
  const [{ answer }] = await Promise.race([heard, late]);
  return answer;
}
/** Quits the app the way a user does. False when it did not end by itself. */
export async function quitApp(app) {
  const exited = new Promise((done) => {
    app.child.once('exit', done);
  });
  const info = await (
    await fetch(`http://127.0.0.1:${String(app.port)}/json/version`)
  ).json();
  const browser = createClient(await openSocket(info.webSocketDebuggerUrl));
  app.client.close();
  browser.send('Browser.close').catch(() => undefined);
  await Promise.race([exited, sleep(10_000)]);
  const ended = app.child.exitCode !== null;
  if (!ended) app.child.kill('SIGKILL');
  browser.close();
  return ended;
}
/** Ends the app without a warning, as a crash does. */
export async function killApp(app) {
  const exited = new Promise((done) => {
    app.child.once('exit', done);
  });
  app.client.close();
  app.child.kill('SIGKILL');
  await exited;
}
export function removeProfile(profile) {
  rmSync(profile, { recursive: true, force: true });
}
