import { expect, it } from 'vitest';
import { runRecipe } from '@house/authoring';
import { setCommandAccess } from './document-command-channel';
import {
  closeServer,
  committedHenderson,
  document,
  hendersonRecipe,
  listen,
  openBlank,
  replay,
  send,
} from './henderson-mcp.test-support';

async function refusedWithoutAccess(url: string, revision: number): Promise<boolean> {
  const commands = runRecipe(hendersonRecipe()).commands.slice(0, 2);
  const denied = await send(url, 'house_command', {
    revision,
    command: { type: 'batch', commands },
  });
  return denied.isError;
}
it('builds the Henderson project through authenticated MCP batches', async (): Promise<void> => {
  const built = runRecipe(hendersonRecipe());
  const store = openBlank();
  const { server, url } = await listen(store);
  try {
    expect(await refusedWithoutAccess(url, store.getState().workspace.revision)).toBe(
      true,
    );
    setCommandAccess(true);
    expect(await replay(url, store, built.commands)).toBeGreaterThan(1);
    expect([built.file, committedHenderson()]).toEqual([
      document(store),
      document(store),
    ]);
  } finally {
    await closeServer(server);
  }
}, 120_000);
