import type { ReactElement, ReactNode } from 'react';
import { Disclosure } from '@house/ui';
import { Hint } from '../layout/Section';
import { DocumentationLink } from './DocumentationLink';
const answers: [what: string, answer: ReactNode][] = [
  [
    'Error 403',
    'The token changed or access was stopped. Start the server, copy the command again and replace the old token. In Claude Code, remove the house server at user scope and add it again.',
  ],
  [
    'Error 405 in a browser',
    'This is expected: the address answers assistants, not web pages. Check it from your assistant or with Test connection.',
  ],
  [
    'The port is in use',
    'Stop the server, choose a free port and start it again. Then update the address in every assistant.',
  ],
  [
    'Read-only or out-of-date model',
    'Open the right project and allow model edits. Then ask the assistant to read the project and preview the change again. Permission for one project ends when you switch; permission for all projects stays.',
  ],
  [
    'An assistant on another computer',
    "These steps are for Claude Code, Codex and OpenCode on this Mac. An assistant that runs in the cloud can't reach it. Claude Desktop connects in another way that these steps do not cover.",
  ],
  [
    'A new token',
    'Stopping the server cancels the token and edit permission. Starting it makes a new token: give it to every assistant. Keep Home open while assistants use it.',
  ],
];
export function Troubleshooting(): ReactElement {
  return (
    <Disclosure summary="Troubleshooting and limits">
      <div className="connection-more">
        {answers.map(([what, answer]) => (
          <div key={what}>
            <h3>{what}</h3>
            <Hint>{answer}</Hint>
          </div>
        ))}
        <Hint>
          Setup guides of the makers:{' '}
          <DocumentationLink id="claude-mcp">Claude Code</DocumentationLink>,{' '}
          <DocumentationLink id="codex-mcp">Codex</DocumentationLink>,{' '}
          <DocumentationLink id="opencode-mcp">OpenCode</DocumentationLink>.
        </Hint>
      </div>
    </Disclosure>
  );
}
