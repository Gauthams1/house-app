import { useLayoutEffect, useState } from 'react';
import type { ReactElement, ReactPortal } from 'react';
import { createPortal } from 'react-dom';
import { panelId, sideOf, tabId, usePanelController } from '@house/panel-system';
import type { PanelRegistration } from '@house/panel-system';
interface Props {
  panels: PanelRegistration[];
}
/** What is behind the tabs. A panel keeps its place, its search and half-typed values. */
export function PanelContents({ panels }: Props): ReactElement {
  return (
    <>
      {panels.map((panel) => (
        <PanelContent key={panel.id} panel={panel} />
      ))}
    </>
  );
}
function PanelContent({
  panel: { id, title, side: usual, content },
}: {
  panel: PanelRegistration;
}): ReactPortal {
  const { layout, bodies } = usePanelController();
  const side = sideOf(layout, id) ?? usual;
  const body = bodies[side];
  // React draws into this element for good, so moving it to the other tray changes nothing.
  const [host] = useState(() => document.createElement('div'));
  useLayoutEffect(() => {
    if (body && host.parentElement !== body) moveInto(body, host);
  }, [body, host]);
  return createPortal(
    <div
      id={panelId(id)}
      className="tray-panel"
      role="tabpanel"
      aria-labelledby={tabId(id)}
      hidden={layout[side].active !== id}
    >
      <h2 className="sr-only">{title}</h2>
      {content}
    </div>,
    host,
  );
}
/** An element that leaves the page loses its scroll position, and so do all within it. */
function moveInto(body: HTMLElement, host: HTMLElement): void {
  const scrolled = Array.from(host.querySelectorAll('*'))
    .filter((element) => element.scrollTop > 0)
    .map((element) => ({ element, top: element.scrollTop }));
  body.append(host);
  for (const { element, top } of scrolled) element.scrollTop = top;
}
