import { app } from 'electron';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// HOUSE_ACCEPTANCE_PROFILE keeps one profile across restarts; otherwise each run is isolated.
const requested = process.env.HOUSE_ACCEPTANCE_PROFILE;
if (requested) mkdirSync(requested, { recursive: true });
const profile = requested ?? mkdtempSync(join(tmpdir(), 'house-ui-acceptance-'));
app.setPath('userData', profile);
process.stdout.write(`Isolated acceptance profile: ${profile}\n`);
await import('../../apps/desktop/dist/main.js');
