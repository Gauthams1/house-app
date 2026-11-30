import { useState } from 'react';
import type { ReactElement, ReactNode, MouseEvent } from 'react';
import { documentationLinks } from '@house/desktop-bridge';
import type { DocumentationId } from '@house/desktop-bridge';
export function DocumentationLink({
  id,
  children,
}: {
  id: DocumentationId;
  children: ReactNode;
}): ReactElement {
  const [error, setError] = useState('');
  function open(event: MouseEvent<HTMLAnchorElement>): void {
    if (!window.houseDesktop) return;
    event.preventDefault();
    void window.houseDesktop.openDocumentation(id).catch(() => {
      setError('Could not open documentation. Copy the link address to your browser.');
    });
  }
  return (
    <>
      <a href={documentationLinks[id]} target="_blank" rel="noreferrer" onClick={open}>
        {children}
      </a>
      {error && <span role="alert">{error}</span>}
    </>
  );
}
