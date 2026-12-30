import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { ProjectFileMenu } from '../files/ProjectFileMenu';
import { BrandMark } from './BrandMark';
import { ThemeSwitch } from './ThemeSwitch';
export type AppPage = 'home' | 'design' | 'settings';
const pages: [AppPage, string][] = [
  ['home', 'Projects'],
  ['design', 'Design'],
  ['settings', 'Settings'],
];
interface Props {
  page: AppPage;
  navigate: (page: AppPage) => void;
  /** Receives the element that <BarSlot> of the page on screen fills. */
  slot: (element: HTMLElement | null) => void;
}
/** One bar for every page: where you are, then whatever the page puts into its slot. */
export function AppBar({ page, navigate, slot }: Props): ReactElement {
  return (
    <header className="app-bar" data-page={page}>
      <span className="app-brand">
        <BrandMark />
        <b>Home</b>
      </span>
      <nav aria-label="Main">
        {pages.map(([id, label]) => (
          <Button
            type="button"
            variant="ghost"
            key={id}
            aria-current={page === id ? 'page' : undefined}
            onClick={(): void => {
              navigate(id);
            }}
          >
            {label}
          </Button>
        ))}
      </nav>
      <div className="app-bar-slot" ref={slot} />
      {window.houseDesktop?.files && <ProjectFileMenu />}
      <ThemeSwitch />
    </header>
  );
}
