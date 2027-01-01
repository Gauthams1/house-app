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
const names = (panels: PanelDefinition[], top?: TrayTop): string =>
  list.format([...(top ? [top.title] : []), ...panels.map((p) => p.title)]);
/** One tray beside the drawing: a few panels behind tabs. Closed, it is a rail of icons. */
export function Tray({ side, panels, top }: Props): ReactElement {
  const { layout, narrow, widest, guest } = usePanelController();
  const { tabs, width, mode } = layout[side];
  const open = trayOpen(layout, side, narrow);
  const mine = tabs.flatMap((id) => panels.find((p) => p.id === id) ?? []);
  const lent = side === 'right' && guest !== '';
  const style = { '--tray-width': `${String(Math.min(width, widest))}px` };
  return (
    <aside
      className="tray"
      data-side={side}
      data-float={!narrow && mode === 'float'}
      data-narrow={narrow}
      data-guest={lent}
      aria-label={lent ? guest : names(mine, top)}
      style={style as CSSProperties}
    >
      {(narrow || !open) && (
        <TrayRail side={side} panels={mine}>
          {top?.rail}
        </TrayRail>
      )}
      <div className="tray-box" hidden={!open}>
        {lent ? <GuestBody /> : <TrayHead side={side} panels={mine} top={top} />}
        <PanelBody side={side} hidden={lent} />
      </div>
      {open && <TrayEdge side={side} />}
    </aside>
  );
}
/** What stands above the panels of a tray, and their names. */
function TrayHead({ side, panels, top }: Props): ReactElement {
  const { narrow } = usePanelController();
  return (
    <>
      {!narrow && top?.content}
      <TrayTabs side={side} label={names(panels)} panels={panels} />
    </>
  );
}
/** The panels stay here under a guest, with their search and half-typed values. */
function PanelBody({ side, hidden }: { side: PanelSide; hidden: boolean }): ReactElement {
  const { setBody } = usePanelController();
  return <div className="tray-body" ref={setBody[side]} hidden={hidden} />;
}
function GuestBody(): ReactElement {
  const { guest: ref } = usePanelController().setBody;
  return <div className="tray-guest" ref={ref} />;
}
