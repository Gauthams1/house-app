import { useState } from 'react';
import type { MouseEvent, ReactElement, ReactNode } from 'react';
import { documentationLinks } from '@house/desktop-bridge';
import type { DocumentationId } from '@house/desktop-bridge';
/** A page of the maker of an assistant. The desktop app opens it in the browser. */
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
      setError(' The page did not open. Copy its address into your browser.');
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
