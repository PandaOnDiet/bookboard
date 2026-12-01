# Redesign audit: existing vs better

Bookboard panel 0.5.0. Written 2026-12-01 (rows split to one id each and "Better version" updated to what was built, same day), before any layout or flow change. Scope agreed with
Panda: layout, hierarchy, flow and wording. No colours or tokens, because the host draws them.

| ID | Screen | Exists today | What works | What is weak (evidence) | Better version | Decision | Must not lose |
|---|---|---|---|---|---|---|---|
| INV-001 | Panel | Project name heading | Clear which board | Repeated by the picker below it (INV-004, INV-005): the name shows twice | One header line: name + "⇄ Switch" | Improve | yes |
| INV-002 | Panel | ↻ Refresh | Works | — | Keep in the header | Keep | yes |
| INV-003 | Panel | Close | Works | — | Keep | Keep | yes |
| INV-004 | Panel | Folder picker ("Board for") | Any workspace folder reachable | Drawn above the board on every render, so the tasks start 3 rows down (code: :485 rendered `picker` before the tabs, always) | Folded behind "⇄ Switch"; open when the folder has no board | Improve | yes |
| INV-005 | Panel | "Board for {name}" text | Names the folder | Same as INV-004 | Folded with the picker | Improve | yes |
| INV-006 | Panel | Folder path input | Any folder reachable | Same as INV-004 | Folded with the picker | Improve | yes |
| INV-007 | Panel | Empty state | One clear action | — | Keep | Keep | yes |
| INV-008 | Panel | Tabs "☑ To do N" / "📌 Notes N" | Separates notes from tasks | Label says "To do" but N counts To do + In progress (:487) | Keep the two tabs (Panda, Q-1); rename to "☑ Tasks N" | Improve | yes |
| INV-009 | Panel | Add a task input | Fast | — | Keep | Keep | yes |
| INV-010 | Panel | In progress card + count | Clear section | No overall progress. Cline's Focus Chain shows "3/8" in the task header | Progress line above the tabs: "1 in progress · 2 to do · 5 done" | Improve | yes |
| INV-011 | Panel | To do card + count | Clear section | Same as INV-010 | Same progress line | Improve | yes |
| INV-012 | Panel | Parked card (when any) | Hidden when empty | — | Keep | Keep | yes |
| INV-013 | Panel | Done, last 5 | Short | Done grows forever in the file; Obsidian Kanban and Boardwalk give an archive | Keep last 5; add "Archive all" (Q-3) | Improve | yes |
| INV-014 | Panel | "Pin a note…" input | Works | — | Keep on the Notes tab (Q-1) | Keep | yes |
| INV-015 | Panel | Pinned notes card | Works | — | Keep on the Notes tab (Q-1) | Keep | yes |
| INV-016 | Panel | Title, cut at 140, Done struck | Readable | The date is stripped (:102), so a task started 9 days ago looks like one started today | Add a dim age: "started 9 d ago" | Improve | yes |
| INV-017 | Panel | 3 move buttons per open row | Every move is one click | A wall of buttons: 3 per row × every open task | The next move (▶ Start or ✓ Done) up front; "⋯" holds the rest, Edit and Delete (Q-2) | Improve | yes |
| INV-018 | Panel | more / less | Works | — | Keep | Keep | yes |
| INV-019 | Panel | "Nothing here." | — | — | Keep | Keep | yes |
| INV-020 | Panel | Phone: buttons only | Degrades | — | Keep; the new layout also works without Input/Select | Keep | yes |
| INV-021 | Panel | Toasts | Failures visible | — | Keep | Keep | yes |
| INV-022 | Chat | 📌 Note under each reply | Fast capture from a reply | — | Keep | Keep | yes |
| INV-023 | Chat | ＋ Task under each reply | Fast capture from a reply | — | Keep | Keep | yes |
| INV-024 | Chat | 📋 Board toggle | Works | — | Keep | Keep | yes |
| INV-025 | Chat | /board-check | Works | — | Keep | Keep | yes |
| INV-026 | Chat | /show-board | Works | — | Keep | Keep | yes |
| INV-027 | Chat | Claude's board tool | Core feature | — | Keep unchanged (not UI) | Keep | yes |
| INV-028 | Chat | Board summary on every prompt | Core feature | — | Keep unchanged (not UI) | Keep | yes |
| INV-029 | Panel | Auto-open on start and attach | Works | — | Keep | Keep | yes |
| INV-030 | Panel | Auto-refresh after turns and board edits | Works | — | Keep | Keep | yes |
| INV-031 | Panel | Park reason | Claude can give one | The panel's Park always wrote "no reason given" | "⋯ → Park…" asks for an optional reason | Improve | yes |
| INV-032 | Chat | Debug log (BOOKBOARD_DEBUG) | — | — | Keep | Keep | yes |

**Not in the inventory (missing features found):** no way to edit a title or delete a task
from the panel (only notes can be removed, by Unpin). Q-2.

## Competitors

The claims below come from web search result summaries, 2026-12-01. I did not open each page
one by one, so treat each claim as unverified until checked.

| Screen | Product | Better at | Falls short | Source |
|---|---|---|---|---|
| Panel | Markdown Kanban (VS Code) | Compact sidebar view of a `.kanban.md` file; edits sync back to the file | Board in a separate editor tab, not beside the chat | https://awesome.ecosyste.ms/projects/github.com%2Fholooooo%2Fmarkdown-kanban |
| Panel | Cline Focus Chain | Progress "3/8" in the task header; list kept as editable Markdown | One task's checklist, not a project board; no pinned notes | https://docs.cline.bot/features/focus-chain.md |
| Panel | Obsidian Kanban / Boardwalk | Archive finished cards; restore or delete them | Archive section in the same file grows | https://community.obsidian.md/plugins/boardwalk |
| Chat | Cursor agent to-dos | — | Users ask for a list pinned at the top or in its own pane, because the list in the chat scrolls away | https://forum.cursor.com/t/feature-todo-list-at-the-top-of-chat-panel/101141 |
| Chat | Cline Focus Chain | Checklist stays visible across context resets | Tied to one task | https://docs.cline.bot/features/focus-chain.md |
| Chat | Augment tasklist | Clear lifecycle todo → in progress → finished / cancelled, streamed as the agent works | No pinned notes | https://www.augmentcode.com/blog/how-we-built-tasklist |

## Open questions for the checkpoint

- **Q-1** Notes: one view with a notes strip (recommended), or keep the two tabs?
- **Q-2** Add "Edit" and "Delete" for tasks in the panel? (new features, not a redesign of existing ones)
- **Q-3** Add an archive for Done? It changes the board file shape, so the board skill must change too.

## Checkpoint

- **Reviewed by:** Panda on 2026-12-01
- **Changes asked for:** keep the two tabs (Q-1: tabs, not one view; tab renamed "Tasks").
  Add all four: Edit, Delete, Park with a reason, Archive Done (Q-2, Q-3). Archive writes
  `.board/archive.md`, so `board.md` and the board skill keep their shape.
