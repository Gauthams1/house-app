# House tickets

Canonical tickets are JSON. Open Settings → General → Developer mode, then Tickets,
to browse scope and record local manual acceptance results. Developer mode defaults
off. See [verification and limits](../developer/VERIFICATION.md).

Use [the delivery plan](../plan.md) to take related tickets together. Batch JSON
records define dependencies, verification and one commit per completed work item.

One file per ticket; keep IDs and criterion IDs stable. Change source metadata in the
repository, then let normal development hot reload/build update the catalog. Do not
recreate tickets removed as completed. Retired audit records are historical and are
excluded from the default active-work view.

## Schema and checks

The authoritative runtime schema is
packages/settings/src/developer/tickets/schema.ts. The catalog loads docs/tickets
JSON recursively and validates it. `pnpm test` validates IDs/criteria and checks the
migration's preserved text/checksums. `pnpm check` also builds the actual UI.

New JSON tickets need no Markdown predecessor or source checksum. For example:

```json
{
  "schemaVersion": 1,
  "id": "EXAMPLE01",
  "title": "A concrete outcome",
  "status": "planned",
  "priority": "untriaged",
  "area": "product",
  "dependencies": [],
  "acceptanceCriteria": [
    {
      "id": "EXAMPLE01-AC01",
      "description": "State the expected observable behavior."
    }
  ],
  "sections": [{ "heading": "Scope", "text": "Describe the complete vertical slice." }]
}
```

Allowed status: planned, partial, verification, completed, retired, parent, deferred.
Priority: high, normal, untriaged. Optional audit metadata preserves review date,
disposition, remaining reason and evidence references. Optional source metadata is
reserved for migrated Markdown provenance. Preserve migrated sections/checksums;
add/update the structured acceptance criteria when the current scope changes.

## Manual verification

Local outcome/notes are separate from source status. Export ticket & results makes
a portable JSON snapshot; it does not edit source or imply CI execution. Changing
acceptance criteria/status/audit invalidates prior local checks so they cannot
silently certify a different requirement. Export old notes before clearing them.
Do not mark source status completed until the required evidence actually exists.
