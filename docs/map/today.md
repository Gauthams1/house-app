# Today — package ownership

- Extracted scene runtime and consolidated settings UI/registry under capability owners.
- Public exports, declared dependencies and import boundaries updated together.
- Existing user work preserved; later canvas/developer/Home slices remain separate.
- Staged-tree pnpm check passed: 99 files / 363 tests, lint, types and builds.

# Today — clean Git baseline

- Goal: first source commit in existing house-app Git repository; no remote push.
- Exclude dependencies, builds/installers, local secrets, logs, editor metadata,
  original memory backups and generated visual evidence. Preserve local files.
- Retain bundled runtime assets/licenses required for offline builds; exclude raw
  parent asset archive. Pin shipped asset hashes for independent checkout checks.
- Copy four required legacy MCP fixtures into packages/project-model/src/examples; keep parent originals.
- Verify strict checks, staged file/size and secret audit, ignored build paths,
  then commit clean baseline. No user source reset or deleted-ticket restoration.
- Audit: no credential-signature matches; required runtime assets remain versioned.
  Generated audit JSON/images excluded alongside builds and dependency caches.

## Canvas controls

- Command/Ctrl gates object movement; plain drag navigates, wheel zooms, F fits.
- Floor shortcuts and pan state remain outside the document/history.
- Staged-tree pnpm check passed (99 files / 363 tests); broad native gesture acceptance remains open.
