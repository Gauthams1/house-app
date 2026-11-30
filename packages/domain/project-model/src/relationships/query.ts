import type { ModelElement } from '../element-schema';
export interface ElementRelationship {
  source: string;
  kind:
    | 'bounded-by-wall'
    | 'opening-in-wall'
    | 'attached-to'
    | 'contained-in-level'
    | 'member-of-space'
    | 'opening-on-room-edge'
    | 'connects-level'
    | 'uses-asset'
    | 'connects-space'
    | 'void-in-space';
  target: string;
  detail?: string;
}
export function elementRelationships(elements: ModelElement[]): ElementRelationship[] {
  return elements.flatMap(relationsFor);
}
function relationsFor(e: ModelElement): ElementRelationship[] {
  return [
    ...optional(e.id, 'contained-in-level', e.levelId),
    ...optional(e.id, e.kind === 'void' ? 'void-in-space' : 'member-of-space', e.roomId),
    ...spaceConnections(e),
    ...boundaryConnections(e),
    ...optional(e.id, 'uses-asset', e.assetId),
    ...(e.attachment
      ? [
          {
            source: e.id,
            kind: 'attached-to' as const,
            target: e.attachment.hostId,
            detail: e.attachment.frame,
          },
        ]
      : []),
    ...(e.opening
      ? [
          {
            source: e.id,
            kind: 'opening-on-room-edge' as const,
            target: e.opening.roomId,
            detail: e.opening.wall,
          },
        ]
      : []),
    ...(e.circulation
      ? [e.circulation.from, e.circulation.to].map((target): ElementRelationship => ({
          source: e.id,
          kind: 'connects-level',
          target,
        }))
      : []),
  ];
}
function optional(
  source: string,
  kind: ElementRelationship['kind'],
  target: string | undefined,
): ElementRelationship[] {
  return target ? [{ source, kind, target }] : [];
}
export function attachmentDependents(
  elements: ModelElement[],
  id: string,
): ModelElement[] {
  const children = new Map<string, ModelElement[]>();
  for (const e of elements) {
    if (e.attachment)
      children.set(e.attachment.hostId, [
        ...(children.get(e.attachment.hostId) ?? []),
        e,
      ]);
  }
  const queue = [...(children.get(id) ?? [])],
    seen = new Set([id]);
  for (const e of queue) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    queue.push(...(children.get(e.id) ?? []));
  }
  return queue.filter((e, i) => queue.findIndex((item) => item.id === e.id) === i);
}

function spaceConnections(e: ModelElement): ElementRelationship[] {
  return e.kind === 'door' && e.opening
    ? [
        ...optional(e.id, 'connects-space', e.opening.roomId),
        ...optional(e.id, 'connects-space', e.opening.destinationId),
      ]
    : [];
}

function boundaryConnections(e: ModelElement): ElementRelationship[] {
  return [
    ...Object.entries(e.wallBindings ?? {}).map(([edge, id]): ElementRelationship => ({
      source: e.id,
      kind: 'bounded-by-wall',
      target: id,
      detail: edge,
    })),
    ...optional(e.id, 'opening-in-wall', e.opening?.hostWallId),
  ];
}
