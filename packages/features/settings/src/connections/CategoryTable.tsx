import type { ReactElement } from 'react';
import { allowAllMcpPolicy, mcpScopes, readOnlyMcpPolicy } from '@house/desktop-bridge';
import type { McpPolicy, McpScope } from '@house/desktop-bridge';
import { Button, Checkbox } from '@house/ui';
import { Hint, Section } from '../layout/Section';
import { denyAll } from './policy-store';
import { toolsOn, withGrant } from './policy-text';
import { Problem } from './ServerSteps';
import type { PolicyEditor } from './usePolicy';
interface Props {
  editor: PolicyEditor;
  /** The category whose tools are shown. */
  shown: McpScope;
  show: (id: McpScope) => void;
}
/** What assistants may read and write, category by category. */
export function CategoryTable({ editor, shown, show }: Props): ReactElement {
  return (
    <Section title="Choose what assistants can do">
      <Presets editor={editor} />
      <Problem text={editor.saved.error} />
      <table className="permission-table">
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Read</th>
            <th scope="col">Write</th>
          </tr>
        </thead>
        <tbody>
          {mcpScopes.map(({ id, label, writable }) => (
            <tr key={id}>
              <th scope="row">
                <button
                  type="button"
                  aria-current={id === shown ? 'true' : undefined}
                  onClick={(): void => {
                    show(id);
                  }}
                >
                  {label}
                </button>
              </th>
              <td>
                <Grant editor={editor} id={id} mode="read" name={`${label}, Read`} />
              </td>
              <td>
                {writable ? (
                  <Grant editor={editor} id={id} mode="write" name={`${label}, Write`} />
                ) : (
                  <ReadOnly />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Saved editor={editor} />
      <Explanation />
    </Section>
  );
}
function ReadOnly(): ReactElement {
  return (
    <>
      <span aria-hidden="true">–</span>
      <span className="sr-only">Can only be read</span>
    </>
  );
}
const presets: [label: string, policy: () => McpPolicy][] = [
  ['Allow reading only', readOnlyMcpPolicy],
  ['Deny all tools', denyAll],
  ['Allow all categories', allowAllMcpPolicy],
];
function Presets({ editor }: { editor: PolicyEditor }): ReactElement {
  return (
    <div className="settings-line">
      {presets.map(([label, policy]) => (
        <Button
          type="button"
          key={label}
          disabled={editor.locked}
          onClick={(): void => {
            editor.edit(policy());
          }}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
/** What is saved, and for which Home: the browser and the Mac app keep their own. */
function Saved({ editor }: { editor: PolicyEditor }): ReactElement {
  const { loaded, saved, changes, draft, busy } = editor;
  const inBrowser = !window.houseDesktop;
  return (
    <div>
      <div className="connection-line">
        <p className="settings-hint">
          {inBrowser ? 'Saved in this browser: ' : 'Saved: '}
          {loaded ? `${toolsOn(saved.policy)} tools on` : 'not known'}
          {changes > 0 && ` · Not yet applied: ${toolsOn(draft)}`}
        </p>
        <Button
          type="button"
          variant="link"
          disabled={busy}
          onClick={(): void => void editor.reload()}
        >
          Reload saved
        </Button>
      </div>
      {inBrowser && <Hint>These permissions don’t affect Home for macOS.</Hint>}
    </div>
  );
}
function Grant({
  editor,
  id,
  mode,
  name,
}: {
  editor: PolicyEditor;
  id: McpScope;
  mode: 'read' | 'write';
  name: string;
}): ReactElement {
  return (
    <Checkbox
      aria-label={name}
      checked={editor.draft.scopes[id][mode]}
      disabled={editor.locked}
      onCheckedChange={(on): void => {
        editor.edit(withGrant(editor.draft, [id, mode], on));
      }}
    />
  );
}
function Explanation(): ReactElement {
  return (
    <>
      <Hint>
        Turn a tool off to hide it, or deny a category to block it everywhere, including
        batches. Reading a whole project needs every Read category; editing needs Read on
        what it changes, plus edit permission.
      </Hint>
      <Hint>
        Changes take effect when you select Apply, which also ends edit permission. Reload
        saved discards unapplied changes.
      </Hint>
    </>
  );
}
