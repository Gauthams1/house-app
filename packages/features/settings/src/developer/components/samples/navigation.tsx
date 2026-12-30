import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  Badge,
  Button,
  ChoiceGroup,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Disclosure,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@house/ui';
import type { Family, SampleProps } from '../family';
const units = [
  { id: 'm', label: 'm' },
  { id: 'mm', label: 'mm' },
  { id: 'ft', label: 'ft' },
];
function ChoiceGroups({ act }: SampleProps): ReactElement {
  const [unit, setUnit] = useState('m');
  return (
    <ChoiceGroup
      label="Length units"
      value={unit}
      options={units}
      change={(next): void => {
        setUnit(next);
        act();
      }}
    />
  );
}
function TabSets({ act }: SampleProps): ReactElement {
  return (
    <>
      {(['line', 'default'] as const).map((variant) => (
        <Tabs defaultValue="model" key={variant} onValueChange={act}>
          <TabsList variant={variant} aria-label={`Example, ${variant}`}>
            <TabsTrigger value="model">Model</TabsTrigger>
            <TabsTrigger value="issues">
              Issues <Badge>13</Badge>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="model">Bedroom 2</TabsContent>
          <TabsContent value="issues">13 issues on this floor</TabsContent>
        </Tabs>
      ))}
    </>
  );
}
function Disclosures({ act }: SampleProps): ReactElement {
  return (
    <>
      <Disclosure summary="Room details">Ground floor · 24 m²</Disclosure>
      <Collapsible onOpenChange={act}>
        <CollapsibleTrigger render={<Button variant="outline" />}>
          Show area
        </CollapsibleTrigger>
        <CollapsibleContent>24 m²</CollapsibleContent>
      </Collapsible>
    </>
  );
}
export const navigation: Family[] = [
  { name: 'Choice groups', parts: 'ChoiceGroup', Sample: ChoiceGroups },
  {
    name: 'Tabs',
    parts: 'Tabs, TabsList, TabsTrigger, TabsContent',
    Sample: TabSets,
  },
  {
    name: 'Disclosures',
    parts: 'Disclosure, Collapsible, CollapsibleTrigger, CollapsibleContent',
    Sample: Disclosures,
  },
];
