# Desktop files and distribution

## The redesigned app, 30 December 2026

Tried on macOS 27.3 (Apple silicon) with Electron 44.7.0 and the production build: first
unpackaged, then in a packaged Home.app with the page in `app.asar`, signed ad hoc and
with an app ID of its own for the test. Every start used a temporary profile. The
acceptance scenarios can be repeated (../acceptance/NATIVE.md). The other trials were
scripts outside the repository: they clicked, chose menu items and pressed keys in the
running app, and read the files on the disk afterwards.

| Area              | What was tried, and the result                                                                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Acceptance        | Nine scenarios, 92 checks, unpackaged and packaged; since 1 January 2027 eleven, 112 checks, unpackaged                                                                                                                                                 |
| Window            | The title names the project in Design. Title bar, frame and page have one theme from the first picture. A double click makes the window large and small again. Nothing is cut at 800 × 600, 1024 × 700 and 1440 × 900                                   |
| Menu              | Every item on Projects, Design and Settings. Save is grey in view only, all three ways to save without a project. A key chosen in Settings wins over the menu                                                                                           |
| Files             | Save, autosave to the same file, Save as, a copy, open, import, a file given at the start or while Home runs. A file that was changed elsewhere, is read only, gone, damaged or in a locked folder: nothing is lost or replaced, and the reason is said |
| Closing, quitting | The last change is written first, within 0.3 s. One question when something would be lost. A page that hangs or has crashed is closed after 3 s                                                                                                         |
| Crash             | SIGKILL right after the bar said Saved: everything is there, in Home and in the file                                                                                                                                                                    |
| Coming back       | Project, floor, view and trays. An earlier version can be restored, and one Undo takes that back                                                                                                                                                        |
| 3D                | Opens nearly as fast as in Chrome. Only the very first time on a Mac is slow (figures below). 33 surface pictures read from the app itself, none failed. Eight views, moving, Render settings                                                           |
| Exports           | Drawing (20 m are 200 mm at 1:100), schedule, project file, wall quantities, drawing standards, diagnostics and the 3D image are on the disk before Home says so. Nothing is said after Cancel; a locked folder is said                                 |
| Settings          | Connections: start, port in use, test (49 tools), refusal without the token, stop. Files & recovery, About. Light and dark                                                                                                                              |

Not tried: full screen; moving the window by hand; typing a name or choosing a folder in the
open and save panels of macOS (stand-ins answered for them; in January the real panels were
ended with what Home suggests); a double click on a file in the Finder; a real log out or
restart (only `terminate:`, which macOS calls then); Developer ID signing, notarization and
Gatekeeper on a downloaded copy; the DMG and the ZIP; VoiceOver; a second Mac; the check for
updates.

### What was missing, and is there since 1 January 2027

Each was seen in the running app before and after the change.

| Area                          | Before                                                                                           | Now                                                                                                                                                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu                          | No New project and no Settings…; Undo and Redo never grey; File items did nothing under a dialog | Both are there (⌘N and ⌘,), also without a window. What the page can't do at that moment is grey: tried on every page, in fields, in Find, under dialogs and panels, for a reviewer. In a text, Undo takes back what was typed there, never a text somewhere else |
| A file from the Finder        | Lost while a dialog was up; the next Open project… opened it without asking                      | Waits behind the dialog and opens when that is gone                                                                                                                                                                                                               |
| Window                        | Always 1280 × 850 in the middle of the screen                                                    | Opens where it was left, large if it was large, on the second screen too. A screen that is gone and a damaged record do no harm                                                                                                                                   |
| Names of exports              | `house-project`, `house-wall-quantities`                                                         | After the project and what is inside: `Villa, Ground floor.svg`, `Villa, element schedule.csv`, `Villa, Exterior.png`. Every name read from the panels of macOS, six files written through them                                                                   |
| ⌘Q with a panel of macOS open | 3.2 s; 6.1 s after a last change, which did not reach the file                                   | 0.4 to 0.6 s, and the change is in the file                                                                                                                                                                                                                       |
| Render settings               | Over the drawing: 48, 41 and 33 % of its width at 1180, 1280 and 1440                            | In the right tray beside it, from 800 to 1440 and in full canvas. Only a tray that someone lets float still lies over the picture                                                                                                                                 |
| Escape                        | The first press only closed the tip of the button with the focus                                 | One press closes the panel or the dialog, tip or not                                                                                                                                                                                                              |

