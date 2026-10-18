import { app } from 'electron';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const profile = mkdtempSync(join(tmpdir(), 'house-ui-acceptance-'));
app.setPath('userData', profile);
process.stdout.write(`Isolated acceptance profile: ${profile}\n`);
await import('../../apps/desktop/dist/main.js');
