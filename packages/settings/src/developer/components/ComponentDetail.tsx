import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button, Checkbox, Badge } from '@house/ui';
import type { ComponentEntry } from './catalog';
import { ComponentExample } from './ComponentExample';
export function ComponentDetail({ entry }: { entry: ComponentEntry }): ReactElement {
  const [disabled, setDisabled] = useState(false);
  const [revision, reset] = useState(0);
  return (
    <article className="developer-detail" aria-label={`${entry.title} component`}>
      <header>
        <small className="eyebrow">@house/ui / {entry.group}</small>
        <h2>{entry.title}</h2>
        <p>{entry.description}</p>
      </header>
      <div className="developer-toolbar">
        <label>
          <Checkbox checked={disabled} onCheckedChange={setDisabled} />
          Disabled example
        </label>
        <Button
          type="button"
          onClick={(): void => {
            reset(revision + 1);
          }}
        >
          Reset example
        </Button>
      </div>
      <div className="component-stage">
        <fieldset disabled={disabled} className="component-example">
          <ComponentExample key={revision} entry={entry} disabled={disabled} />
        </fieldset>
      </div>
      <ComponentDocumentation entry={entry} />
    </article>
  );
}

function ComponentDocumentation({ entry }: { entry: ComponentEntry }): ReactElement {
  return (
    <>
      <section>
        <h3>Component breakdown</h3>
        <div className="developer-actions">
          {entry.exports.map((name) => (
            <Badge variant="outline" key={name}>
              {name}
            </Badge>
          ))}
        </div>
      </section>
      <section>
        <h3>Source</h3>
        <code className="developer-path">{entry.source}</code>
        <p className="developer-muted">
          Import through <code>@house/ui</code>. Examples use the production components
          with local state.
        </p>
      </section>
      <section>
        <h3>Try it</h3>
        <p>
          Use Tab to move focus, Enter or Space to activate, arrow keys for choices, and
          Escape to dismiss overlays. Switch app appearance to review both themes.
        </p>
      </section>
    </>
  );
}
