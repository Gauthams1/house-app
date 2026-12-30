import { spawn } from 'node:child_process';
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
  const child = spawn(electronPath, args, { env, stdio: 'ignore' });
  const client = await openClient(await waitForPage(debugPort, 30_000));
  await sleep(800);
  return { client, child, profile: dir, port: debugPort };
}
/** Closes the app the way a user quits it, so local storage is flushed to the profile. */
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
  if (app.child.exitCode === null) app.child.kill('SIGKILL');
  browser.close();
}
export async function restartApp(app, files) {
  await quitApp(app);
  return launchApp({ profile: app.profile, port: app.port, files });
}
/** Ends the app without a warning, as a crash does, and starts it again. */
export async function crashApp(app) {
  const exited = new Promise((done) => {
    app.child.once('exit', done);
  });
  app.client.close();
  app.child.kill('SIGKILL');
  await exited;
  return launchApp({ profile: app.profile, port: app.port });
}
export function removeProfile(profile) {
  rmSync(profile, { recursive: true, force: true });
}
