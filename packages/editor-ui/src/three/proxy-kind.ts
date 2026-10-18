import { assetCatalog } from '@house/project-model';
import type { Element } from '@house/editor-state';
export function proxyOnly(e: Element): boolean {
  if (e.kind !== 'furniture' || e.assetId === 'VEH-CAR') return false;
  const id = e.assetId ?? (e.id === 'F01' && e.name === 'Sofa' ? 'FUR-001-ALT' : '');
  const asset = assetCatalog.find((a): boolean => a.id === id);
  return !asset?.model && asset?.kind !== 'builtin';
}
