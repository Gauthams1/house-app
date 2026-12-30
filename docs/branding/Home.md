# Home identity — 25 October 2026

User-directed rename from House to Home, with OpenDesign waived. One complete
branding slice; existing delivery batches remain scheduled independently.

The current identity uses an original courtyard/H floor-plan symbol: two facing
walls connected by a passage, open at both ends. Clay #AE654A, limestone #FFF5E5
and charcoal #292822 give the app a material palette. The outlined Baskerville
wordmark and symbol form one optical lockup shared by the header and exports.
This supersedes the initial pitched-roof / Avenir identity at commit 4cc9e0e.

## Delivered assets and integration

Editable SVG masters and header/favicon assets live in
packages/shell/editor-ui/public/brand. home-logo.svg is the horizontal lockup;
home-mark.svg is the transparent monochrome mark; home-wordmark.svg is standalone
lettering; home-icon.svg is the colour
tile. build/home-logo.png exports the transparent lockup. build/icon.svg, icon.png
and icon.icns provide the native app icon; home-app.png supplies the runtime Dock.
Sources, rebuild commands and ownership: build/ICON-LICENSE.md.

Home appears in the header, document/window title, Settings/About/developer copy,
connection prompts/status, MCP server identity, native project dialogs and macOS
packaging. The app menu uses Home via app.setName. Header brand button retains a
distinct accessible name, Home · project library, separate from the Home nav tab.
Distribution produces Home.app and Home-version-arch artifacts.

Compatibility is explicit: retain com.house.architecture, installed House userData,
development/isolated profile paths, @house package IDs, house_* tools, IPC and
client configuration names, .house files and model serialization. Project names
such as Courtyard House and generic house-model terminology remain unchanged.
Original architecture assets and document data are untouched.

## Initial rename verification (4cc9e0e)

- Full pnpm check passed: 110 files / 430 tests, formatting, strict lint/import and
  budget gates, TypeScript and production builds. Log: /tmp/home-brand-check.log.
- Four new profile tests cover installed legacy location, development/isolated
  profile retention, absolute override and relative-path rejection. Existing MCP
  integration verifies Home server identity; document/file round trips still pass.
- Built the actual ad-hoc signed Home.app using the distribution pipeline. Its
  CFBundleDisplayName is Home; ID remains com.house.architecture. Bundled ICNS SHA
  matches build/icon.icns. codesign --verify --deep --strict passed.
- Launched that ASAR-packaged app with a temporary explicit profile and CDP 9341.
  Header image loaded, document title was Home, About reported Home, and logo/wordmark
  were inspected on Home, plan and loaded WebGL 3D in both light and dark themes.
  Header brand returns to the project library. Courtyard House opened successfully.
- Local ignored screenshots: docs/branding/evidence/{home,plan,3d}-{light,dark}.png.
  Packaging log: /tmp/home-brand-package.log.

No notarized release or upload was performed. Windows/Linux packaging was not run.
A real installed-profile upgrade was not performed against the user's live data;
profile compatibility is covered by the explicit path policy and tests. Existing
native acceptance, dark-mode contrast and release tickets remain open. This slice
makes no rendering/performance or full accessibility certification claim.

## Website research and courtyard refinement

References reviewed on 25 October 2026:

- [Norm Architects](https://normcph.com/): restrained lettering and material atmosphere.
- [The Modern House](https://themodernhouse.com/): typographic identity and generous space.
- [Goodside / Follow Architecture](https://www.goodside.studio/work/follow): editorial
  serif type, warm paper and precise layout. Business-card imagery was visually
  inspected; local research screenshots/downloads remain unshipped evidence.

Three vector studies were compared: courtyard, rounded doorway and structural H.
The courtyard combines a floor-plan reading with an initial; the other studies
were not integrated. Symbol geometry is original. No copied logos, downloaded
photographs or reference brand assets ship with Home. Letterforms are vector
outlines, with no network/font dependency. The same lockup is used in the actual
header, with a light monochrome version in dark appearance. The clay tile is used
for favicon and Dock; native PNG/ICNS are regenerated from the SVG master.

## Courtyard verification

- Full pnpm check passed: 110 files / 430 tests, formatting, strict lint, types,
  import/budget gates and builds. Log: /tmp/home-courtyard-check.log.
- Built and launched the fresh ASAR-packaged Home.app with an isolated explicit
  profile. Header SVG loads; title stays Home. Inspected Home, plan and loaded 3D
  in both themes, and tested brand navigation back to the library.
- At 800px viewport width the header retained its 138px logo with no horizontal
  overflow (clientWidth and scrollWidth both 785px, excluding scrollbar).
- Native ICNS SHA matches the source build icon; codesign deep/strict verification
  passes on the ad-hoc bundle. Packaging log: /tmp/home-courtyard-package.log.
- Local screenshots: docs/branding/evidence/courtyard-{home,plan,3d}-{light,dark}.png
  and courtyard-compact.png. Presentation exports: build/home-identity.svg/.png;
  transparent lockup: build/home-logo.png. Studies and reference screenshots stay
  local under ignored evidence, without redistributing reference artwork.

Existing dark-plan label contrast/native acceptance limits from the initial
report remain open. No model, storage, IPC or client configuration changes were
made in this refinement, and no notarized release was published.

## Mark of the redesign — 30 December 2026

The app bar, the README, the favicon and the app icon show a new mark: an H drawn as a
plan, two walls and between them a wall with an open door. It stands on the table of the
light theme, throws the shadow of the walls in the plan, and its door has the blue of a
selection. The sizes 16 and 32 px have a drawing of their own on whole pixels.

The courtyard files above stay in the repository; the app no longer uses them. Sources,
colours and rebuild commands: build/ICON-LICENSE.md. To go back to the courtyard icon,
revert the commit "give the app icon and the favicon the new mark".
