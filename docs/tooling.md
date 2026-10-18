# Tooling policy

Limits apply to handwritten JS/TS/TSX, including configs and tests. ESLint counts
blank lines/comments. Generated output and dependencies are excluded. Inline
rule configuration is disabled by the lint command. CI runs the same check.

ESLint 10 uses import-x with the TypeScript resolver. Automatic peer installation
is disabled. jsx-a11y 6.10.2 declares an older ESLint peer range; the workspace
explicitly extends it to 10. A compatibility test proves representative missing
image alternatives and unassociated labels remain rejected. Remove this package
extension when the plugin publishes matching metadata; do not disable its rules.

TypeScript 5.9 is pinned for the current type-aware lint/build tooling. Compiler
upgrade requires passing the complete check, not accepting peer warnings.
