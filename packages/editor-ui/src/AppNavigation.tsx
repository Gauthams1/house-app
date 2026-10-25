import { ProjectFileMenu } from './files/ProjectFileMenu';
import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { usePreferences } from '@house/editor-react';
export type AppPage = 'home' | 'design' | 'settings';
interface Props {
  page: AppPage;
  navigate: (page: AppPage) => void;
}
export function AppNavigation({ page, navigate }: Props): ReactElement {
  const p = usePreferences();
  const initials = p.author
    .split(/\s+/)
    .map((word): string => word[0] ?? '')
    .join('')
    .slice(0, 2);
  return (
    <header className="app-navigation">
      <Button
        type="button"
        className="brand"
        aria-label="Home · project library"
        onClick={(): void => {
          navigate('home');
        }}
      >
        <img
          className="brand-mark"
          src="./brand/home-icon.svg"
          alt=""
          width="32"
          height="32"
        />
        <span>Home</span>
      </Button>
      <nav aria-label="Main">
        {(['home', 'design', 'settings'] as const).map((item): ReactElement => (
          <Button
            type="button"
            key={item}
            aria-current={page === item ? 'page' : undefined}
            onClick={(): void => {
              navigate(item);
            }}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </Button>
        ))}
      </nav>
      <span className="office-name">{p.office}</span>
      {window.houseDesktop?.files && <ProjectFileMenu />}
      <span className="author-avatar" title={p.author}>
        {initials}
      </span>
    </header>
  );
}
