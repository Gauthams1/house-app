# House Render studio — focused controls design

Entry: `render-studio/index.html`. Scoped runtime: `studio.js`, `preview.js`, `studio.css`, `shell.css`; `theme-review.html` is a review board, not a second product flow. Existing artifacts and app repositories are untouched.

## Design and truthfulness

House Adaptive Canvas + Precision BIM: graphite/ivory semantic surfaces, compact Avenir/system labels, precise numeric values, PNG rail icons and one primary Export action. Reused visual authority: sidebar-workbench and reference-villa plus their specifications. Supplied collage is referenced locally at its full 1536:1024 ratio; it is clearly labelled **illustrative target imagery**, never a live app render. It does not appear in export.

The main area is a working perspective-projected Canvas2D lighting/material study of fixed architectural boxes. It is not the actual House model or a Three.js viewport. Geometry is constructed once. Controls change lighting, projection, surface markings and detail sampling without modifying those objects. No production BIM, real HDR/PMREM, ACES, GTAO, transmission, GPU or native file behavior is claimed by the prototype.

## Complete controls

| Control                       | Range / default                          | Meaningful prototype response                                         | Eventual renderer mapping                                                                                                                            |
| ----------------------------- | ---------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quality                       | Edit / Balanced / Presentation; Balanced | Detail sampling, planting samples, texture detail and shadow softness | Existing renderer/composer quality preset: pixel ratio budget, shadow sampling/map resolution, GTAO sampling where supported; never rebuild geometry |
| Exposure                      | −2..+2 EV; 0                             | Exponential brightness/tone curve                                     | `toneMappingExposure = baseExposure × 2^EV`; retain ACES                                                                                             |
| Environment strength          | 0..2; 1                                  | Ambient surface illumination and sky tint                             | Existing scene environment intensity / relevant PBR environment intensity; keep sunset PMREM resource                                                |
| Environment rotation          | 0..360°; 0                               | Directional environment fill and sky gradient orientation             | Scene environment/background rotation, degrees converted to radians; preserve PMREM rather than regenerate per tick                                  |
| Sun strength                  | 0..5; 2                                  | Directional surface brightness and shadow density                     | Existing sun light intensity multiplier                                                                                                              |
| Sun azimuth                   | 0..360°; 135                             | Directional illumination and projected cast-shadow direction          | Sun position around model target with documented north convention                                                                                    |
| Sun elevation                 | 5..85°; 40                               | Surface illumination and shadow length                                | Sun position height on fixed-distance lighting sphere                                                                                                |
| Contact shadows               | On/Off; On                               | Blurred grounding occlusion beneath building                          | Existing GTAO/contact-occlusion pass enabled only for supported unclipped views                                                                      |
| Camera FOV                    | 25..75°; 45                              | Perspective focal projection changes                                  | Existing perspective camera FOV + updateProjectionMatrix; preserve orbit target and model                                                            |
| Global material texture scale | .25..4×; 1                               | Larger value gives broader hatch spacing / fewer repeats              | Appearance-only texture repeat/UV transform update; preserve physical dimensions and mesh geometry                                                   |
| Reset defaults                | Defined values above                     | Restores presentation settings; keeps theme, read-only and view state | Patch renderer presentation preferences only                                                                                                         |
| Export PNG                    | Current viewport size                    | Actual browser canvas PNG request, ready/exporting/error states       | Export current rendered view/composer output only; no DOM/UI/reference imagery                                                                       |

Slider output labels retain units and native keyboard range behavior. Texture scale explicitly says **Viewport appearance only**, not room dimensions or material physical size. Prototype sun directions are illustration parameters, not geographic solar analysis.

## Panel, keyboard and compact behavior

- Render panel is collapsed by default on every normal entry. Labelled toolbar Render button has aria-expanded and a persistent aria-controls target.
- Toggle/Close/Escape works nonmodally. Opening focuses Close, closing restores the toolbar trigger. Tab can move between controls and canvas; no focus trap. Cmd/Ctrl+Enter toggles the panel. Native dialog is used only for reference viewer and explicit preview-condition scenarios.
- At >1100px panel is docked right, 310px wide with independently scrolling contents. Canvas gets remaining space.
- At <=1100px panel becomes a full-width region **below** the preview within a scrolling workbench. It never overlays or blocks the canvas. At 1024px controls form three columns; <=650px one column. Document does not gain horizontal scroll. Render remains reachable in the toolbar.
- Light/dark alter UI semantics only; lighting preview is independent of app appearance. Read-only document state does not disable presentation controls or export.

## State and persistence

Only `house-render-studio-v1` is used. Version 1 saves validated presentation values and theme. Bounds and finite-number checks run before loading/applying. Missing/invalid values fall back individually; unknown schema uses defaults. Browser storage failure leaves session usable and reports session-only settings. No production or previous prototype keys are read or written.

Panel visibility is intentionally transient/collapsed at entry. Clipped view, reviewer state, fallback scenario, export errors, object URLs and export-in-progress are not persisted. Query `?theme=light|dark&panel=open` exists only for review-board startup. No BIM document store, revision, dirty flag or undo command is changed by presentation settings.

