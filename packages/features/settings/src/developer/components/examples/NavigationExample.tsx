import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  ChoiceGroup,
  FloorSelect,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Disclosure,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Button,
} from '@house/ui';
export function NavigationExample({
  id,
  disabled,
}: {
  id: string;
  disabled: boolean;
}): ReactElement {
  const [value, setValue] = useState('G');
  if (id === 'choice')
    return (
      <ChoiceGroup
        label="Example view"
        value={value}
        change={setValue}
        options={[
          { id: 'G', label: 'Plan' },
          { id: '3d', label: '3D' },
        ]}
      />
    );
  if (id === 'floor')
    return (
      <FloorSelect
        label="Example floor"
        value={value}
        change={setValue}
        levels={[
          { id: 'B', name: 'Basement', elevation: -3 },
          { id: 'G', name: 'Ground', elevation: 0 },
        ]}
      />
    );
  if (id === 'tabs') return <TabsExample disabled={disabled} />;
  if (id === 'collapsible')
    return (
      <Collapsible>
        <CollapsibleTrigger render={<Button disabled={disabled} />}>
          Room details
        </CollapsibleTrigger>
        <CollapsibleContent>Ground floor · 24 m²</CollapsibleContent>
      </Collapsible>
    );
  return <Disclosure summary="Room details">Ground floor · 24 m²</Disclosure>;
}

function TabsExample({ disabled }: { disabled: boolean }): ReactElement {
  return (
    <Tabs defaultValue="plan">
      <TabsList>
        <TabsTrigger value="plan" disabled={disabled}>
          Plan
        </TabsTrigger>
        <TabsTrigger value="3d" disabled={disabled}>
          3D
        </TabsTrigger>
      </TabsList>
      <TabsContent value="plan">A floor-scoped plan.</TabsContent>
      <TabsContent value="3d">The whole building view.</TabsContent>
    </Tabs>
  );
}
