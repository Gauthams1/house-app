import type { ComponentProps, ReactElement } from 'react';
import { Button, Icon } from '@house/ui';
import type { IconName } from '@house/ui';
type Props = ComponentProps<typeof Button> & {
  icon: IconName;
  label: string;
  /** The words matter more than on other buttons and stay longer. */
  words?: boolean;
};
/** A button of the strip: its words while there is room for them, then its icon. */
export function StripButton({
  icon,
  label,
  words = false,
  ...props
}: Props): ReactElement {
  return (
    <Button
      type="button"
      variant="ghost"
      className="strip-button"
      data-words={words}
      title={label}
      {...props}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </Button>
  );
}
