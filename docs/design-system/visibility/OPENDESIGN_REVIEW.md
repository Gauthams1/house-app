# House — visibility repair review

18 October 2026 · design gate · existing-flow repairs

**Decision:** retain the production React/Base UI workbench and Three.js renderer. Repair the shell's visibility and hit geometry: move drawing commands outside the side-window region, resolve compact layouts to one effective window, and make dense controls wrap or scroll in their own containers. No document, model, history, file format or permission-store rewrite is proposed.

The companion [visual composition](visibility-composition.svg) shows the proposed geometry, not an implemented application or screenshot. Its schematic plan is a design drawing; it does not replace the actual plan or Three.js renderer.

## Evidence and limits

The actual maintained root and its current imported bundles were read, rather than treating an old HTML studio as the application:

- `index.html`: module entry `assets/index-DJAVZ542.js`, shared `assets/src-PbbLjznY.js`, stylesheet `assets/index-8Vytpza3.css`.
- Deferred workspace `assets/DesignWorkspace-DHnaWbaI.js`: panel composition, sizing, placement, focus return, drawing view controls, floor and assets controls.
- Current CSS: `.house-workbench`, `.house-drawing-stage`, `.house-tool-window.overlay`, `.house-panel-body`, `.house-panel-header`, `.house-panel-splitter`, `.house-rail`, `.viewbar`, `.settings-layout`, `.settings-nav`, dialog slots and generic control transitions.
- `studio/SHADCN_IMPLEMENTATION.md` and `studio/SHADCN_COMPLETION.md`: production component provenance, existing commit-number behavior, dialog autofocus, mounted workspace preservation, and previous QA scope. Historical test results are not evidence that the visibility defects are repaired.

**Evidence classes:** U = confirmed by the user's current application observations; C = current compiled code/CSS inspection; D = proposed repair and acceptance contract. No live interactive browser surface was available in this session, so this dossier does not claim fresh DOM hit-test measurements, native acceptance, or a successful viewport run. The isolated preview inspection was attempted; no desktop observation, native screenshot, screen sharing or app state manipulation was performed. The supplied 900px observations remain confirmed findings, not independently remeasured results.

This is a finished repair specification and visual review package. Runtime changes and runtime acceptance remain separate implementation work. All existing runtime and design files are preserved.

## Prioritized defect-to-fix mapping

| ID / priority | Finding and evidence                                                                                                                                            | Concrete repair                                                                                                                               | Release gate                                                                                                                    |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| V01 / P0      | At 900px both windows cover Plan/3D controls and hit tests fail (U). Overlays are absolute, top:0/bottom:0 at z8; viewbar is within drawing stage (C).          | Put the drawing toolbar in its own full-width shell row above the side-window region. Overlay positioning begins only in the row below.       | Toolbar center and inset hit tests reach their actual buttons with either side configured, pointer and keyboard.                |
| V02 / P0      | Compact layout allows both windows; no page overflow is insufficient evidence of usability (U,C). The overlay predicate returns true below1180 for either side. | Compute one effective compact window from the last explicit activation, default Model. Reserve its width, keep both configured states intact. | 900px: exactly one visible/focusable tool window; ≥480px unobstructed drawing width. Wide restoration retains requested states. |
| V03 / P0      | A ~304px model button exceeds a ~240px body (U). Body overflow:auto can conceal this with internal horizontal scrolling (C).                                    | Stable ID column plus minmax(0,1fr) wrapping name column; full-width, auto-height action row; no nowrap/min-content leak.                     | Long names readable without horizontal tree scrolling or tooltip dependence; hit box stays inside body.                         |
| V04 / P1      | Checkbox label target ~15px high (U); visual indicator size is not label hit size.                                                                              | Clickable label row ≥44px high, 18–20px indicator, 10–12px gap; wrap explanatory copy; input association retained.                            | Whole row toggles exactly once, Space works, accessible name is complete.                                                       |
| V05 / P1      | Render controls, selection and zoom risk collisions at short height (U: audit requested; C: canvas has padding/absolute content and local panel scroll).        | Allocate selection and zoom space; render body scrolls under fixed header, footer reserves actual height. Clamp expanded bottom panels.       | At650px height, no toolbar/zoom/action/control rect intersects another active hit area.                                         |
| V06 / P1      | Inactive tab text uses foreground at60% alpha (U).                                                                                                              | Use explicit semantic muted text token, no parent opacity. Active state has shape/border + weight + selected surface.                         | Normal inactive text ≥4.5:1 against its actual surface in both themes.                                                          |
| V07 / P1      | Generic controls use transition-all (U); utility exists in current CSS (C).                                                                                     | Limit to background-color,border-color,box-shadow where useful;120ms. Never animate width,height,top,left,transform on workspace controls.    | Resize and theme changes settle immediately; reduced-motion disables nonessential transitions.                                  |
| V08 / P1      | Sticky actions, modal scrolling and panel focus need collision protection (D; current dialog max-height85vh/overflow-y:auto is C).                              | Separate header/body/footer, local scroll padding, focus reveal in nearest scroll owner, portal bounds and focus return.                      | First/last control and validation error remain fully visible, including when sticky action bars are present.                    |
| V09 / P2      | Dense numeric fields become illegible when widths are squeezed (D).                                                                                             | Stack label/control before shrinking value fields. Minimum96px numeric field; units do not consume typing area.                               | Complete signs, decimal values and units visible at minimum panel width.                                                        |

