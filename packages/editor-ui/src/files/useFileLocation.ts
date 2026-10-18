import { baselineDigest } from './file-baselines';
import { useEffect, useState } from 'react';
import type { ProjectFileInfo } from '@house/desktop-bridge';
import { changeFileSession, fileSession, rememberFileInfo } from './file-session';
import { fileDigest } from './file-snapshot';
export function useFileLocation(id: string): void {
  useEffect(() => {
    const bridge = window.houseDesktop?.files;
    if (!bridge || !id) return;
    let live = true;
    void bridge
      .info(id)
      .then((info) => {
        if (live && fileSession().files[id] === undefined) rememberFileInfo(id, info);
      })
      .catch((error: unknown) => {
        if (live)
          changeFileSession({
            message: error instanceof Error ? error.message : 'File location unavailable',
          });
      });
    return (): void => {
      live = false;
    };
  }, [id]);
}
export function useFileDirty(
  id: string,
  text: string,
  info: ProjectFileInfo | null | undefined,
): boolean {
  const [dirty, setDirty] = useState(true);
  useEffect(() => {
    let live = true;
    void Promise.all([fileDigest(text), baselineDigest(id, text)])
      .then(([digest, baseline]) => {
        if (live) setDirty(digest !== (info?.digest ?? baseline));
      })
      .catch(() => {
        if (live) setDirty(true);
      });
    return (): void => {
      live = false;
    };
  }, [id, text, info]);
  return dirty;
}
