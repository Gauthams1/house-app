import { app, BrowserWindow, Menu } from 'electron';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// HOUSE_ACCEPTANCE_PROFILE keeps one profile across restarts; otherwise each run is isolated.
const requested = process.env.HOUSE_ACCEPTANCE_PROFILE;
if (requested) mkdirSync(requested, { recursive: true });
const profile = requested ?? mkdtempSync(join(tmpdir(), 'house-ui-acceptance-'));
app.setPath('userData', profile);
process.stdout.write(`Isolated acceptance profile: ${profile}\n`);
// The page sees neither the menu nor its own window, so the runner asks here: `ask()` in app.mjs.
const items = (menu) =>
  menu.items.flatMap((item) => [item, ...(item.submenu ? items(item.submenu) : [])]);
const answers = {
  /** What can be chosen now, in the order of the menu. The app names these items itself. */
  menu: () =>
    items(Menu.getApplicationMenu())
      .filter((item) => item.id && item.enabled)
      .map((item) => item.id),
  choose: (id) => {
    const item = Menu.getApplicationMenu().getMenuItemById(id);
    if (item.enabled) item.click();
    return item.enabled;
  },
  window: () => BrowserWindow.getAllWindows()[0].getBounds(),
  place: (bounds) => {
    BrowserWindow.getAllWindows()[0].setBounds(bounds);
    return BrowserWindow.getAllWindows()[0].getBounds();
  },
};
process.on('message', ({ question, value }) => {
  process.send({ answer: answers[question](value) });
});
await import('../../apps/desktop/dist/main.js');
