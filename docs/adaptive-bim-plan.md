# Adaptive Canvas + Precision BIM implementation

Design reference: OpenDesign `explorations/11-adaptive-bim.html`.
This milestone ports its workspace interactions to React inside the existing
sandboxed Electron shell. Redux owns normalized sample entities and history.
Components own transient search, panel visibility and selection UI.

## Delivery order

| Ticket | Slice                    | Dependencies |
| ------ | ------------------------ | ------------ |
| 11     | Shell and appearance     | Foundation   |
| 12     | Selection and inspector  | 11           |
| 13     | Reversible commands      | 12           |
| 14     | Materials and furniture  | 13           |
| 15     | Proposal and impact demo | 13           |
| 16     | Desktop verification     | 11–15        |

## Common entry criteria

- Approved option 11 design and intact source asset inventory.
- Working Electron/React/Redux foundation and public package boundaries.
- Scope is a functional schematic editor, with no unsupported export claims.

## Common exit criteria

- Ticket-specific interaction and regression scenarios verified.
- Format, lint, TypeScript, tests and packaged renderer build all pass.
- Limits remain 200 file lines, 50 function lines, 10 statements, complexity 9.
- Light/dark render review and native app launch checked.
- Verification evidence records actual coverage and remaining limitations.

## Boundaries

Renderer has no Node/Electron/filesystem access. Original assets are preserved;
a single timber texture is bundled as a derived copy for offline rendering.
The project model is session-only. Appearance persists locally.
Issued/draft references demonstrate impact states rather than actual sheet generation.
Type definitions are read only. Assistant is explicitly a scripted proposal demo.

Remaining tickets 02 and 04–10 still cover real geometry,
linked drawings, actual MCP and release signing. This milestone does not close
them merely by porting prototype UI. Completed tickets were removed after
verification; their evidence lives in the verification documents.
