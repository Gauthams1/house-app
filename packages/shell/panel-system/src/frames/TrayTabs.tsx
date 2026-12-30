import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Icon, Tabs, TabsList, TabsTrigger } from '@house/ui';
import type { PanelDefinition, PanelSide } from '../contracts/panels';
import { panelId, tabId } from '../accessibility/focus';
import { usePanelController } from '../state/PanelContext';
import { TrayMenu } from './TrayMenu';
import { useTabFit } from './useTabFit';
interface Props {
  side: PanelSide;
  label: string;
  panels: PanelDefinition[];
}
/** The names of the panels in a tray. Names that do not fit become icons. */
export function TrayTabs({ side, label, panels }: Props): ReactElement {
  const { layout, dispatch } = usePanelController();
  const { active } = layout[side];
  const list = useRef<HTMLDivElement>(null);
  const content = panels.map((p) => `${p.id} ${String(p.count ?? '')}`).join();
  const fit = useTabFit(list, `${active}: ${content}`);
  return (
    <div className="tray-head">
      <Tabs
        className="tray-tabs"
        value={active}
        onValueChange={(id: string): void => {
          dispatch({ type: 'open', id });
        }}
      >
        <TabsList
          ref={list}
          variant="line"
          activateOnFocus
          data-fit={fit}
          aria-label={label}
        >
          {panels.map((panel) => (
            <TrayTab key={panel.id} panel={panel} named={fit === 'names'} />
          ))}
        </TabsList>
      </Tabs>
      <TrayMenu side={side} panels={panels} />
    </div>
  );
}
function TrayTab({
  panel: { id, title, icon, count },
  named,
}: {
  panel: PanelDefinition;
  named: boolean;
}): ReactElement {
  // What the tab says when its name is not there to read.
  const spoken = count ? `${title} ${String(count)}` : title;
  return (
    <TabsTrigger
      value={id}
      id={tabId(id)}
      aria-controls={panelId(id)}
      aria-label={named ? undefined : spoken}
      title={named ? undefined : title}
    >
      <Icon name={icon} />
      <span className="tab-name">{title}</span>{' '}
      {count ? <span className="tray-count">{count}</span> : null}
    </TabsTrigger>
  );
}
