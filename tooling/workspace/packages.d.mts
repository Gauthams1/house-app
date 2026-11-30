export declare const groups: readonly string[];
export interface WorkspacePackage {
  name: string;
  group: string;
  dir: string;
  manifest: {
    name: string;
    exports?: Record<string, string>;
    dependencies?: Record<string, string>;
  };
}
export declare function workspacePackages(root?: string): WorkspacePackage[];
export declare function groupRank(group: string): number;
export declare function packageEntry(pkg: WorkspacePackage): string;
