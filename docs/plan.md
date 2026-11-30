# Delivery plan

The current backlog has 64 active tickets: 27 implementation/mixed tickets and 37
acceptance tickets (8 are HEN Henderson follow-ups in B15). Three embedded-provider tickets remain optional. The 43 retired
records and four parent indexes are not scheduled as duplicate implementation.
Developer Settings and the Home redesign are already delivered, not future scope.

Canonical scheduling lives in [delivery/plan.json](delivery/plan.json) and one JSON
file per batch under delivery/batches. `pnpm plan:check` validates coverage, unique
ownership, dependency graph and commit/verification checkpoints. `pnpm test` also
checks plan integrity. No ticket is marked done merely because it appears in a batch.

## Ordered batches

| Order | Batch                                                              | Primary tickets                                                      | Depends on  |
| ----- | ------------------------------------------------------------------ | -------------------------------------------------------------------- | ----------- |
| 1     | [B13 Monorepo enforcement — completed](delivery/batches/B13.json)  | SPLIT01                                                              | —           |
| 2     | [B01 Authoring feedback / view memory](delivery/batches/B01.json)  | UX02, HB04                                                           | —           |
| 3     | [B03 Whole-house placement](delivery/batches/B03.json)             | HB06, HB07, HB05                                                     | B01         |
| 4     | [B02 Measured setup](delivery/batches/B02.json)                    | HB25                                                                 | B01         |
| 5     | [B09 MCP reliability / client security](delivery/batches/B09.json) | MCP03, MCP04, MCP-H01                                                | —           |
| 6     | [B10 Measured rendering](delivery/batches/B10.json)                | VIS02, HB29, VIS01, VIS03, VIS04                                     | —           |
| 7     | [B04 Explicit walls](delivery/batches/B04.json)                    | REL02a–c, HB14                                                       | B01         |
| 8     | [B05 Slabs / circulation](delivery/batches/B05.json)               | HB18, REL03, HB19–23                                                 | B04         |
| 9     | [B06 Roof / terrain / landscape](delivery/batches/B06.json)        | REL04, VIS06, VIS05                                                  | B04, B05    |
| 10    | [B07 Assemblies / services](delivery/batches/B07.json)             | REL05, HB13                                                          | B04–06      |
| 11    | [B08 Drawings / issued artifacts](delivery/batches/B08.json)       | 08, HB27                                                             | B04, B05    |
| 12    | [B11 Core native acceptance](delivery/batches/B11.json)            | HB01–03, HB08–12, HB15–17, HB24, HB26, HB30–31, SHELL01-26, REF01-04 | B01–03, B10 |
| 13    | [B12 Installed-client interoperability](delivery/batches/B12.json) | APP-MCP, MCP02, MCP09, MCP-CONNECTIONS, MCP-EXPOSURE, HB28           | B09         |
| 14    | [B14 Signed release / update](delivery/batches/B14.json)           | 10                                                                   | B10–13      |
| 15    | [B15 Henderson authoring follow-ups](delivery/batches/B15.json)    | HEN01–HEN08                                                          | —           |

B13 is completed with evidence in [monorepo/B13.md](monorepo/B13.md).
The default next batch is **B01**. B09 and B10 also have no batch prerequisite;
their environment/entry criteria still apply. Ordering is a delivery preference,
not an artificial dependency between independent capabilities. Work remains
sequential unless the user explicitly asks for parallel work.

Each active ticket has one primary owner. Related acceptance scenarios may be run
together and share precise evidence, but ticket ownership and criteria stay explicit.
For example, B05 combines slab holes with the stair/ramp journeys that exercise them;
B10 combines rendering optimization with native material/render-panel verification.
A single ticket such as HB25 still gets several small, complete commits.

## Take, verify, commit

1. Select a batch whose prerequisites are completed and whose entry criteria can be
   met. Set its state to in-progress; identify the next work item in today's map.
2. Read the named tickets, current code and existing evidence. Preserve completed
   behavior; implement only the recorded remaining delta. The current OpenDesign
   waiver applies to this work; honor later user direction about design review.
3. Deliver one work item end to end, including model/commands/UI/persistence where
   relevant. Do not commit a schema-only or disconnected screen as a finished slice.
4. Run focused meaningful checks while changing code. Before an implementation
   commit, run `pnpm check`, inspect actual affected UI and record exact coverage and
   limits. A document/evidence-only commit needs the corresponding validation.
5. **Commit immediately after that verified work item.** Use the proposed Conventional
   Commit subject or a more accurate final subject. Do not wait for the whole batch.
6. Record the commit SHA and evidence paths in the batch. Update current structured
   acceptance criteria/status only when actual results warrant it; preserved migrated
   source text stays historical. Local developer-mode notes alone do not close tickets.
7. Complete the batch only when every owned ticket exit is evidenced. Missing native,
   provider, VoiceOver or signing prerequisites keep the relevant work open/blocked.
   Never restore a deleted completed ticket to make coverage validation pass.

The batch files define **47 commit checkpoints**, each with scope and scenario checks.
A checkpoint may be split further if it cannot remain a small complete vertical slice.
Use [delivery/README.md](delivery/README.md) for scheduling and evidence conventions.

## Acceptance and release boundaries

B11 can establish a baseline for existing capabilities before every advanced model
batch lands. Later geometry/asset work must rerun the affected native, artifact,
interop and performance scenarios. Earlier proof is not silently extended to new code.
A release explicitly freezes included scope; advanced unshipped services/terrain are
not implicitly required or advertised. Packaging exists; signed downloaded install,
notarization and update acceptance remain open in B14.

MCP05, MCP06 and MCP07 stay deferred until embedded provider chats are chosen as
product scope. They are not prerequisites for external MCP interoperability.
Turborepo adoption is a separate follow-up after B13, with measured cache invalidation
and desktop-watch behavior; it is not hidden inside the package-extraction ticket.