## Exceptional states

- **Environment fallback:** Preview conditions can select unavailable environment / neutral lighting. Sliders remain available, values retained; status states fallback clearly. Native version should use the existing approved fallback and offer HDR reload without replacing the model.
- **Clipped/cutaway view:** AO is forcibly ineffective and checkbox disabled. Preferred On/Off value is retained and restored when returning to whole-house view. Direct sun shadows remain independent. Never report GTAO active on unsupported clipped views.
- **Read-only:** Camera, lighting, quality, appearance, texture repeat and PNG remain usable; these are view preferences, not document edits.
- **Export failure:** Accessible error text and Retry Export PNG. View and settings retained. Preview conditions offers an explicitly simulated failure; no fake file-success message.
- **Exporting:** One in-flight lock survives Reset/settings rerenders. Exact source canvas frame and dimensions are snapshotted before asynchronous encoding. Changing preferences/resizing during export does not alter the captured frame. A successful download request returns to Ready; native filesystem completion is not asserted.

## Native implementation boundary — supplied baseline

The brief states the native renderer already uses **Three r186**, PBR maps, PMREM of a preserved sunset HDR, GTAO, ACES and transmission, with these settings currently hardcoded. This is supplied context, not independently verified against the app repository in this run.

Implementation must expose these existing facilities rather than replace them. Keep textures/material maps, HDR resource, scene objects, BIM identifiers, geometry caches and selections stable. Apply a validated presentation-settings patch via a renderer adapter, then invalidate the render loop. Coalesce slider updates to one animation frame; expensive preset changes can settle on pointer release. Avoid a React key or scene effect that remounts the BIM scene when settings change.

Texture scaling updates map transforms only. Preserve each material's baseline repeats and multiply relative to them; update coordinated albedo/normal/roughness/AO maps consistently. If shared texture instances need independent transforms, cache deliberate clones, dispose them appropriately, and never redownload source assets, regenerate meshes or change room/asset dimensions. Use the renderer's existing update path; do not rebuild BIM objects.

PMREM is retained for an existing HDR. Environment rotation is a scene/material transform; do not bake a new PMREM on every slider tick. Keep ACES and transmission paths enabled according to the existing pipeline. Do not stack a second tone-mapping/output-color-space conversion on the composer result.

### Ownership and data flow

| Concern                                                  | Module / contract                                                |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| Render toolbar trigger and panel registration            | workspace-shell + panel-system, stable `render` panel ID         |
| Sliders, outputs, segmented quality and focus primitives | ui                                                               |
| Renderer view preferences, camera/light/composer adapter | editor-react renderer layer                                      |
| Local preference schema, defaults and migration          | settings                                                         |
| Export orchestration and native save result              | renderer export adapter + native file service                    |
| Existing BIM document                                    | Existing Redux/model command system, untouched by these controls |

No second model store. Presentation preferences may be separate from document commands; model mutations remain in existing Redux. Read-only authorization needs a separate “may export” policy only if the product already defines it; this design does not invent authentication.

## PNG export contract

Prototype output is at one image pixel per visible CSS viewport pixel (not the full window, DPR-upscaled framebuffer or UI). Size is displayed before export. Source is only the preview canvas: no rail, panel, caption, target collage or DOM screenshot. A Blob URL is created for a PNG and revoked after download request. Browser success means download requested; it is not proof of native disk write.

Native: capture the current rendered view, including postprocessing/ACES/transmission/clipping and camera state, into a correctly sized render target or established renderer capture path. Do not export a raw pre-composer pass. Snapshot settings/camera/view at request, render/flush required passes, read/encode only the viewport image, then restore temporary state. Avoid globally enabling preserveDrawingBuffer solely for this control if the existing capture path handles it. Native save Cancel is neutral; write/encoding failures keep previous files and current view intact. Review alpha/background/color-space behavior against the existing renderer.

## Acceptance matrix

1. Normal entry: Render collapsed; labelled button opens; Close/Escape returns focus.
2. Each numeric control at min/max and keyboard steps changes preview; no scene-object identity changes.
3. Edit/Balanced/Presentation alter detail/shadow sampling, not model topology.
4. Texture scale changes surface pattern repeat; model dimensions stay identical.
5. Read-only mode still allows every presentation control and export.
6. Clip view disables AO, remembers preference, and restores it on return.
7. Environment fallback is explicit and settings survive recovery.
8. Reset preserves document/access/view/theme and restores all defined defaults.
9. Export snapshots current viewport only; dimensions match visible preview; no interface pixels.
10. Failure retains settings and allows Retry; concurrent export requests are refused, including during Reset.
11. Reload restores validated settings and theme; panel starts collapsed.
12. At 1440 and 1024 in both themes controls remain legible, canvas remains usable, no overlay or horizontal scroll.

Verification results are in REVIEW.md and verification.json. No app repository edits or native integration claims.
