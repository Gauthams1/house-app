import { Input, NativeSelect, Button } from '@house/ui';
import type { ReactElement } from 'react';
import { exampleProjects } from './example-projects';
interface Props {
  name: string;
  model: string;
  message: string;
  persistent: boolean;
  setName: (name: string) => void;
  setModel: (model: string) => void;
  create: () => void;
}
export function NewProjectForm(p: Props): ReactElement {
  return (
    <form
      className="new-project-form"
      aria-label="Create a project"
      onSubmit={(event): void => {
        event.preventDefault();
        p.create();
      }}
    >
      <label>
        Project name
        <Input
          value={p.name}
          required
          maxLength={120}
          onChange={(event): void => {
            p.setName(event.target.value);
          }}
        />
      </label>
      <label>
        Starting model
        <NativeSelect
          aria-label="Starting model"
          value={p.model}
          onChange={(event): void => {
            p.setModel(event.target.value);
          }}
        >
          <StartingModelOptions />
        </NativeSelect>
      </label>
      <small>
        {p.persistent
          ? 'Your current drawing is saved before the new house opens.'
          : 'Local saving is disabled. Projects stay in memory for this session.'}
      </small>
      <Button variant="default" className="primary" type="submit">
        Create and open
      </Button>
      <output>{p.message}</output>
    </form>
  );
}
function StartingModelOptions(): ReactElement {
  return (
    <>
      <option value="reference-villa">
        Reference villa · 25-cent site, basement + two storeys
      </option>
      <option value="henderson-residence">
        Henderson Residence · desert concept house, 52 × 30 m plot, two storeys
      </option>
      <option value="blank">Blank house</option>
      <option value="defaults">Residential starter from your defaults</option>
      {exampleProjects.map((file): ReactElement => (
        <option key={file.name} value={file.name}>
          {file.name === 'test mcp'
            ? 'Four-level house with basement and cars'
            : file.name}
        </option>
      ))}
    </>
  );
}
