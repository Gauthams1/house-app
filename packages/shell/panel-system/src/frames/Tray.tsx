import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { PanelDefinition, PanelSide } from '../contracts/panels';
import { usePanelController } from '../state/PanelContext';
import { trayOpen } from '../state/tray-layout';
import { TrayEdge } from './TrayEdge';
import { TrayRail } from './TrayRail';
import { TrayTabs } from './TrayTabs';
export interface TrayTop {
  /** What it is, for the name of the tray: Floors. */
  title: string;
  content: ReactNode;
  /** The same in short, for the rail. */
  rail: ReactNode;
}
interface Props {
  side: PanelSide;
  panels: PanelDefinition[];
  /** Stands above the tabs, whatever panel is in front. */
  top?: TrayTop | undefined;
}
const list = new Intl.ListFormat('en-GB');
/** One tray beside the drawing: a few panels behind tabs. Closed, it is a rail of icons. */
export function Tray({ side, panels, top }: Props): ReactElement {
  const { layout, narrow, widest, setBody } = usePanelController();
  const { tabs, width, mode } = layout[side];
  const open = trayOpen(layout, side, narrow);
  const mine = tabs.flatMap((id) => panels.find((p) => p.id === id) ?? []);
  const titles = mine.map((p) => p.title);
  const style = { '--tray-width': `${String(Math.min(width, widest))}px` };
  return (
    <aside
      className="tray"
      data-side={side}
      data-float={!narrow && mode === 'float'}
      data-narrow={narrow}
      aria-label={list.format([...(top ? [top.title] : []), ...titles])}
      style={style as CSSProperties}
    >
      {(narrow || !open) && (
        <TrayRail side={side} panels={mine}>
          {top?.rail}
        </TrayRail>
      )}
      <div className="tray-box" hidden={!open}>
        {!narrow && top?.content}
        <TrayTabs side={side} label={list.format(titles)} panels={mine} />
        <div className="tray-body" ref={setBody[side]} />
      </div>
      {open && <TrayEdge side={side} />}
    </aside>
  );
}
