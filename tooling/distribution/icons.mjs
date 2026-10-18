import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';

const directory = 'build/House.iconset';
await mkdir(directory, { recursive: true });
for (const size of [16, 32, 128, 256, 512]) {
  for (const scale of [1, 2]) {
    const name = `icon_${size}x${size}${scale === 2 ? '@2x' : ''}.png`;
    execFileSync('sips', [
      '-z',
      String(size * scale),
      String(size * scale),
      'build/icon.png',
      '--out',
      `${directory}/${name}`,
    ]);
  }
}
execFileSync('iconutil', ['-c', 'icns', directory, '-o', 'build/icon.icns']);
await rm(directory, { recursive: true });
