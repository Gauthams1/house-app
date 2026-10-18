import { Button, Disclosure } from '@house/ui';
import type { ReactElement } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
export function ArrivalLinks({
  select,
}: {
  select: (id: string) => void;
}): ReactElement | null {
  const { elements, activeLevel } = useWorkspace();
  const dispatch = useEditorDispatch();
  const arrivals = elements.filter((e): boolean => e.circulation?.to === activeLevel);
  if (!arrivals.length) return null;
  return (
    <Disclosure defaultOpen summary={<> Arriving stairs & ramps </>}>
      {arrivals.map((e): ReactElement => (
        <Button
          type="button"
          key={e.id}
          onClick={(): void => {
            dispatch(activeLevelChanged(e.levelId ?? 'G'));
            select(e.id);
          }}
        >
          {e.id} · edit on {e.circulation?.from}
        </Button>
      ))}
    </Disclosure>
  );
}
