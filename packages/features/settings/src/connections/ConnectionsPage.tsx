import { useState } from 'react';
import type { ReactElement } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@house/ui';
import { Page } from '../layout/Page';
import { Hint, Section } from '../layout/Section';
import { AccessResult } from './AccessResult';
import { CategoryTable } from './CategoryTable';
import { useActiveProject } from './ServerSteps';
import { SetupSteps } from './SetupSteps';
import { ToolsResult } from './ToolsResult';
import type { ToolFilter } from './ToolsResult';
import { Troubleshooting } from './Troubleshooting';
import { doneSteps, nextStep, useAccess } from './useAccess';
import type { Access } from './useAccess';
import { usePolicy } from './usePolicy';
/** Which assistants reach Home, and what they may do there. Both start closed. */
export function ConnectionsPage(): ReactElement {
  const access = useAccess();
  const editor = usePolicy(access.refresh);
  const [tab, setTab] = useState('setup');
  const [filter, setFilter] = useState(firstFilter);
  const [step, chooseStep] = useOpenStep(nextStep(access));
  return (
    <Page
      id="connections"
      result={
        tab === 'setup' ? (
          <AccessResult access={access} step={step} />
        ) : (
          <ToolsResult editor={editor} filter={filter} change={setFilter} />
        )
      }
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList variant="line" aria-label="Connections">
          <TabsTrigger value="setup">Assistant setup</TabsTrigger>
          <TabsTrigger value="tools">Tool permissions</TabsTrigger>
        </TabsList>
        <TabsContent value="setup">
          <AssistantSetup access={access} step={step} choose={chooseStep} />
        </TabsContent>
        <TabsContent value="tools">
          <CategoryTable
            editor={editor}
            shown={filter.category}
            show={(category): void => {
              setFilter({ ...filter, category, text: '' });
            }}
          />
        </TabsContent>
      </Tabs>
    </Page>
  );
}
const firstFilter: ToolFilter = { category: 'application', text: '', access: '' };
interface SetupProps {
  access: Access;
  step: number;
  choose: (step: number) => void;
}
function AssistantSetup({ access, step, choose }: SetupProps): ReactElement {
  const { name } = useActiveProject();
  return (
    <Section title="Assistant connection">
      <Hint>Off until you start it; model edits need separate permission.</Hint>
      <SetupSteps
        access={access}
        open={step}
        choose={choose}
        done={doneSteps(access, Boolean(name))}
      />
      <Troubleshooting />
    </Section>
  );
}
/** The next step opens by itself, until you open another one. */
function useOpenStep(next: number): [step: number, choose: (step: number) => void] {
  const [chosen, setChosen] = useState<{ step: number; during: number }>();
  return [
    chosen?.during === next ? chosen.step : next,
    (step): void => {
      setChosen({ step, during: next });
    },
  ];
}
