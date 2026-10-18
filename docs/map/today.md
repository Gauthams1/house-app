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
