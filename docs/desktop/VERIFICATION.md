# Desktop files and distribution — 18 October 2026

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
completed in an OS sheet. Native menu accelerators are registered, but global macOS
shortcut delivery, Finder double-click association, VoiceOver and fresh downloaded
Gatekeeper acceptance have not been certified. Test those on recipient Mac.

No Developer ID identity installed: current app/DMG/ZIP are ad-hoc signed test builds,
not notarized public releases. Signed release command is ready but cannot produce
Apple notarization without owner's credentials. No Gatekeeper bypass performed.

Closing with unsaved changes asks since 30 December 2026; see Limits in DISTRIBUTION.md.
No concurrent external-file merge/locking; source-only custom assets aren't embedded
into project snapshots. These are documented limits, not claimed implemented flows.

Hierarchy design includes additional nesting not delivered by this slice. This
slice adds semantic type/action raster icons to existing tree and native file flows;
it does not claim room-containment hierarchy implementation.
