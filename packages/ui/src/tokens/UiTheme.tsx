import { useLayoutEffect } from 'react';
export function UiTheme({ theme }: { theme: 'light' | 'dark' | 'system' }): null {
  useLayoutEffect((): (() => void) => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = (): void => {
      document.documentElement.dataset['theme'] =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
    };
    update();
    media.addEventListener('change', update);
    return (): void => {
      media.removeEventListener('change', update);
    };
  }, [theme]);
  return null;
}
