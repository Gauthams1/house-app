import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, rm } from 'node:fs/promises';

const directory = 'build/Home.iconset';
await mkdir(directory, { recursive: true });
for (const size of [16, 32, 128, 256, 512]) {
  for (const scale of [1, 2]) {
    const name = `icon_${size}x${size}${scale === 2 ? '@2x' : ''}.png`;
    const pixels = String(size * scale);
    const file = `${directory}/${name}`;
    // The small sizes have a drawing of their own; making them smaller would blur it.
    if (size * scale <= 32) await copyFile(`build/icon-${pixels}.png`, file);
    else execFileSync('sips', ['-z', pixels, pixels, 'build/icon.png', '--out', file]);
  }
}
execFileSync('iconutil', ['-c', 'icns', directory, '-o', 'build/icon.icns']);
await rm(directory, { recursive: true });
