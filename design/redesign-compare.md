# Redesign comparison: Bookboard panel (0.5.0 → 0.6.0)

Host-component UI (`standards/build-checks.md`, "Host-component UIs"). One row per screen in
`design/redesign-audit.md`. No screenshots were saved; the "before" is read from the code at
commit 381436d, the "after" was checked by Panda in Claude Code.

| Screen | Level | Existing | Redesign | Lost | Better in the redesign | Better in the existing |
|---|---|---|---|---|---|---|
| Panel | Flow | read from hooks/register.tsx at 381436d; no screenshot | seen by Panda 2026-12-01 (0.6.0 loaded in Claude Code) | none | Picker folded behind ⇄ Switch; progress line; task age; next move up front with ⋯ for the rest; Edit, Delete, Park with a reason, Archive all; tab named "Tasks" | Every move was one click; now Park, Back and Done-from-To-do take two (⋯ first) |
| Chat | Unchanged | read from hooks/register.tsx at 381436d | the same code; reply buttons, commands and board tool unchanged | none | — | — |
