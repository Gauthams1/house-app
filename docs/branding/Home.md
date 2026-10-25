# Home identity — 25 October 2026

User-directed rename from House to Home, with OpenDesign waived. One complete
branding slice; existing delivery batches remain scheduled independently.

The original geometric mark combines a pitched roof, two structural piers and an
open doorway. Evergreen #254738 and warm ivory #F5F0E6 connect the identity to the
architecture workspace. No stock home pictogram is used for the brand. The lockup
uses outlined Avenir Next letters; the header uses the existing display family.

## Delivered assets and integration

Editable SVG masters and header/favicon assets live in
packages/editor-ui/public/brand. home-logo.svg is the horizontal lockup;
home-mark.svg is the transparent monochrome mark; home-icon.svg is the colour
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

## Verification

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
