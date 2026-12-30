# Home for Apple Silicon Macs

Run commands from house-app with the pinned pnpm version. Recipient needs an Apple
Silicon Mac, macOS 13 or newer. No developer checkout, Node, pnpm or local web server.

## Build

- `pnpm package:mac`: production build, ad-hoc signed DMG and ZIP for local testing.
- `pnpm package:mac:dir`: production build and executable application bundle only.
- `pnpm release:mac`: all checks, Developer ID signing and Apple notarization.

Outputs: `release/Home-0.1.0-arm64.dmg`, `release/Home-0.1.0-arm64.zip` and
`release/mac-arm64/Home.app`. Version comes from root package.json. DMG opens with
Home and an Applications link: drag Home into Applications, then launch it there.
ZIP contains the complete Home.app; share that ZIP rather than the inner Mach-O
executable, which cannot run independently of its frameworks and resources.

## Signed friend release

Current artifacts are ad-hoc signed, not notarized. Downloaded copies may be blocked
by Gatekeeper. A warning-free friend release requires your Apple Developer ID
Application certificate/private key installed in Keychain and Apple notarization
credentials. The build command does not buy, generate or bypass Apple credentials.

Set `HOUSE_SIGN_IDENTITY` to the installed Developer ID Application identity. Supply
one complete notarization credential set through your local environment:

- `APPLE_KEYCHAIN_PROFILE` (optionally `APPLE_KEYCHAIN`), or
- `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`, or
- `APPLE_API_KEY` (path), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`.

Then run `pnpm release:mac`. Missing identity or notarization credentials stop the
release command. Keep secrets outside the repository. No automatic upload or
publishing occurs. Verify successful notarization and Gatekeeper acceptance before
calling an artifact a public release.

The app is staged from compiled main/preload and renderer, with local library
models, material textures and environment bundled inside ASAR. Staging removes only
its own generated `.packaging/app` directory before copying current build outputs.
`release/` and `.packaging/` are generated and excluded from maintained-source lint.
Source `../assets/` remains untouched. No dependencies are installed on recipient Mac.

## Project files

Project files menu works throughout the native app; native macOS File menu also
provides Open (Cmd O), Save (Cmd S), Save as (Shift Cmd S), Import and Export copy.
Settings → Files exposes the same actions and a selectable current file path.

- Save: first save opens native folder/name picker; later saves reuse that location.
- Save as: choose a new file and make it this project's save destination.
- Open: validate document, open it, and remember chosen file. Reopening a registered
  project reuses its library identity.
- Import: create an independent project; original file remains a source, not a save
  destination.
- Export copy: choose an independent snapshot without changing current destination.

`.house` is gzip-compressed binary containing the complete validated versioned
document. Legacy JSON remains readable; saving a .json source prompts for a .house
destination and preserves the original. Compression is not encryption. Files preserve
whole document: plot, levels, rooms, objects, finishes and relationships. App-bundled
catalog assets travel with the application; custom external source files are not
embedded automatically. Location registration persists across app restarts.

Save is independent of local recovery. Local recovery is a separate device cache;
manual file save provides portable backup. Header shows saved/unsaved state, filename,
busy/error messages. Read-only project cannot Save over its binding; Save as and
Export copy remain available. Unsaved Open/Import asks Save first, Continue without
saving or Cancel. Canceled/invalid files preserve current drawing. Newer edits made
while a save dialog is open remain unsaved after the captured snapshot is written.

Renderer cannot send arbitrary write paths. Native picker issues one-use binding
tickets; main validates schemas, serializes file operations, bounds document sizes,
and uses temporary write/fsync/rename. File-location metadata is validated and a
corrupt existing metadata file is retained as an `.invalid-*` backup.

## Limits and verification

See VERIFICATION.md. Native picker automation and downloaded Gatekeeper acceptance
require separate manual verification. File format is a document snapshot, not a
multi-user file-locking system: avoid editing the same file in two apps at once.

Closing the window and quitting go one way: Command-W, Command-Q, the Dock, a log out
and a restart of the Mac. Home first writes the last change to the project's file. It asks
"Save changes first?" only when something would be lost: autosave is off and there are
changes, the file was changed outside Home, or the file can't be written. Cancel also
stops the quit. A page that does not answer for 3 seconds is closed; what it had stored is
on the disk by then, and the next start writes it to the file.

Packaging uses electron-builder 26.15.3 and bundled Electron. Root tslib pins a
missing runtime helper in the builder's dependency tree under strict pnpm. Native icons use PNG/ICNS; the header and favicon use the original Home SVG tile.
Sources and identity notes live in build/ICON-LICENSE.md. Sources: electron.build/mac and electron.build/dmg.

Home retains the installed House profile directory and com.house.architecture app
ID. Existing .house files, @house package names, house_* MCP tools and client
configuration IDs remain compatible. The display name, menu and new bundles are Home.
