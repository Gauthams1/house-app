# Security policy

## Supported versions

Home is in active development and has no tagged releases yet. Security fixes land on `master`.

## Reporting a vulnerability

**Please do not open a public issue for a vulnerability.**

Use GitHub's private reporting: open the repository's **Security** tab and choose **Report a vulnerability**. If that
option is not available, open a public issue that says only that you have a security report and asks for a private
contact. Do not include details in it.

Include what you can:

- the affected area and commit,
- steps or a project file or MCP call that reproduces it,
- the impact you expect.

You can expect an acknowledgement within a few days. Home is maintained by a small team, so a fix may take longer.
We will credit you in the fix unless you prefer otherwise.

## What is in scope

Home runs on your machine and keeps your projects local. The areas that matter most:

- **The local MCP server.** It is opt-in and listens on loopback only, with token authentication, Host and Origin
  checks, per-category tool permissions and an explicit grant for model edits. Anything that lets a client act
  without a grant, read the token, widen its own permissions or reach the server from off the machine is in scope.
- **Electron IPC and the renderer boundary.** The renderer must not reach Node, Electron or the filesystem except
  through the validated bridge.
- **File handling.** Project JSON loading, recovery storage, native Open and Save, and asset access by catalog id.
- **Update checks.** The release check must use an HTTPS manifest and never install an unsigned build automatically.

Home does not store AI provider API keys.

## Out of scope

- Findings that need an attacker who already controls your machine or your user account.
- Schematic modelling limits. Home's checks are not code, structural or accessibility approval.
- Vulnerabilities in third-party dependencies with no demonstrated impact on Home. Report those upstream.
