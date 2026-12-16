import { assetCatalog } from '@house/project-model';
import type { Element } from '@house/editor-state';
export function assetFurniture(e: Element): boolean {
  return e.kind === 'furniture' && e.assetId !== 'VEH-CAR';
}
export function proxyOnly(e: Element): boolean {
  if (!assetFurniture(e)) return false;
  const id =
    resolveSceneAsset(e).assetId ??
    (e.id === 'F01' && e.name === 'Sofa' ? 'FUR-001-ALT' : '');
  const asset = assetCatalog.find((a): boolean => a.id === id);
  return !asset?.model && asset?.kind !== 'builtin';
}

// Resolve only the named measured placeholders from legacy residential studies.
// Keep the original document and any explicitly assigned catalog ID untouched.
const replacements: [RegExp, string][] = [
  [/\bbed\b/i, 'BUILTIN-BED'],
  [/\bvanity\b/i, 'BUILTIN-VANITY'],
  [/\bwardrobe\b/i, 'BUILTIN-CABINET'],
  [/\b(counter|island)\b/i, 'BUILTIN-KITCHEN'],
  [/\bWC\b/i, 'KIT-004'],
  [/\bshower\b/i, 'KIT-006'],
  [/inverter and pump/i, 'SRV-003'],
];

export function resolveSceneAsset(e: Element): Element {
  if (e.assetId) return e;
  if (e.architecture?.type === 'solar') return { ...e, assetId: 'SITE-001' };
  if (e.architecture?.type === 'light' && /downlight/i.test(e.name))
    return { ...e, assetId: 'LGT-005' };
  return measuredAsset(e);
}

function measuredAsset(e: Element): Element {
  if (e.kind !== 'furniture' || !e.name.endsWith('(measured proxy)')) return e;
  const id = replacements.find(([pattern]) => pattern.test(e.name))?.[1];
  return id ? { ...e, assetId: id } : e;
}
