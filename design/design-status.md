# Design status: Bookboard panel

**Phase:** Released as Bookboard 0.6.0 (redesign of the panel; no brand or tokens, because the host draws all styling)
**Mode:** Redesign. Platform: host components (Claude Code mod), not web or mobile.

## Decided

- 2026-12-01, Panda: scope is layout, hierarchy, flow and wording only. No colours or tokens.
- 2026-12-01, Panda: keep the two tabs (tasks, notes). Add Edit, Delete, Park with a reason
  and Archive Done.
- 2026-12-01, Cane: archive goes to `.board/archive.md`, not a new section in `board.md`, so
  the board skill and Claude's summary do not change.

## What changed (0.5.0 → next)

| Audit row | Change |
|---|---|
| INV-001, INV-004/005/006 | Folder picker folded behind "⇄ Switch" in the header; it stays open when the folder has no board |
| INV-008 | Tab "☑ To do N" renamed "☑ Tasks N" (N counted To do + In progress) |
| INV-010/011 | Progress line under the header: "1 in progress · 2 to do · 5 done" (+ parked when any) |
| INV-016 | Each row shows its age: "added 3 d ago", "started today", "pinned yesterday" |
| INV-017 | Each row shows its next move only; "⋯" opens the other moves, Edit and Delete |
| INV-031 | Park asks for an optional reason in a field (phone app: parks at once, as before) |
| new | Edit a title (keeps box, section and date); Delete with a second press; "Archive all" on the Done card |

## Open

- **O-1 (closed 2026-12-01):** Panda loaded 0.6.0 and confirmed the panel looks updated. No screenshots were saved. The panel draws
  only inside Claude Code. Panda: load this copy of Bookboard and look at the tasks tab, the
  notes tab, one "⋯" menu and the Park field.
- **O-2 (closed 2026-12-01):** Panda chose to port it. Copied to `D:\VS Code\panda-board` (the installed copy); 17 of 17 tests pass there.
- **O-3 (closed 2026-12-01):** DesignPrint 0.11.1 `coverage-check --host --built hooks --built tests`
  passes: 32 of 32 kept, comparison in `design/redesign-compare.md` (Panel: Flow, Chat: Unchanged).
- **O-4:** competitor claims in the audit come from search summaries, not opened pages.

## Where we stopped

- **When:** 2026-12-01, by Cane (Claude) with Panda
- **Phase:** Build
- **Skill and step:** journey → redesign; build done, proof (build check 5) not done
- **Done in this sitting:** inventory (32 rows), audit reviewed by Panda, panel rebuilt in
  `hooks/register.tsx`, 3 new tests, 17 of 17 tests pass (`claude plugin test .`)
- **Next action:** none for the panel. Open: O-4.
- **Waiting on:** nothing
