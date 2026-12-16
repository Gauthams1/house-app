import { readFile, open, rename, unlink, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { parseMcpPolicy } from '@house/desktop-bridge';
import type { McpPolicy } from '@house/desktop-bridge';
// Injection seam: the service persists through this gateway, never a path.
export interface PolicyStore {
  read(): Promise<McpPolicy | undefined>;
  save(policy: McpPolicy): Promise<void>;
}

export function filePolicyStore(path: string): PolicyStore {
  return {
    read: (): Promise<McpPolicy | undefined> => readMcpPolicy(path),
    save: (policy): Promise<void> => saveMcpPolicy(path, policy),
  };
}

export async function readMcpPolicy(path: string): Promise<McpPolicy | undefined> {
  try {
    const text = await readFile(path, 'utf8');
    if (text.length > 20000) throw new Error('Permission file exceeds size limit');
    return parseMcpPolicy(JSON.parse(text));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}
export async function saveMcpPolicy(path: string, policy: McpPolicy): Promise<void> {
  const temporary = `${path}.${randomUUID()}.tmp`;
  await mkdir(dirname(path), { recursive: true });
  try {
    await writeTemporary(temporary, policy);
    await rename(temporary, path);
  } finally {
    await unlink(temporary).catch(() => undefined);
  }
}

async function writeTemporary(path: string, policy: McpPolicy): Promise<void> {
  const file = await open(path, 'wx', 0o600);
  try {
    await file.writeFile(JSON.stringify(parseMcpPolicy(policy)), 'utf8');
    await file.sync();
  } finally {
    await file.close();
  }
}
