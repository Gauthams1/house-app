import { createServer } from 'vite';

/**
 * Run `use` with a TypeScript module loaded through Vite's SSR loader, so
 * tooling can import workspace packages without a build step.
 */
export async function withModule(path, use) {
  const server = await createServer({
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    return await use(await server.ssrLoadModule(path));
  } finally {
    await server.close();
  }
}