P0 changes land together: moving toolbar alone does not repair the window policy; hiding one window alone does not repair oversized tree rows.

## Shell geometry and width budget

Reuse existing typography, raster icon adapter, semantic tokens and Base UI primitives. Do not patch minified shipped bundles directly; apply the specification in their maintained source component equivalents during implementation. Names below identify compiled selectors/responsibilities, not new public APIs.

The composition preserves the existing64px labeled rails. There is no need to squeeze their targets to achieve the drawing budget.

| Region                     | Proposed geometry                                                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App header                 | 56px, never covered by tool windows. Project identity may wrap in its own allotted region; actions remain fixed.                                                                                           |
| Persistent drawing toolbar | 56px minimum, separate shell row. Plan / Whole house3D, floor, Add assets, Focus drawing. Single row at900 with bounded labels. Height grows if accessibility text sizing requires it; never overlap rows. |
| Tool-window region         | Remaining vertical track: minmax(0,1fr). Rails, effective windows and canvas are siblings inside this track.                                                                                               |
| Wide model / properties    | 240px /272px illustrated; configured values clamped220–400px against the480px drawing budget.                                                                                                              |
| Compact active window      | Model240px; Properties272px illustrated. Clamp to220–min(400, availableWidth−128−480). Preserve configured width separately.                                                                               |
| Selection/context band     | 44px reserved band with44px targets. No absolute overlay on drawing commands.                                                                                                                              |
| Status                     | 24px; text may abbreviate with a complete accessible label, never displace controls.                                                                                                                       |

Usable width = container width −128px rails − effective dock widths. Width is the actual workspace container, not screen.width.

| Viewport | Effective windows                  | Usable drawing width | Drawing height budget* |
| -------- | ---------------------------------- | -------------------: | ---------------------: |
| 1440×900 | 240px Model +272px Properties      |                800px |                  720px |
| 1280×800 | 240px Model +272px Properties      |                640px |                  620px |
| 900×750  | 240px Model **or**272px Properties |         532px /500px |                  570px |
| 900×650  | 240px Model **or**272px Properties |         532px /500px |                  470px |

*Height budget uses56+56+44+24 reserved bands, before any explicitly opened bottom content. The composition uses the same44px selection band.

Retain1180px as the compact breakpoint to minimize behavior change, with the additional wide budget constraint. At wide widths where requested docks would leave less than480px, clamp both to fit where possible. If even both220px minima cannot fit, resolve to compact single-window behavior. Recompute using ResizeObserver on the workspace container. Avoid a breakpoint feedback loop caused by measuring the shrinking canvas itself.

At narrower-than900 widths this is a constrained desktop app: retain the toolbar and rails, allow one window or Focus drawing, and disclose constrained space. Do not claim this repair supplies a full mobile authoring experience. At900 the480px target is a hard acceptance gate with one window and no expanded bottom pane.

## Configured state versus effective state

Keep existing stored side placement, pin preference, widths, left/right selected utility, field drafts and open disclosures. Add a small layout-only derived state; do not rewrite project data or wipe stored layout preferences.

