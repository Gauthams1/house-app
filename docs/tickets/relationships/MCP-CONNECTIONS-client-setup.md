# MCP Connections: local client setup

Status: implemented and automated checks passed; live vendor-client acceptance remains manual. Design gate passed 2026-10-17.

Entry: authenticated local MCP exists; OpenDesign run bcb29718-3d6d-491a-87b2-efcb3f7a7347 completed. Read full connections-setup bundle and spec; reviewed light/dark client setup in isolated browser. No screen sharing.

Dependencies: desktop bridge, active document channel, authenticated HTTP, project edit grant.

Slices: (1) protocol negotiation and observed initialization; (2) typed native server self-check and live tool catalog; (3) Claude Code/Codex/OpenCode manual setup and masked/copyable credentials; (4) project scope, prompts, troubleshooting and repository handoff; (5) automated transport, config and UI acceptance.

Exit: client instructions visible before enable; correct token/endpoint substitutions; no shell execution or silent config overwrite; token hidden by default; self-check separate from external initialize; server stop revokes token/writes; context switch revokes writes; actual catalog rather than proposed tool names; native/browser limitations explicit; full check passes.

Scenarios: all three configs parse/quote correctly, copy uses current token, clipboard failure fallback, stopped browser disables native controls, enable/check/initialize/read/preview/apply/re-read, reject unauthorized/stale/project-switched writes, negotiate supported versions, rotate invalidates old credentials, reopen persistence and Undo. Record actual evidence in docs/relationships/VERIFICATION.md.

Evidence: docs/relationships/CONNECTIONS.md and VERIFICATION.md. Real native listener
self-check/auth/version/revocation tests; isolated browser renderer interactions with
explicit bridge fixture and actual browser-only disabled states. No actual vendor
account/client session or native window acceptance is claimed.
