# Executable delivery schedule

[../plan.md](../plan.md) is the human-readable order. plan.json and batches/*.json
are the machine-readable source for ownership, dependencies, entry/exit criteria,
work-item scope, proposed commit subjects and verification scenarios.

Run `pnpm plan:check` before taking a batch and after changing the backlog/schedule.
The output lists batches whose dependencies are satisfied; it does not certify that
native/account/hardware prerequisites or entry checks have been met.

## States and evidence

- planned: scheduled; no completion claimed.
- in-progress: one batch/work item is being executed.
- blocked: name the specific unavailable prerequisite and retain unfinished scope.
- completed: every owned ticket exit has actual evidence, and commit IDs/evidence
  paths are recorded. Do not use this for implementation-only or smoke-only success.

Append each verified work-item commit to commits and its evidence document to evidence.
Evidence records fixture, environment, expected/observed outcome, test command/result
and known limits. Actual native/provider/picker/VoiceOver proof stays distinct from
unit tests and browser bridge fixtures. Manual UI notes can support investigation;
they do not certify CI or change repository ticket status automatically.

## Coverage and history

Live batches must cover every current planned/partial/verification ticket exactly
once. Deferred tickets belong to plan.json's optional lane. Retired records and
parent epics are not scheduled as duplicate work. Completed batch history may retain
IDs of completed tickets the user has deleted. Update live ownership when a ticket
is closed/deleted; never recreate the ticket to satisfy a test.

Dependencies reference batches and must be acyclic. Proposed commit subjects and
verification checks are required for every work item. Completion requires recorded
evidence and commit IDs; human review still determines whether the proof satisfies
its scenario. A green plan validator does not turn a native checklist into a pass.

## Current work being committed

The existing changes are separated into package ownership, canvas controls,
JSON-backed developer settings, Home presentation, then this delivery schedule.
Each implementation tree is exported from the Git index and checked in a separate
checkout before committing, so a later staged feature cannot hide an earlier broken
commit. Generated screenshots, build outputs, node_modules and temporary profiles
remain outside tracked source. No remote push is included in this task.