- `configuredLeft` / `configuredRight`: the user's chosen tool windows, including pin preferences and requested widths.
- `lastExplicitSide`: update only for rail activation, explicit window opening or moving a utility to a side. Do not update during resize, hydration, theme change, background selection sync or validation.
- Compact entry: last explicitly activated configured side wins; if no valid previous activation exists, show Model on its configured side. If that utility is unavailable, show the available configured utility or canvas-only.
- Selecting Properties or Render on the opposite rail replaces the effective Model window. Its hidden counterpart remains mounted if needed to preserve drafts, but hidden/inert and absent from keyboard navigation and hit testing.
- Clicking the already-active rail toggles it closed. Close/Collapse closes the effective window and returns focus to its invoking rail. Do not unexpectedly open the opposite window.
- Compact pin changes the stored preference and communicates “Pinned when space permits”; it cannot force two simultaneous windows. Width dragging stops at the calculated bound; keyboard resizing respects the same bound.
- Wide return restores both configured visible windows and their clamped widths. A closed-by-user window stays closed. Compact suppression alone never writes a close action.
- Focus drawing temporarily suppresses both effective windows; a clearly labeled “Exit focus” remains in the reserved toolbar. Restore previous effective state on exit. Escape exits focus only when no menu/dialog/field owns Escape.
- On source persistence failure, keep the current layout usable and announce “Layout could not be saved. Your model is unaffected.” Retry/reset never resets the document.

`aria-expanded` must reflect effective visibility, not merely configured state. Panel title and associated rail `aria-controls` remain stable. A suppressed window cannot retain active pointer interceptors or a focusable splitter.

## Drawing controls and short-height collision repair

Move the existing view/floor/Add assets controls as a unit into the reserved toolbar; do not recreate handlers or change their semantics. Keep Three.js, HDR/AO/render pipelines and current plan interaction state intact. A layout change calls the renderer's existing resize mechanism from the new content bounds; it does not remount the document or silently reset camera/selection.

Selection actions occupy a dedicated band. Zoom controls stay within a known lower-right drawing inset with44px targets and at least8px separation, above any drawing status band. At reduced drawing width, move zoom into that same reserved band with an explicit group, rather than covering the plan. Button order, keyboard order and pointer geometry must agree.

Render utility: fixed reachable title/actions; scrollable min-height:0 body; labels and slider value fields wrap/stack. Quality, exposure, sun, environment, AO, FOV, texture scale and PNG actions retain current actual capabilities and limitations. Export state text stays in the panel; no toast may obscure its primary action. Collapsing advanced sections is optional, not a prerequisite for reaching an essential control. Do not invent rendering/export success.

At650px height, expanded Quantities/Issues/Drawings bottom content is height-clamped with its own scroll and a reachable Collapse. Preserve at least240px drawing height while open. If that cannot fit with text zoom, use an explicit panel takeover with “Return to drawing”; never leave a zero-height canvas behind invisible controls. Closed bottom content must not intercept events.

The current base `.canvas` has min-height410px,70px top padding and45px bottom padding, with workspace overrides reducing min-height. Audit the final computed cascade in implementation; remove obsolete fixed padding from this shell context in favor of explicit tracks. Do not remove decorative spacing globally from unrelated views.

## Model tree and Properties

A model action row is a grid: stable ID (approximately56px), flexible name `minmax(0,1fr)`, optional disclosure/action affordance44px where present. At240px outer width with16px body insets, stack secondary actions below the name rather than compressing the name to a few characters. The drawing shows the simpler ID/name row without an extra trailing action column.

Apply `min-width:0` to each flex/grid ancestor and `width:100%`, `max-width:100%`, border-box sizing to the interactive row. Name: normal white space, sensible word breaks and `overflow-wrap:anywhere` for unbroken identifiers. Minimum row height44px, natural multi-line growth,12–14px text with at least1.4 line-height. Never clip an actionable name, use a horizontal tree scroller, or rely on a tooltip to supply missing text. IDs stay readable; avoid truncating them to indistinguishable prefixes. Indentation has a bounded budget; deeper hierarchy uses disclosure and full breadcrumb in details.

Properties use a panel container query: below280px content width, place labels above fields and transform multi-value rows into labeled single columns. Numeric controls remain at least96px wide and40px visual height with44px targets. Units are associated text; negative signs, decimals, steppers and focus rings cannot be cut off. Enter commits once, Escape restores a staged value, Tab stays native. Preserve the current input transaction/history behavior.

An error expands the row and is referenced with aria-describedby; it does not float over the next field. Read-only values remain legible, selectable where useful and labeled with the reason. A disabled control may reduce emphasis, but its reason must meet body-text contrast.

