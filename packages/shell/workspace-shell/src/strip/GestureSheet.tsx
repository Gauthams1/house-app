import type { ReactElement } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@house/ui';
import type { GestureGroup } from '../composition/ShellContext';
interface Props {
  groups: GestureGroup[];
  open: boolean;
  change: (open: boolean) => void;
}
/** Everything you can do with the pointer and the keys, on one sheet. */
export function GestureSheet({ groups, open, change }: Props): ReactElement {
  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent className="gesture-sheet">
        <DialogTitle>Gestures and shortcuts</DialogTitle>
        <div className="gesture-columns">
          {groups.map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              <dl>
                {group.gestures.map(([what, how]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{how}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
