# Front and site visual audit — 17 October 2026

Scope: actual browser app, North Garden Villa — material study, 175 elements,
three levels, revision 2, no model undo entries. Existing OpenDesign reference-villa
and render-studio design authority retained. This is a visual audit, not an assertion
that the scene is photorealistic or geometrically construction-ready.

## What is working

- Broad horizontal roof and veranda overhangs establish a coherent residential mass.
- Warm plaster, timber accents and restrained metal frames form a compatible palette.
- Gate slats now have readable openings; the gates no longer look like solid panels.
- Neutral concrete ramp is clearly differentiated from lawn and indoor finishes.
- Building, boundary and site are readable together from an elevated entry view.
- Roof solar panels, balcony and room levels provide useful spatial cues.

## Findings and priority

| Priority | Finding                                              | Evidence / confidence                                                                                                                                                                                 | Required improvement                                                                                                                                                                                                                                                   |
| -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | Small checker-like patches on the ground             | Visible with direct sunlight; persist with contact shading disabled; disappear at sun strength zero. Confirmed cast-shadow contribution, not proof of broken floor textures.                          | Inspect railing, frame and canopy shadow casters; tune softness against a fixed camera. Preserve legitimate shadows, avoid hiding them with a flat bright material.                                                                                                    |
| P1       | Large rectangular ground tone changes and black gaps | Remain with sun off. Source contains a 24%-opaque plane, discrete lawns/paths/terraces and below-grade rooms/apron. Ground-layer contribution is plausible; exact polygon attribution not yet proven. | Establish continuous grade coverage and coherent surface boundaries. Prevent unintended underground geometry showing through exterior context while retaining ramp opening and basement/cutaway access. Validate overlap/depth ordering before changing opacity again. |
| P1       | Glazing reads as hazy translucent sheets             | Actual close-up shows blurred furnishings across most large panes, reducing facade depth. Physical transmission is enabled; appearance is still poor.                                                 | Review transmission resolution, roughness and environment contribution using a fixed crop; add appropriate frame/mullion detail. Preserve clear interior visibility with believable reflection.                                                                        |
| P2       | Roof surface has a green cast                        | Observed with sunlight on and off. Environment/material contribution suspected, not isolated.                                                                                                         | Check assigned finish and HDR contribution independently; roof should read as intentional neutral finish unless explicitly green.                                                                                                                                      |
| P2       | Planting resembles repeated small parasols           | Identical procedural crowns and spacing are conspicuous at close range.                                                                                                                               | Improve silhouettes and size/rotation variation with preserved assets; avoid indiscriminate loading of heavy vegetation.                                                                                                                                               |
| P2       | Material detail is uneven                            | Timber and tile read better than broad blank walls, edges and site surfaces.                                                                                                                          | Review real material scale and continuity at joins; retain deliberate contrast between plaster, timber and paving.                                                                                                                                                     |
| P2       | Context and framing undercut presentation            | Black background, below-grade exposed edges and initially small off-centre model make the scene look unfinished.                                                                                      | Review a coherent presentation environment and camera composition in OpenDesign before adding new controls or changing workflow.                                                                                                                                       |

## Diagnostic sequence actually performed

1. Inspected current whole-house view, then zoomed using the real wheel.
2. Disabled Contact shadows: small ground patches remained.
3. Set Sun strength to zero through the actual slider: small checker-like shadows
   disappeared, but broad rectangular material/ground differences remained.
4. No geometry/material/document edits were made during this audit. Restore prior
   presentation defaults with Presentation quality and Contact shadows enabled.

Do not describe this as a confirmed z-fighting diagnosis. No flicker/duplicate-face
proof was captured. Do not claim that increasing texture resolution alone will fix
lighting, transparency, missing geometry or site composition.

## Recommended next complete slice

First fix exterior grade continuity and isolate below-grade visibility. Entry:
reproducible camera, unchanged model, ground/sun/contact shading comparison evidence.
Exit: no unintended rectangular subsurface ghosts or black gaps, ramp corridor stays
visible, basement and cutaway remain available, picking unaffected, view changes
reuse resources. Compare both themes and preserve model revision/undo state.

Then tune shadows and glazing with before/after crops and measured frame/resource
costs. New presentation workflows require OpenDesign design/review before tickets/UI.
Do not bundle these into a renderer rewrite or claim native acceptance from browser
screenshots. Existing flat terrain, schematic circulation and asset limitations remain.

## Remediation follow-up

See [VIS06 implementation evidence](remediation/README.md) for corrected grade,
glass guards, foliage loading and the isolated orbit-selection cause of the green
roof. The findings above record the original audit; ramp transition and overall
presentation quality still have limitations.