## Settings: all15 destinations retained

Keep General, Appearance, Assets, Connections, Units, Defaults, Drawings, Files, Keyboard, Canvas, Collaboration, Exchange, Privacy, Performance and About. Use the current real forms and capabilities. The composition uses Canvas as a representative form; it is not a replacement three-page Settings design.

- Left navigation approximately208–226px, full labels,44px targets. Own vertical scroll when15 rows exceed available height. Current destination stays visible. No unexplained icon-only collapse at900px.
- Main form owns a separate vertical scroller. Max reading width around720px; responsive horizontal padding24–44px. Common rows use a flexible label and a field area with enough room for full values.
- Stack common rows when content area is below440px or text enlargement requires it. No table-like fixed label width may force a field beyond the content box.
- Checkbox/switch entire label row is clickable, minimum44px high; use comfortable60px rows when explanatory text is present. Long labels wrap, indicators align to the first line. Avoid nested buttons/links inside a toggling label; put Help alongside it.
- Sticky action footer occupies its own track or reserves its exact height in the body. Use scroll-padding-block-end footerHeight+16px and matching focus clearance. No focused input, error or last checkbox sits under Save/Discard.
- Preserve existing saved/draft semantics. If a page saves immediately, say “Saved on this device” and omit a fictitious Save button. The illustrated footer represents an explicit-save form pattern only; it must not change current per-tab persistence contracts.
- Long Connections tool lists and Assets catalogs scroll locally, retain searchable headings and honest empty/denied/loading states. Copy templates remain selectable and available regardless of native server state.

## Appearance, contrast and motion

Tokens below were extracted from the current CSS, not invented as a new palette. Retain existing fonts: Avenir Next / Segoe UI / sans-serif and SFMono-Regular / Menlo for numeric/ID use.

| Token       | Light   | Dark    |
| ----------- | ------- | ------- |
| Background  | #f0f1ee | #101114 |
| Surface     | #fcfcfa | #191b1f |
| Foreground  | #292f2b | #ececee |
| Muted text  | #626962 | #adb1b8 |
| Border      | #ccd1ca | #45494f |
| Canvas      | #f7f5ee | #15171a |
| Sage accent | #45624a | #a1b89f |
| Selected    | #dbe4d9 | #3b4540 |
| Focus       | #155fab | #8dc5ff |

