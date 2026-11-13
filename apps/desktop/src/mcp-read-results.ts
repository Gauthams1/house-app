import { assertToolPermission } from './mcp-tool-access';
import { readDescriptions } from './mcp-read-tools';
import { carriesUserText, parseReadArguments, trustNotice } from './mcp-read-schema';
import { readData } from './mcp-read-data';
import type { ProjectFile } from '@house/project-model';
import { modelProjectId } from './document-command-channel';
export function readToolResult(
  name: string,
  value: unknown,
  file: ProjectFile | undefined,
  revision: number,
): object | undefined {
  if (!readDescriptions[name]) return undefined;
  try {
    assertToolPermission(name);
    const args = parseReadArguments(name, value);
    const result = {
      projectId: modelProjectId(),
      revision,
      ...(carriesUserText(name) ? { trust: trustNotice } : {}),
      data: readData(name, args, file, revision),
    };
    return {
      structuredContent: result,
      content: [{ type: 'text', text: JSON.stringify(result) }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        { type: 'text', text: error instanceof Error ? error.message : 'Read failed' },
      ],
    };
  }
}
