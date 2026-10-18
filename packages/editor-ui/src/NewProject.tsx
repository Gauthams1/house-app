import { useState } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { loadProject } from './project-transfer';
import { usePreferences } from '@house/editor-react';
import { startingProject } from './starting-project';
import { NewProjectForm } from './NewProjectForm';
export function NewProject({ onCreated }: { onCreated?: () => void } = {}): ReactElement {
  const store = useStore<RootState>();
  const p = usePreferences();
  const [name, setName] = useState('Untitled house');
  const [model, setModel] = useState('defaults');
  const [message, setMessage] = useState('');
  function create(): void {
    try {
      if (p.role === 'reviewer') throw new Error('Reviewer cannot create projects.');
      loadProject(store, JSON.stringify(startingProject(name.trim(), model, p)));
      onCreated?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not create project.');
    }
  }
  return (
    <NewProjectForm
      name={name}
      model={model}
      message={message}
      persistent={p.localRecovery}
      setName={setName}
      setModel={setModel}
      create={create}
    />
  );
}
