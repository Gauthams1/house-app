import type { ReactElement } from 'react';
import { PlotFields } from './PlotFields';
import { SiteFields } from './SiteFields';

/** Plot and site settings, grouped so the building panel stays compact. */
export function PlotSection(): ReactElement {
  return (
    <>
      <PlotFields />
      <SiteFields />
    </>
  );
}
