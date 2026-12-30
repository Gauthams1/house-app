import type { ReactElement } from 'react';
import type { ShowDialog } from './home-dialog';
import { ProjectModel } from './ProjectModel';
import { useStartingModels } from './starting-models';
import type { StartingModel } from './starting-models';
/** The first visit: the models themselves are the page. */
export function StartingModels({ show }: { show: ShowDialog }): ReactElement {
  return (
    <ul className="home-starts">
      {useStartingModels().map((model) => (
        <li key={model.kind}>
          <button
            type="button"
            className="home-start"
            onClick={(): void => {
              show({ kind: 'new', model: model.kind });
            }}
          >
            <StartingModelCard model={model} />
          </button>
        </li>
      ))}
    </ul>
  );
}
interface ChoiceProps {
  chosen: string;
  choose: (kind: string) => void;
}
/** The same models in the New project dialog, one of which is chosen. */
export function StartingModelChoice({ chosen, choose }: ChoiceProps): ReactElement {
  return (
    <fieldset className="home-starts">
      <legend>Start from</legend>
      {useStartingModels().map((model) => (
        <label key={model.kind} className="home-start">
          <input
            type="radio"
            name="starting-model"
            className="sr-only"
            checked={model.kind === chosen}
            onChange={(): void => {
              choose(model.kind);
            }}
          />
          <StartingModelCard model={model} />
        </label>
      ))}
    </fieldset>
  );
}
function StartingModelCard({ model }: { model: StartingModel }): ReactElement {
  return (
    <>
      <span className="home-fit">
        <ProjectModel file={model.file} site={!model.lifted} />
      </span>
      <b>{model.name}</b>
      <span>{model.text}</span>
    </>
  );
}
