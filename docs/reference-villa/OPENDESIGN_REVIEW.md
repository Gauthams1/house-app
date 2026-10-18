# Reference villa — review evidence

Design-only isolated authoring flow. Entry `index.html`; preview path `reference-villa/index.html`. Existing prototype artifacts and supplied reference image are preserved.

## Intent and scope

This is a focused architectural-element/void authoring design, using House's approved canvas and rails. It models the adapted programme at Basement −3.30, Ground 0, First +3.45 and roof +6.50; roof is not an extra storey. Reference shown beside app geometry. Typed slab/column/canopy/site components replace generic furniture-box stand-ins.

## Explicit limitations

The component command adapter, isolated persistence and reversible edits are local browser fixtures, not integration with production Redux. No native project library, Electron, actual file workflow, GPU render, AI, authentication or provider connection. Axon is SVG; surface thickness, material fidelity, exact glazing/soffit/stone detailing and exact construction geometry are incomplete. Section is schematic; its opening interval follows the void but it is not a general section engine.

Ramp is visibly unresolved (1:8 conceptual run/drop, no turning/landing/drainage/clearance solution). Stair links are conceptual with treads, without landing/headroom/slab opening resolution. Site planting is massing, not species design. Source imperial labels are ignored; adapted metrics are inferred. No regulatory approval or buildability claims.

## Verification

Verification results and final rendered inspection are recorded after checks below. Model tests cover positive and negative transactions, not just visual presence. DOM tests are jsdom event simulation, not real browser pointer/VoiceOver testing. Native/GPU flows remain outside this run.

### Final evidence

- 20 state/geometry/DOM checks passed (`checks.cjs`, `verification.json`), including all seeded component validations, exact adapted plot area, no extra occupied floor, requested types, subtractive opening, adjacent stair links, ramp drop/run, atomic update/undo, invalid void rollback, stale/read-only/error guards, removal differences, new-project preservation, view handlers and reference integrity.
- All three JS files passed syntax checks. All runtime dependencies are local, with the reference shown at its intrinsic 1536:1024 ratio. No SVG icon elements are generated.
- One actual light desktop render inspected: both labelled rails, Build element palette, selected First slab void editor, plan labels, reference comparison and status are readable with independent inspector scrolling. A session-only storage notice appeared correctly in the rendered environment; the working study remained available.
- Source review following render aligned the First stair lobby with the B/G stair footprint, made ramp slope warnings respond to edited run, and required stair rise/source to match linked elevations. Affected state tests reran successfully. These targeted adjustments did not redesign the shell.
- Dark semantic tokens and theme toggle were source/DOM reviewed; dark screenshot and native keyboard/pointer/VoiceOver review were not run. No real browser automation or native/GPU verification is claimed.
- Final targeted checks also made Undo/Redo revision numbers monotonic (so old captured forms stay stale), aligned the schematic section gap with edited void Y/depth, and gave the north boundary an explicit gate break. State/DOM tests remained passing.
