import { Tabs, TabsList, TabsTrigger, TabsContent } from '@house/ui';
import { mcpToolCatalog } from '@house/desktop-bridge';
import type { ReactElement, ReactNode } from 'react';
import { McpPermissionsPanel } from './permissions/McpPermissionsPanel';
export function ConnectionViews({
  children,
  refresh,
}: {
  children: ReactNode;
  refresh: () => Promise<void>;
}): ReactElement {
  return (
    <Tabs defaultValue="setup">
      <TabsList
        variant="line"
        className="connection-tabs"
        aria-label="Connection sections"
      >
        <TabsTrigger value="setup">Client setup</TabsTrigger>
        <TabsTrigger value="tools">
          Tool permissions · {mcpToolCatalog.length} tools
        </TabsTrigger>
      </TabsList>
      <TabsContent value="setup" keepMounted className="connections-view">
        {children}
      </TabsContent>
      <TabsContent value="tools" keepMounted className="connections-view">
        <McpPermissionsPanel afterApply={refresh} />
      </TabsContent>
    </Tabs>
  );
}
