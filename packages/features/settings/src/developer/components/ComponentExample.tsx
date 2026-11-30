import type { ReactElement } from 'react';
import type { ComponentEntry } from './catalog';
import { FieldsExample } from './examples/FieldsExample';
import { ActionsExample } from './examples/ActionsExample';
import { NavigationExample } from './examples/NavigationExample';
import { FeedbackExample } from './examples/FeedbackExample';
import { OverlayExample } from './examples/OverlayExample';
import { ContextExample } from './examples/ContextExample';
import { LayoutExample } from './examples/LayoutExample';
export function ComponentExample({
  entry,
  disabled,
}: {
  entry: ComponentEntry;
  disabled: boolean;
}): ReactElement {
  const props = { id: entry.id, disabled };
  if (entry.group === 'Inputs') return <FieldsExample {...props} />;
  if (entry.group === 'Actions') return <ActionsExample {...props} />;
  if (entry.group === 'Navigation') return <NavigationExample {...props} />;
  if (entry.group === 'Feedback') return <FeedbackExample {...props} />;
  if (entry.group === 'Layout') return <LayoutExample {...props} />;
  if (['dropdown', 'context', 'popover', 'tooltip'].includes(entry.id))
    return <ContextExample {...props} />;
  return <OverlayExample {...props} />;
}
