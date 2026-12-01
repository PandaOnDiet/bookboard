# Redesign audit: existing vs better

Bookboard panel 0.5.0. Written 2026-12-01, before any layout or flow change. Scope agreed with
Panda: layout, hierarchy, flow and wording. No colours or tokens, because the host draws them.

| ID | Screen | Exists today | What works | What is weak (evidence) | Better version | Decision | Must not lose |
|---|---|---|---|---|---|---|---|
| INV-001 | Pane | Project name heading | Clear which board | Repeated by the picker below it (INV-004/005): the name shows twice | One header line: name + "switch" | Improve | yes |
| INV-002 | Pane | ↻ Refresh | Works | Rarely needed (INV-030 auto-refreshes) but sits in the top row | Keep in header, after the name | Keep | yes |
| INV-003 | Pane | Close | Works | — | Keep | Keep | yes |
| INV-004/005/006 | Pane | Folder picker + path input | Any folder reachable | Drawn above the board on every render, so the tasks start 3 rows down (code: :485 renders `picker` before the tabs, always) | Hidden behind a "switch" button in the header; opens the picker and the path field | Improve | yes |
| INV-007 | Pane | Empty state | One clear action | — | Keep | Keep | yes |
| INV-008 | Pane | Tabs "☑ To do N" / "📌 Notes N" | Separates notes from tasks | Label says "To do" but N counts To do + In progress (:487). Notes on a second tab hide the standing instructions Claude follows | One view: a progress line, then tasks; notes as a short strip with its own count (see Q-1) | Improve | yes |
| INV-009 | Tasks | Add a task input | Fast | — | Keep, directly under the progress line | Keep | yes |
| INV-010/011 | Tasks | In progress, To do cards with counts | Clear sections | No overall progress. Cline's Focus Chain shows "3/8" in the task header | Progress line on top: "1 in progress · 2 to do · 5 done" | Improve | yes |
| INV-012 | Tasks | Parked card (when any) | Hidden when empty | — | Keep | Keep | yes |
| INV-013 | Tasks | Done, last 5 | Short | Done grows forever in the file; Obsidian Kanban and Boardwalk give an archive | Keep last 5; archive is a new feature, Q-3 | Keep | yes |
| INV-014/015 | Notes | Pin input + notes card | Works | Behind a tab (see INV-008) | Notes strip in the main view; input in it | Improve | yes |
| INV-016 | Row | Title, cut at 140, Done struck | Readable | The date is stripped (:102), so a task started 9 days ago looks like one started today | Add a dim age: "started 9 d ago" | Improve | yes |
| INV-017 | Row | 3 move buttons per open row | Every move is one click | A wall of buttons: 3 per row × every open task. The one likely action is not separated from the rest | Show the next action (▶ Start or ✓ Done) and a "⋯" that shows the other moves | Improve | yes |
| INV-018 | Row | more / less | Works | — | Keep | Keep | yes |
| INV-019 | Card | "Nothing here." | — | — | Keep | Keep | yes |
| INV-020 | Pane | Phone: buttons only | Degrades | — | Keep; the new layout must also work without Input/Select | Keep | yes |
| INV-021 | Pane | Toasts | Failures visible | — | Keep | Keep | yes |
| INV-022/023 | Reply | 📌 Note / ＋ Task under replies | Fast capture from a reply | — | Keep | Keep | yes |
| INV-024 | Reply | 📋 Board toggle | Works | — | Keep | Keep | yes |
| INV-025/026 | Command | /board-check, /show-board | Works | — | Keep | Keep | yes |
| INV-027/028 | Claude | board tool, summary per prompt | Core feature | — | Keep unchanged (not UI) | Keep | yes |
| INV-029/030 | Pane | Auto-open, auto-refresh | Works | — | Keep | Keep | yes |
| INV-031 | Row | Park reason | Claude can give one | The panel's Park always writes "no reason given" | "⋯ → Park" asks for a reason in the add field (optional) | Improve | yes |
| INV-032 | Claude | Debug log | — | — | Keep | Keep | yes |

**Not in the inventory (missing features found):** no way to edit a title or delete a task
from the panel (only notes can be removed, by Unpin). Q-2.

## Competitors

The claims below come from web search result summaries, 2026-12-01. I did not open each page
one by one, so treat each claim as unverified until checked.

| Screen | Product | Better at | Falls short | Source |
|---|---|---|---|---|
| Pane | Markdown Kanban (VS Code) | Compact sidebar view of a `.kanban.md` file; edits sync back to the file | Board in a separate editor tab, not beside the chat | https://awesome.ecosyste.ms/projects/github.com%2Fholooooo%2Fmarkdown-kanban |
| Pane | Cline Focus Chain | Progress "3/8" in the task header; list kept as editable Markdown | One task's checklist, not a project board; no pinned notes | https://docs.cline.bot/features/focus-chain.md |
| Pane | Cursor agent to-dos | — | Users ask for a list pinned at the top or in its own pane, because the list in the chat scrolls away | https://forum.cursor.com/t/feature-todo-list-at-the-top-of-chat-panel/101141 |
| Tasks | Augment tasklist | Clear lifecycle todo → in progress → finished / cancelled, streamed as the agent works | No pinned notes | https://www.augmentcode.com/blog/how-we-built-tasklist |
| Done | Obsidian Kanban / Boardwalk | Archive finished cards; restore or delete them | Archive section in the same file grows | https://community.obsidian.md/plugins/boardwalk |

## Open questions for the checkpoint

- **Q-1** Notes: one view with a notes strip (recommended), or keep the two tabs?
- **Q-2** Add "Edit" and "Delete" for tasks in the panel? (new features, not a redesign of existing ones)
- **Q-3** Add an archive for Done? It changes the board file shape, so the board skill must change too.

## Checkpoint

- **Reviewed by:** Panda on 2026-12-01
- **Changes asked for:** keep the two tabs (Q-1: tabs, not one view; tab renamed "Tasks").
  Add all four: Edit, Delete, Park with a reason, Archive Done (Q-2, Q-3). Archive writes
  `.board/archive.md`, so `board.md` and the board skill keep their shape.
