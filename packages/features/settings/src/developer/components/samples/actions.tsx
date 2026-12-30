import type { ReactElement } from 'react';
import { Button, Icon, IconButton } from '@house/ui';
import type { Family, SampleProps } from '../family';
const kinds = [
  ['Default', 'outline', 'default'],
  ['Next step', 'default', 'default'],
  ['Quiet', 'ghost', 'default'],
  ['Delete', 'destructive', 'default'],
  ['Large', 'outline', 'lg'],
] as const;
/** What the pointer and the keyboard do to a button, held still. */
const states = [
  ['Hover', 'bg-hover'],
  ['Focus', 'outline-2 outline-offset-2 outline-ink outline-solid'],
  ['Pressed', 'translate-px'],
] as const;
function Buttons({ act }: SampleProps): ReactElement {
  return (
    <>
      {kinds.map(([label, variant, size]) => (
        <div className="settings-line" key={label}>
          <Button variant={variant} size={size} onClick={act}>
            {label}
          </Button>
          <Button variant={variant} size={size} disabled>
            Disabled
          </Button>
        </div>
      ))}
      {states.map(([label, look]) => (
        <div className="component-state" key={label}>
          {label}
          <Button className={look} onClick={act}>
            Example
          </Button>
        </div>
      ))}
      <div className="component-state">
        Chosen
        <Button aria-pressed onClick={act}>
          Example
        </Button>
      </div>
    </>
  );
}
function IconButtons({ act }: SampleProps): ReactElement {
  return (
    <>
      <div className="settings-line">
        <IconButton icon="find" label="Find" onClick={act} />
        <IconButton icon="add" label="Add" aria-expanded onClick={act} />
        <IconButton icon="plan" label="Plan" aria-pressed onClick={act} />
        <IconButton icon="undo" label="Undo" disabled />
      </div>
      <div className="settings-line">
        <Icon name="door" />
        <Icon name="door" className="component-icon" />
      </div>
    </>
  );
}
function Links({ act }: SampleProps): ReactElement {
  return (
    <Button variant="link" className="w-fit px-0" onClick={act}>
      Open Connections
    </Button>
  );
}
export const actions: Family[] = [
  { name: 'Buttons', parts: 'Button', Sample: Buttons },
  { name: 'Icons and icon buttons', parts: 'Icon, IconButton', Sample: IconButtons },
  { name: 'Links', parts: 'Button', Sample: Links },
];
