import { TooltipProvider } from '@house/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createRendererStore } from './rendererStore';
import { App } from './App';
import { keepUnsaved } from './projects/useProjectFiles';
import './styles.css';

// Select all outside a field would mark every word of the interface.
document.addEventListener('selectstart', (event): void => {
  if (event.target === document.body) event.preventDefault();
});
const container = document.getElementById('root');
if (!container) throw new Error('Missing application root');
const store = createRendererStore();
window.addEventListener('pagehide', (): void => {
  keepUnsaved(store);
});
createRoot(container).render(
  <StrictMode>
    <Provider store={store}>
      <TooltipProvider delay={400}>
        <App />
      </TooltipProvider>
    </Provider>
  </StrictMode>,
);