### How long 3D takes to open

Packaged app on an M1 Pro, 1440 × 900, medians of three runs, from the click on 3D until
the graphics card had finished the first picture, and until the view was at rest. In
brackets the times before all shaders of the house were asked for together.

| When                                | Henderson, 139 elements        | Reference villa, 175 elements  |
| ----------------------------------- | ------------------------------ | ------------------------------ |
| First 3D after a start              | 0.65 s, rest 1.1 s (0.70, 1.2) | 0.75 s, rest 1.3 s (0.78, 1.4) |
| 3D again, after the plan            | 0.28 s, rest 0.7 s (0.35, 0.8) | 0.48 s, rest 0.9 s (0.56, 0.9) |
| The very first 3D of Home on a Mac  | 3.2 s, rest 4.2 s (4.5, 5.4)   | 3.1 s, rest 5.4 s (4.2, 5.8)   |
| Headless Chrome, first 3D of a page | 0.56 s, rest 1.2 s (0.62, 1.3) | 0.63 s, rest 1.4 s (0.68, 1.5) |

The very first time, macOS translates the 26 shader programs and keeps them for the app.
Before the change that took 4.7 of 6.0 s in the run that was looked at closely. The window
does not answer meanwhile, now for 2.1 s at a stretch instead of 3.4 s. Every run began
with an emptied shader cache of the test app, not on a new Mac. Reading files is not the
cause: nine calls bring 19.3 MB in less than 20 ms, and the surface pictures arrive after
the first picture. Not proven, because single runs overlap: that the villa rests sooner the
very first time, and that it opens sooner after a start.

The sections below are from 18 October 2026. They describe the app of that day, which was
still called House.

## Design gate

OpenDesign generation run `3f70db3c-f989-42d4-b65e-bb62bdb307db` completed successfully.
Read complete artifact bundle (not truncated), styles, scripts and design notes;
reviewed wide/light and 900px/dark file-dialog prototype before ticket and UI work.
Source: hierarchy-sidebar/index.html in house-architecture-bim. Existing canonical
app retained; compiled production implementation published afterward through MCP.

## Automated and packaged evidence

- `pnpm check`: 98 files, 359 tests passed; format, strict lint/boundaries/line limits,
  typecheck and production builds passed. MCP HTTP tests require localhost sockets;
  sandboxed attempt failed on socket permissions, then unrestricted local run passed.
- Native file tests use real temporary files and mocked Electron picker responses:
  Save As binding, repeat Save without picker, restart metadata, Export no rebinding,
  canceled Save As, corrupt input, arbitrary-path injection rejection, one-use Open
  tickets, serialized queue and bounded pending OS requests.
- Renderer tests: changed snapshot during Save, stale Open, canceled Save blocks
  transition, Export no rebinding, registered Open reuses project identity. Existing
  project-storage tests exercise atomic write failures and malformed/oversized input;
  existing building integration round trips the full four-level document.
- Actual final packaged House.app launched from ASAR with fresh temporary userData,
  without developer server. CLI-opened valid .house through native pending-file path,
  remembered it, edited project name through actual mouse/keyboard UI, observed
  unsaved state, clicked Save and wrote the changed document. Restart retained
  name/destination; Save wrote same file without another picker.
- Fixture retained 40 elements and four levels; source/basement/circulation document
  survived. Native modelData loaded FUR-001-ALT: 544,440 bytes; environmentData loaded
  ENV-001: 6,490,374 bytes from packaged ASAR. Catalog assets needed no network.
