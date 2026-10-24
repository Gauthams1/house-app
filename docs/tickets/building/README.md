# Building workflow implementation backlog

31 new tickets created after the OpenDesign building workflow was generated and
reviewed. The building feature paths are implemented; manual/native acceptance
remains open. Completed tickets removed by the user remain removed.

Design: house-architecture-bim/building-design/index.html.
Research: [building research](../../building-research.md).
Checks: [acceptance matrix](../../building-acceptance-matrix.md).
Architecture/performance: [integration notes](../../building-integration-notes.md).
Implementation: [verified results and limitations](../../building-implementation-verification.md).
Visual evidence: [design review](../../building-design-review.md).

Execution order: document/history/storage → site and footprint → levels/ownership →
finishes/walls/windows → slabs/circulation → views/setup/conflicts → exports/MCP →
performance/theme/native acceptance. Implement small complete vertical slices.

| Ticket                                                                 | Outcome                                                | Dependencies                                               | Status                        |
| ---------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------- |
| [HB01](HB01-canonical-building-document-and-legacy-migration.json)     | Canonical building document and legacy migration       | Reviewed OpenDesign building workflow                      | implemented; acceptance open  |
| [HB02](HB02-atomic-whole-document-history.json)                        | Atomic whole-document history                          | HB01                                                       | implemented; acceptance open  |
| [HB03](HB03-complete-project-save-recovery-and-native-sync.json)       | Complete project save, recovery and native sync        | HB01, HB02                                                 | implemented; acceptance open  |
| [HB04](HB04-measured-plot-boundary-editor.json)                        | Measured plot boundary editor                          | HB01, HB02                                                 | implemented; acceptance open  |
| [HB05](HB05-setbacks-north-and-buildable-envelope.json)                | Setbacks, north and buildable envelope                 | HB04                                                       | implemented; acceptance open  |
| [HB06](HB06-house-footprint-placement-within-the-plot.json)            | House footprint placement within the plot              | HB04, HB05                                                 | implemented; acceptance open  |
| [HB07](HB07-move-and-rotate-a-whole-house.json)                        | Move and rotate a whole house                          | HB06, HB02                                                 | implemented; acceptance open  |
| [HB08](HB08-level-creation-and-elevation-editing.json)                 | Level creation and elevation editing                   | HB01, HB02                                                 | implemented; acceptance open  |
| [HB09](HB09-duplicate-populated-floor-with-remapped-hosts.json)        | Duplicate populated floor with remapped hosts          | HB08                                                       | implemented; acceptance open  |
| [HB10](HB10-level-deletion-impact-and-reassignment.json)               | Level deletion impact and reassignment                 | HB08, HB09                                                 | implemented; acceptance open  |
| [HB11](HB11-floor-scoped-project-browser-and-editing.json)             | Floor-scoped project browser and editing               | HB08                                                       | implemented; acceptance open  |
| [HB12](HB12-per-floor-room-and-asset-placement.json)                   | Per-floor room and asset placement                     | HB11, HB06                                                 | implemented; acceptance open  |
| [HB13](HB13-independent-interior-and-facade-finishes.json)             | Independent interior and facade finishes               | HB12                                                       | implemented; acceptance open  |
| [HB14](HB14-wall-thickness-height-and-shared-ownership.json)           | Wall thickness, height and shared ownership            | HB12                                                       | implemented; acceptance open  |
| [HB15](HB15-hosted-window-schema-and-validation.json)                  | Hosted window schema and validation                    | HB14                                                       | implemented; acceptance open  |
| [HB16](HB16-actual-window-voids-frames-and-glazing.json)               | Actual window voids, frames and glazing                | HB15                                                       | implemented; acceptance open  |
| [HB17](HB17-window-inspector-and-pointer-placement.json)               | Window inspector and pointer placement                 | HB15, HB16                                                 | implemented; acceptance open  |
| [HB18](HB18-floor-slabs-and-circulation-openings.json)                 | Floor slabs and circulation openings                   | HB14, HB08                                                 | implemented; acceptance open  |
| [HB19](HB19-stair-connection-and-dimension-calculations.json)          | Stair connection and dimension calculations            | HB08                                                       | implemented; acceptance open  |
| [HB20](HB20-stair-geometry-landings-and-headroom.json)                 | Stair geometry, landings and headroom                  | HB19, HB18                                                 | implemented; acceptance open  |
| [HB21](HB21-stair-placement-and-linked-floor-editing.json)             | Stair placement and linked-floor editing               | HB20, HB11                                                 | implemented; acceptance open  |
| [HB22](HB22-ramp-connection-and-slope-calculations.json)               | Ramp connection and slope calculations                 | HB08                                                       | implemented; acceptance open  |
| [HB23](HB23-ramp-mesh-landings-and-placement.json)                     | Ramp mesh, landings and placement                      | HB22, HB18, HB11                                           | implemented; acceptance open  |
| [HB24](HB24-stacked-building-interior-exterior-and-cutaway-views.json) | Stacked building, interior, exterior and cutaway views | HB11, HB16, HB20, HB23                                     | implemented; acceptance open  |
| [HB25](HB25-building-setup-and-new-house-wizard.json)                  | Building setup and new-house wizard                    | HB06, HB08, HB11                                           | implemented; acceptance open  |
| [HB26](HB26-selectable-building-conflict-review.json)                  | Selectable building conflict review                    | HB05, HB15, HB20, HB23                                     | implemented; acceptance open  |
| [HB27](HB27-per-floor-drawings-and-building-schedules.json)            | Per-floor drawings and building schedules              | HB24, HB14, HB03                                           | implemented; acceptance open  |
| [HB28](HB28-mcp-building-contracts-and-guarded-commands.json)          | MCP building contracts and guarded commands            | HB01, HB02, HB03                                           | implemented; acceptance open  |
| [HB29](HB29-multi-floor-rendering-and-asset-performance.json)          | Multi-floor rendering and asset performance            | HB24                                                       | implemented; acceptance open  |
| [HB30](HB30-theme-keyboard-and-scenario-acceptance.json)               | Theme, keyboard and scenario acceptance                | HB25, HB26, HB24                                           | implemented; acceptance open  |
| [HB31](HB31-native-four-level-end-to-end-acceptance.json)              | Native four-level end-to-end acceptance                | HB03, HB09, HB10, HB17, HB21, HB23, HB27, HB28, HB29, HB30 | open; native evidence pending |

## Completion gate

No ticket closes on prototype evidence alone. Each records actual test outcomes,
entry/exit criteria and native/browser limitations. HB31 gates the full journey:
plot → house → ground/basement/upper floors → interiors/facade → windows → stairs/ramp
→ plan/3D review → Undo/Redo → save/restart. Track unsupported landings, slab openings,
headroom or wall ownership explicitly rather than displaying a completed house.
