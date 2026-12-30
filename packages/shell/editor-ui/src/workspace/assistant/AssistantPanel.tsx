import type { ReactElement } from 'react';
import { Access } from './Access';
import { SampleSuggestion } from './SampleSuggestion';
/** Whether assistants may connect to Home, and a sample of what they can suggest. */
export function AssistantPanel(): ReactElement {
  return (
    <div className="assist">
      <h2>Assistant</h2>
      <Access />
      <SampleSuggestion />
    </div>
  );
}
