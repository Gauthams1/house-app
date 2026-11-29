import type { ModelElement } from '../element-schema';
import { traitsOf } from '../element-schema';
import { attachmentSupported } from './geometry';
export function assertCompatible(e: ModelElement, host: ModelElement): void {
  if (!attachmentSupported(e) || dedicatedHost(host))
    throw new Error(`${e.id}: this element uses dedicated hosting or circulation rules.`);
  if ((e.levelId ?? 'G') !== (host.levelId ?? 'G'))
    throw new Error(`${e.id}: host must be on the same level.`);
  if (unknownTop(e, host))
    throw new Error(`${e.id}: set the host height before using its top reference.`);
  if (anchorsConflict(e, host))
    throw new Error(`${e.id}: site and building anchors must match.`);
}
function dedicatedHost(e: ModelElement): boolean {
  return !traitsOf(e).attachmentHost;
}
function anchorsConflict(e: ModelElement, host: ModelElement): boolean {
  return (
    !!e.architecture &&
    !!host.architecture &&
    e.architecture.anchor !== host.architecture.anchor
  );
}

function unknownTop(e: ModelElement, host: ModelElement): boolean {
  return (
    e.attachment?.frame === 'top' && host.height === undefined && host.kind !== 'room'
  );
}
