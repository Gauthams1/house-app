import type { ReactElement, ReactNode } from 'react';
import { sectionTitle } from '../registry/settings-groups';
interface Props {
  /** Id of the section, which names the page. */
  id: string;
  /** What you can change. */
  children: ReactNode;
  /** What it changes, drawn or in words. */
  result?: ReactNode;
  /** On a narrow window a drawing stands above the form, everything else below it. */
  drawing?: boolean;
}
export function Page({ id, children, result, drawing = false }: Props): ReactElement {
  return (
    <main
      id="main-content"
      className="settings-main"
      data-page={id}
      data-drawing={drawing || undefined}
      aria-labelledby="settings-title"
    >
      <div className="settings-form">
        <h1 id="settings-title">{sectionTitle(id)}</h1>
        {children}
      </div>
      {result}
    </main>
  );
}
