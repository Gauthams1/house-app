import { Component } from 'react';
import type { ReactNode } from 'react';
import { StatusMessage } from '@house/ui';
export class DeveloperBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    return this.state.failed ? (
      <StatusMessage error>
        Developer tools could not load. Check the ticket JSON and reload Settings.
      </StatusMessage>
    ) : (
      this.props.children
    );
  }
}