Normal text≥4.5:1; large text≥3:1; meaningful icons, focus indicators and interactive boundaries≥3:1 against adjacent surfaces. Existing subtle separator tokens are structural decoration, not automatically adequate interactive field boundaries. Retain the neutral palette but derive a stronger control-border token where the boundary is essential to locating the field. Do not brighten every separator. The composition uses stronger neutral control outlines (#7b837b Light, #858c95 Dark), derived as approximately60% foreground mixed into the surface; their exact production value should be a semantic token, with ≥3:1 measured contrast, rather than repeated raw colors.

Inactive tabs use `--muted` at full opacity, never foreground/60 or parent opacity. Active tabs add a selected fill, explicit indicator and aria-selected/current; selection cannot depend on sage alone. Hover retains foreground contrast and changes neutral surface/border. Focus uses the existing focus token with2–3px ring and sufficient clearance, not clipping at an overflow boundary. Pressed/disabled/error/loading states need paired foreground/background definitions.

Light/Dark/System retain their current persistent appearance contract. System follows live OS changes only in System mode; explicit modes do not switch. Check portals, menus, tooltips and native selects along with the root. Actual materials, textures and paper-white drawing sheets keep their own intended colors.

Replace transition-all at the shared primitive source with specific color/border/shadow transitions≤120ms. Do not animate layout, panel size, canvas transforms or focus rings. Under prefers-reduced-motion, remove nonessential transitions and scrolling animation. Keep real renderer navigation preferences intact; this is not a request to disable Three.js interaction.

## Scrolling, focus and layering

Only one scroll owner per area: tree body, Properties/Render body, Settings navigation, Settings form, bottom result pane. The page shell does not scroll horizontally. Vertical shell height is constrained to the viewport; each flex/grid ancestor uses min-height:0. Do not “fix” overflow by hiding text.

Data tables may use an explicitly labeled local horizontal scroller for genuinely wide quantities/issues data, with sticky identifying column where practical, visible scroll affordance and keyboard access. This exception does not apply to model-tree names, form labels or buttons. Table headers and sticky columns must not cover focus rings or numeric values.

Layer order is structural: app header / drawing toolbar outside window region; windows and rails inside region; canvas controls in their reserved track; menus/popovers portaled above shell; modal overlays above everything and background inert. Do not solve V01 with an arbitrary global z-index escalation. Hidden windows, splitters, loading shades and transparent decorative layers have no hit footprint.

Tab order follows visible UI. Activate a rail without stealing focus into a hidden panel; explicit focus-panel command targets its heading/first relevant control. Provide a route back to drawing and rails. Close returns to invoking rail; menu Escape returns to trigger; dialog Escape/cancel returns to invoker. Delete/restore dialogs retain their current safe initial focus. Trap focus only in a true modal, never in a dock.

On focus or validation, reveal the entire control plus label/error in the nearest local scroller using bounded local scroll offsets. Do not scroll the whole embedded page or use blanket scrollIntoView. Menus flip/shift within viewport, retain keyboard navigation, and scroll when necessary. Sticky actions must not be over the item returned by elementFromPoint at a focused control center.

## Required state coverage

| State                                      | Visible treatment and recovery                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Empty Model                                | Explain no elements on this floor; floor picker and Add assets remain available; no blank overlapping window.                              |
| No selection                               | Properties says “Select an element”; canvas controls remain usable, no misleading editable defaults.                                       |
| Long names / translated labels             | Wrap all actionable text, grow rows; preserve IDs and field values. Test200-character unbroken names and multi-word names.                 |
| Read-only project                          | Values readable; edits disabled with specific reason; selection, navigation and permitted copy still work.                                 |
| Loading                                    | Bounded status/skeleton in the owning region, aria-busy; no full-workbench intercepting transparent layer. Cancel/retry only if supported. |
| Render busy / failure                      | Progress or precise failure in Render window, Cancel if implemented, retry reachable; no fabricated export success.                        |
| Validation error                           | Inline message and described field; focus visible above sticky footer. Rejected input leaves model/history unchanged.                      |
| Save/layout failure                        | Clear persistence state, retry preserves draft and model; no silent reset of configured dock preferences.                                  |
| Modal/menu open during resize/theme change | Correct focus scope, bounds and token inheritance; no focus into compact-suppressed window.                                                |

See [acceptance contract](ACCEPTANCE.md) for the full release matrix.

## Implementation boundaries and sequence

1. Shell source: introduce reserved command row; derive effective compact layout separately from existing configured dock state. Include hit-test and width-budget tests in the same change.
2. Tree and shared form rows: wrapping ID/name structure, container queries,44px label targets and stable numeric fields. Preserve entity IDs, selection handlers, staged values and history semantics.
3. Short-height source layouts: local scrolling, bottom-pane height cap, reserved zoom/selection space, header/footer focus clearance. Keep current renderer mount and resize contracts.
4. Primitive styling: semantic inactive text, state pairs, stronger required control outlines, property-specific transitions and reduced motion. Verify real portal components rather than drawing substitutes.
5. Execute the full acceptance matrix and native keyboard/VoiceOver follow-through. Do not substitute a no-page-overflow assertion for occlusion/hit testing.

No HTML entry, runtime bundle, source repository, token credential, document store, project model or asset is changed by this dossier. There is no structural/code approval, arbitrary topology solver, new BIM capability or native acceptance claim. The proposed repair is confined to existing flow visibility and accessibility.

## Deliverable verification

- SVG is a self-contained design drawing with text labels, no action-icon SVGs, scripts, external image/font requests or HTML foreignObject.
- Composition includes1440×900 wide Light,900×650 compact Dark,900×750 compact Light and representative900×750 Settings in Light/Dark; System behavior and1280×800 geometry are specified above.
- Source-derived palette, original64px labeled rails, proposed widths and budgets are explicit; the selection-band and canvas dimensions agree with the proposed implementation budget.
- Production/runtime preservation: SHA-256 before/after matched for all245 files under index.html,assets/,library/,studio/,research/. No protected file changed.
- Calculated token contrast: muted/surface Light5.50:1, Dark8.01:1; muted/selected Light4.34:1, Dark4.62:1. Therefore use foreground, not muted, for secondary text on the Light selected surface; the selected name and ID text in the composition follow that correction. Runtime state pairs must still be measured after implementation.
- Runtime acceptance cases remain unexecuted in this design-only audit; do not treat the drawing or historical QA as an implemented fix.
