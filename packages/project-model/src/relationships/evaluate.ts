import type { ModelElement } from '../element-schema';
import { elementOffset, localPlacement, placeAttached } from './geometry';
import { assertCompatible } from './compatibility';
export function resolveAttachments(elements: ModelElement[]): ModelElement[] {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const children = new Map<string, string[]>();
  const queue = elements.filter((e) => !e.attachment).map((e) => e.id);
  for (const e of elements) indexAttachment(e, byId, children);
  evaluateQueue(queue, byId, children);
  if (queue.length !== elements.length)
    throw new Error('Attachment cycle: detach or choose another host.');
  return elements.map((e) => byId.get(e.id) ?? e);
}
function indexAttachment(
  e: ModelElement,
  all: Map<string, ModelElement>,
  children: Map<string, string[]>,
): void {
  if (!e.attachment) return;
  const host = all.get(e.attachment.hostId);
  if (!host || host.id === e.id)
    throw new Error(`${e.id}: choose an existing different host.`);
  assertCompatible(e, host);
  children.set(host.id, [...(children.get(host.id) ?? []), e.id]);
}
function evaluateQueue(
  queue: string[],
  all: Map<string, ModelElement>,
  children: Map<string, string[]>,
): void {
  for (const hostId of queue) {
    const host = all.get(hostId);
    if (!host) continue;
    for (const id of children.get(hostId) ?? []) {
      const e = all.get(id);
      if (e) all.set(id, placeAttached(e, host));
      queue.push(id);
    }
  }
}
export function validAttachments(elements: ModelElement[]): boolean {
  try {
    const resolved = resolveAttachments(elements);
    return elements.every((e, i) => !e.attachment || samePlacement(e, resolved[i]));
  } catch {
    return false;
  }
}
function samePlacement(a: ModelElement, b: ModelElement | undefined): boolean {
  return (
    !!b &&
    [
      a.x - b.x,
      a.y - b.y,
      a.rotation - b.rotation,
      elementOffset(a) - elementOffset(b),
    ].every((v) => Math.abs(v) < 1e-6)
  );
}
export function rebaseAttachment(e: ModelElement, all: ModelElement[]): ModelElement {
  const host = all.find((h) => h.id === e.attachment?.hostId);
  return host && e.attachment
    ? {
        ...e,
        attachment: {
          ...e.attachment,
          local: localPlacement(e, host, e.attachment.frame),
        },
      }
    : e;
}
