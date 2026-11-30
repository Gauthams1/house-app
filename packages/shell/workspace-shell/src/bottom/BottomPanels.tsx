import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Icon, Button } from '@house/ui';
import type { IconName } from '@house/ui';
export interface BottomPanel {
  id: string;
  title: string;
  icon: IconName;
  content: ReactNode;
}
export function BottomPanels({ panels }: { panels: BottomPanel[] }): ReactElement {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="house-bottom-panels">
      <nav aria-label="Context panels">
        {panels.map((p) => (
          <Button
            type="button"
            key={p.id}
            aria-expanded={active === p.id}
            aria-controls={'house-bottom-' + p.id}
            onClick={(): void => {
              setActive(active === p.id ? null : p.id);
            }}
          >
            <Icon name={p.icon} />
            {p.title}
          </Button>
        ))}
      </nav>
      {panels.map((p) => (
        <section
          key={p.id}
          id={'house-bottom-' + p.id}
          hidden={active !== p.id}
          aria-label={p.title}
          className="house-bottom-content"
        >
          {p.content}
        </section>
      ))}
    </div>
  );
}
