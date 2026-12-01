# Frontend inventory: Bookboard (panel 0.5.0)

What the current UI does, before the redesign (`standards/build-checks.md` section 1).

- **Sources read:** `hooks/register.tsx` (whole file, 507 lines), `.claude-plugin/plugin.json`
- **Run locally:** no. The panel is a Claude Code mod and draws only inside Claude Code
  (VS Code panel, terminal, phone app). No host stub exists yet. See Screenshots.
- **Date:** 2026-12-01
- **Platform:** host components only (`Box`, `Text`, `Button`, `Select`, `Input`, `Markdown`).
  No CSS, colours or fonts. The phone app has no `Input` or `Select`.

Kind: screen | control | menu | dialog | tab | state | setting | message action

| ID | Screen | Kind | Item | What it does | Where in code |
|---|---|---|---|---|---|
| INV-001 | Pane | control | Project name heading | Shows the folder name of the board | register.tsx:419 |
| INV-002 | Pane | control | ↻ Refresh | Re-reads `.board/board.md` | :421 |
| INV-003 | Pane | control | Close | Closes the pane | :422 |
| INV-004 | Pane | control | Folder picker ("Board for") | Picks this chat's folder or another workspace folder; shown only with 2+ folders and a `Select` | :407-410 |
| INV-005 | Pane | state | "Board for {name}" text | Fallback when no picker | :411 |
| INV-006 | Pane | control | Folder path input ("Or type a folder path…", use) | Switches to any typed folder | :412-413 |
| INV-007 | Pane | state | No board yet + "Create the board" | Empty state; writes the five empty sections | :427-435 |
| INV-008 | Pane | tab | "☑ To do N" / "📌 Notes N" | Switches between tasks and notes; N for tasks counts To do + In progress | :477-489 |
| INV-009 | Tasks tab | control | "Add a task…" input | Appends to To do | :497-498 |
| INV-010 | Tasks tab | state | In progress card + count | Always shown | :499 |
| INV-011 | Tasks tab | state | To do card + count | Always shown | :500 |
| INV-012 | Tasks tab | state | Parked card | Shown only when it has items | :501 |
| INV-013 | Tasks tab | state | Done card, last 5, newest first, "· last 5" | Shown only when it has items | :502 |
| INV-014 | Notes tab | control | "Pin a note…" input | Appends to Pinned notes | :492-493 |
| INV-015 | Notes tab | state | Pinned notes card | Lists notes | :494 |
| INV-016 | Row | state | Title as Markdown, cut at 140 chars; Done struck through; Done and Parked dimmed | | :448-455 |
| INV-017 | Row | control | Moves: In progress → ✓ Done / Park / Back; To do → ▶ Start / ✓ Done / Park; Parked → Unpark; Done → Reopen; Note → Unpin | Moves the line; re-reads first so outside edits are kept | :439-460, :186-193 |
| INV-018 | Row | control | more / less | Shows the whole long title | :461-463 |
| INV-019 | Card | state | "Nothing here." | Empty section | :472 |
| INV-020 | Pane | state | Phone app: buttons only (no inputs, no picker) | | :388-390 |
| INV-021 | Pane | message action | Toasts: "<action> failed: …", "That item changed on disk; the board is refreshed.", "Type something first." | | :45, :188, :205 |
| INV-022 | Reply | message action | 📌 Note under each final reply | Puts the reply (one line, 500 chars) in the note field, opens Notes tab and pane | :313-324 |
| INV-023 | Reply | message action | ＋ Task under each final reply | Same, into the task field | :325 |
| INV-024 | Reply | message action | 📋 Board / 📋 Close board, newest reply only | Opens or closes the pane | :326-331 |
| INV-025 | Command | control | `/board-check` | Reports surfaces, panes, folders | :337-342 |
| INV-026 | Command | control | `/show-board [path]` | Opens the pane, optionally for a folder | :344-349 |
| INV-027 | Claude | setting | `board` tool (list, add, note, move, unpin, park reason) | Claude's way to change the board | :211-233, :245-262 |
| INV-028 | Claude | setting | Board summary on every prompt | Standing instructions + open items | :174-183, :359-364 |
| INV-029 | Pane | state | Auto-open on session start and attach | | :270, :281 |
| INV-030 | Pane | state | Auto-refresh after turns and after Bash/Edit/Write touch the board | | :292-301, :367-383 |
| INV-031 | Row | state | Park reason "title — why"; leaving Parked drops it; panel Park writes "no reason given" | | :131, :191 |
| INV-032 | Claude | setting | `BOOKBOARD_DEBUG` log file | | :32-39 |

## Screenshots of the existing screens

None yet. The pane needs Claude Code to draw it. `docs/preview.svg` is an illustration, not a
capture, so it does not count. Open item: Panda takes one screenshot of the pane (tasks tab,
notes tab, one reply with its buttons) in VS Code, or a host stub is built.

| Screen | File | How it was captured | Demo data |
|---|---|---|---|
| Pane, tasks tab | — | not captured | — |
| Pane, notes tab | — | not captured | — |
| Reply buttons | — | not captured | — |