- Both light/dark native app at CSS900×750: five file-menu actions enabled, header
  Save visible, no page horizontal overflow. Input dispatched through CDP, without
  native screenshots or screen sharing. Settings appearance and Design navigation
  exercised by real mouse input.
- Canonical browser preview at CSS900: 158 icons, no missing masks, no page errors
  or horizontal overflow. Production screenshot reviewed. Native controls appear
  only in Electron; browser keeps recovery/download fallback.
- All 104 preview files verified byte-for-byte by HTTP SHA-256 against production
  dist; manifest in docs/design-system/preview-manifest.csv. Five latest changed files
  written through OpenDesign MCP, index last.
- `codesign --verify --deep --strict` passed; arm64 Mach-O; bundle id
  com.house.architecture; minimum macOS13.0; .house Editor file association present.
- Final DMG mounted read-only: House.app and Applications → /Applications. Detached
  after verification. ZIP `unzip -tq` passed.

## Artifacts

Version0.1.0, Apple Silicon; both archives about205MB decimal.

| Artifact              |     Bytes | SHA-256                                                          |
| --------------------- | --------: | ---------------------------------------------------------------- |
| House-0.1.0-arm64.dmg | 204856136 | 2c19e2d37850d8a7b4b711638b6320b54b02627bc32fc94c468d7f6f2970eced |
| House-0.1.0-arm64.zip | 204743508 | 38176c6b1d79714bc419230bbf86e7cc11c15fd682d54d4b247e94656c4645c9 |

House.app at release/mac-arm64/House.app. Production app's native file services are
identical to tested source. Release-script credential preflight additionally rejects
missing Developer ID or missing complete notarization credentials.

## Compressed binary format update

DF02: portable `.house` files now contain standard gzip binary with the complete
validated version1 document. Shared browser/native codec; recovery and MCP JSON
transport remain unchanged. Legacy JSON remains readable. A JSON-bound Save asks for
a .house destination and preserves original JSON.

- Standard Node gzip interoperability, unsupported internal version, truncated
  stream, damaged CRC, and small gzip bomb expanding beyond10MB all tested.
- Compressed input bounded10,100,000 bytes; decoded JSON bounded10,000,000 bytes.
  Stream decompression aborts before retaining oversized output; atomic write and
  document validation remain in place. Compression is not encryption.
- Browser real download: `test mcp.house`, gzip magic31/139, 1,165 bytes from9,649
  canonical bytes (87.9% reduction). Imported downloaded binary:40 elements,4 levels.
  Subsequent legacy JSON import also worked.
- Rebuilt packaged app: actual pointer/keyboard edit, saved binary then restarted
  with that physical .house file passed through native Open. Name,40 elements,
  4 levels and destination retained. File1,172 bytes from9,661 decoded bytes (87.9%).
- Final code check:359 tests across98 files; strict lint/types/build passed. Rebuilt
  DMG/ZIP verified again, signature checked and DMG read-only mounted/detached.
- All104 published preview resources reverified against latest build SHA-256.

## Explicit remaining manual coverage

Native OS Save As/Open picker interaction was mocked in tests, not physically
completed in an OS sheet. Finder double-click association, VoiceOver and fresh
downloaded Gatekeeper acceptance have not been certified. Test those on recipient Mac.
Menu keys were tried in the app on 30 December 2026.

No Developer ID identity installed: current app/DMG/ZIP are ad-hoc signed test builds,
not notarized public releases. Signed release command is ready but cannot produce
Apple notarization without owner's credentials. No Gatekeeper bypass performed.

Closing with unsaved changes asks since 30 December 2026; see Limits in DISTRIBUTION.md.
No concurrent external-file merge/locking; source-only custom assets aren't embedded
into project snapshots. These are documented limits, not claimed implemented flows.

Hierarchy design includes additional nesting not delivered by this slice. This
slice adds semantic type/action raster icons to existing tree and native file flows;
it does not claim room-containment hierarchy implementation.
