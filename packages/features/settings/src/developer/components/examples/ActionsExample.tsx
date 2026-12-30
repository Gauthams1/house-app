import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button, Icon, IconButton, StatusMessage } from '@house/ui';
export function ActionsExample({
  id,
  disabled,
}: {
  id: string;
  disabled: boolean;
}): ReactElement {
  const [count, setCount] = useState(0);
  return (
    <div>
      <div className="developer-actions">
        {id === 'icons' ? (
          <>
            <Icon name="build" />
            <Icon name="settings" />
            <IconButton
              icon="project"
              label="Example home action"
              disabled={disabled}
              onClick={(): void => {
                setCount(count + 1);
              }}
            />
          </>
        ) : (
          (['default', 'outline', 'secondary', 'ghost', 'destructive'] as const).map(
            (variant) => (
              <Button
                key={variant}
                variant={variant}
                disabled={disabled}
                type="button"
                onClick={(): void => {
                  setCount(count + 1);
                }}
              >
                {variant}
              </Button>
            ),
          )
        )}
      </div>
      <StatusMessage>{count} example actions</StatusMessage>
    </div>
  );
}
