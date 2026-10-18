import { build, Platform, Arch } from 'electron-builder';
import { readFile } from 'node:fs/promises';
import { stageApp } from './stage-app.mjs';
import { macConfig } from './mac-config.mjs';

function checkRelease(release) {
  if (process.platform !== 'darwin' || process.arch !== 'arm64')
    throw new Error('This command targets Apple Silicon and must run on an arm64 Mac.');
  if (release && !process.env.HOUSE_SIGN_IDENTITY)
    throw new Error('Set HOUSE_SIGN_IDENTITY to your Developer ID Application identity.');
}
function checkNotarization() {
  const complete = (names) => names.every((name) => Boolean(process.env[name]));
  if (
    process.env.APPLE_KEYCHAIN_PROFILE ||
    complete(['APPLE_ID', 'APPLE_APP_SPECIFIC_PASSWORD', 'APPLE_TEAM_ID']) ||
    complete(['APPLE_API_KEY', 'APPLE_API_KEY_ID', 'APPLE_API_ISSUER'])
  )
    return;
  throw new Error('Release requires Apple notarization credentials or keychain profile.');
}
async function packageMac() {
  const mode = process.argv[2] ?? 'test';
  checkRelease(mode === 'release');
  if (mode === 'release') checkNotarization();
  await stageApp();
  const electron = JSON.parse(
    await readFile('node_modules/electron/package.json', 'utf8'),
  );
  await build({
    targets: Platform.MAC.createTarget(
      mode === 'dir' ? ['dir'] : ['dmg', 'zip'],
      Arch.arm64,
    ),
    config: { ...macConfig(mode === 'release'), electronVersion: electron.version },
  });
}
await packageMac();
