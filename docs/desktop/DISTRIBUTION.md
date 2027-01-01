# Home for Apple Silicon Macs

Run commands from house-app with the pinned pnpm version. Recipient needs an Apple
Silicon Mac, macOS 13 or newer. No developer checkout, Node, pnpm or local web server.

## Build

- `pnpm package:mac`: production build, ad-hoc signed DMG and ZIP for local testing.
- `pnpm package:mac:dir`: production build and executable application bundle only.
- `pnpm release:mac`: all checks, Developer ID signing and Apple notarization.

Outputs: `release/Home-0.1.0-arm64.dmg`, `release/Home-0.1.0-arm64.zip` and
`release/mac-arm64/Home.app`. Version comes from root package.json; About and the
connection for assistants say it too. DMG opens with Home and an Applications link: drag
Home into Applications, then launch it there. ZIP contains the complete Home.app; share
that ZIP rather than the inner Mach-O executable, which cannot run independently of its
frameworks and resources.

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

The menu at the project's name and the File menu of the Mac offer the same actions: Open
project (Cmd O), Save (Cmd S), Save as (Shift Cmd S), Import project and Save a copy.
Settings → Files & recovery has them too, with the full path of the file. The menu also has
New project (Cmd N) and Settings (Cmd ,). What can't be done at the moment is grey.

- Save: the first save asks for a folder and a name; later saves go to that file.
- Save as: choose a new file. From then on the project is saved there.
- Open project: check the document, open it and remember its file. A file that already
  belongs to a project in Home opens that project.
- Import project: makes an independent project. The original file is only read.
- Save a copy: writes a separate file. The project stays with its own one.

`.house` is gzip-compressed binary containing the complete validated versioned
document. Legacy JSON remains readable; saving a .json source prompts for a .house
destination and preserves the original. Compression is not encryption. Files preserve
whole document: plot, levels, rooms, objects, finishes and relationships. App-bundled
catalog assets travel with the application; custom external source files are not
embedded automatically. Location registration persists across app restarts.

With Autosave on, every change also goes to the project's file, about a second after the
last one. With Autosave off, Save writes the file and the copy in Home. That copy and the
earlier versions are kept apart from the file, so Projects shows the house even when the
file is away.

The bar says Saved, or offers Save. A save that failed stays over the drawing with its
reason, Try again and Save a copy, until one works; on Settings it is said in the bar.
Reviewers can't save over the file, but Save as and Save a copy stay available. Before
another project is opened, Home asks "Save changes first?" only when there are changes that
it did not save: with Autosave off, or after a save that failed. A canceled dialog or a
file that can't be read leaves the drawing as it is.

A file that another program changed is not replaced at once: the first Save says so, and
only a second one replaces it. At the start, a file that is newer than the copy in Home is
opened from the file. A file that is marked as read only is left alone. A save keeps who
may open the file; a new one can be opened by its owner only.

Exports (drawing, schedule, project file, wall quantities, diagnostics, 3D image) ask for
a place. Their name begins with the project's, like `Villa, Ground floor.svg`; only the
diagnostics have one of their own. They are called exported when they are on the disk.

Renderer cannot send arbitrary write paths. Native picker issues one-use binding
tickets; main validates schemas, serializes file operations, bounds document sizes,
and uses temporary write/fsync/rename. File-location metadata is validated and a
corrupt existing metadata file is retained as an `.invalid-*` backup.

## Limits and verification

See VERIFICATION.md. Native picker automation and downloaded Gatekeeper acceptance
require separate manual verification. File format is a document snapshot, not a
multi-user file-locking system: Home notices that a file was changed elsewhere, but it
does not merge. Avoid editing the same file in two apps at once.

Closing the window and quitting go one way: Command-W, Command-Q, the Dock, a log out
and a restart of the Mac. Home first writes the last change to the project's file. It asks
"Save changes first?" only when something would be lost: autosave is off and there are
changes, the file was changed outside Home, or the file can't be written. Cancel also
stops the quit. A page that does not answer for 3 seconds is closed; what it had stored is
on the disk by then, and the next start writes it to the file. The next window opens where
this one was left.

Packaging uses electron-builder 26.15.3 and bundled Electron. Root tslib pins a
missing runtime helper in the builder's dependency tree under strict pnpm. The Dock and
the Finder use PNG and ICNS, the favicon an SVG; the app bar draws the mark itself.
Sources and identity notes live in build/ICON-LICENSE.md. Sources: electron.build/mac and
electron.build/dmg.

Home retains the installed House profile directory and com.house.architecture app
ID. Existing .house files, @house package names, house_* MCP tools and client
configuration IDs remain compatible. The display name, menu and new bundles are Home.
