import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, Register } from 'claude-code'

const PANE = 'bookboard'
const TOOL = 'mcp__bookboard__board'
const SECTIONS = ['Pinned notes', 'To do', 'In progress', 'Parked', 'Done'] as const
type Section = typeof SECTIONS[number]
const EMPTY = '# Board\n\n' + SECTIONS.map(s => '## ' + s + '\n').join('\n')

const board = atom({ plugin: 'bookboard', key: 'board' } as const, '', { shape: 'board-1' })
const project = atom({ plugin: 'bookboard', key: 'project' } as const, '', { shape: 'project-1' })
// The workspace's folders, found once per session (see findFolders).
const folders = atom({ plugin: 'bookboard', key: 'folders' } as const, [] as string[], { shape: 'folders-1' })
// What is typed in each field, kept as it is typed: VS Code hands onSubmit an empty value.
const drafts = atom({ plugin: 'bookboard', key: 'drafts' } as const, {} as Record<string, string>, { shape: 'drafts-1' })
// Claude's final reply of each turn (newest last), so its buttons go under that reply only.
// Items whose long text is shown whole ("more" pressed), by section and place.
const expanded = atom({ plugin: 'bookboard', key: 'expanded' } as const, [] as string[], { shape: 'expanded-1' })
// Which half of the panel is shown: the tasks or the pinned notes.
const tab = atom({ plugin: 'bookboard', key: 'tab' } as const, 'todo' as 'todo' | 'notes' | 'map', { shape: 'tab-1' })
// The project map (.board/map.md): one line per part of the project.
const mapText = atom({ plugin: 'bookboard', key: 'map' } as const, '', { shape: 'map-1' })
const replies = atom({ plugin: 'bookboard', key: 'replies' } as const, [] as string[], { shape: 'replies-1' })
// The folder picker is folded away until "⇄ Switch" is pressed.
const switching = atom({ plugin: 'bookboard', key: 'switching' } as const, false, { shape: 'switching-1' })
// The row whose "⋯" moves are open ('del:' + id while a delete waits for its second press).
const menu = atom({ plugin: 'bookboard', key: 'menu' } as const, '', { shape: 'menu-1' })
// The row being edited, or parked with a reason, in its own field.
const editing = atom({ plugin: 'bookboard', key: 'editing' } as const, null as null | { id: string; line: string; mode: 'edit' | 'park' }, { shape: 'editing-1' })

const clean = (p: string) => p.replace(/\\/g, '/').replace(/\/+$/, '')
const same = (a: string, b: string) => clean(a).toLowerCase() === clean(b).toLowerCase()
// '' = the folder this chat started in, resolved to the session's project root.
const rootOf = async ($: Engine, dir: string) => clean(dir || (await $.session.root()))
const fileOf = async ($: Engine, dir: string) => (await rootOf($, dir)) + '/.board/board.md'
const nameOf = (dir: string) => dir.split(/[\\/]/).filter(Boolean).pop() || 'This folder'
const today = () => new Date().toISOString().slice(0, 10)

// INV-032 debug log.
// Off unless BOOKBOARD_DEBUG names a file: then each event is appended there, the last 300 lines kept.
async function log($: Engine, msg: string) {
  const file = await $.env.get('BOOKBOARD_DEBUG')
  if (!file) return
  let old = ''
  try { old = await $.fs.read(file) } catch {}
  const lines = (old + new Date().toISOString() + ' ' + msg + '\n').split('\n')
  try { await $.fs.write(file, lines.slice(-301).join('\n')) } catch {}
}
// INV-021 toasts.
// Every control goes through this, so a failure is logged and shown instead of doing nothing.
const press = ($: Engine, name: string, fn: () => Promise<unknown>) => async () => {
  await log($, 'press ' + name)
  try { await fn() } catch (err) {
    await log($, 'press ' + name + ' failed: ' + String(err))
    $.ui.toast('Bookboard: ' + name + ' failed: ' + String(err))
  }
}
async function openPane($: Engine, why: string) {
  const opened = await $.ui.open({ id: PANE, title: 'Bookboard' })
  await log($, 'open (' + why + ') surfaces=' + JSON.stringify(await $.session.surfaces()) + ' -> ' + JSON.stringify(opened))
}

// Plugins are not told the editor's workspace folders, so read them where VS Code keeps them:
// the newest workspaceStorage entry whose .code-workspace file lists this session's folder.
// ponytail: VS Code stable only (not Insiders or VSCodium); a typed path covers anything this misses.
async function storeDir($: Engine) {
  const home = clean((await $.env.get('HOME')) || (await $.env.get('USERPROFILE')) || '')
  const xdg = clean((await $.env.get('XDG_CONFIG_HOME')) || '') || (home && home + '/.config')
  const appData = clean((await $.env.get('APPDATA')) || '')
  const dirs = [appData, home && home + '/Library/Application Support', xdg].filter(Boolean)
  for (const dir of dirs) {
    try { return { dir: dir + '/Code/User/workspaceStorage', entries: [...(await $.fs.list(dir + '/Code/User/workspaceStorage'))] } } catch {}
  }
  return null
}
async function findFolders($: Engine) {
  const root = await $.session.root()
  const found = await storeDir($)
  if (!found) return []
  const { dir: store, entries } = found
  // fs.list gives a folder mtimeMs 0, so recency comes from each window's state.vscdb, which VS Code writes as it runs.
  // ponytail: one stat per stored window (a few dozen); cap it if a machine keeps thousands.
  const dated = await Promise.all(entries.map(async ent => ({ name: ent.name,
    at: await $.fs.stat(store + '/' + ent.name + '/state.vscdb').then(s => s.mtimeMs, () => 0) })))
  for (const ent of dated.sort((a, b) => b.at - a.at)) {
    try {
      const ws = JSON.parse(await $.fs.read(store + '/' + ent.name + '/workspace.json')).workspace
      if (!ws) continue
      // file:///d%3A/x on Windows, file:///home/x elsewhere.
      const file = decodeURIComponent(ws).replace(/^file:\/\//, '').replace(/^\/([a-zA-Z]:)/, '$1')
      const base = file.slice(0, file.lastIndexOf('/'))
      const list: string[] = JSON.parse(await $.fs.read(file)).folders.map((f: { path: string }) => resolve(base, f.path))
      if (list.some(f => same(f, root))) return list
    } catch {}
  }
  return []
}
function resolve(base: string, p: string) {
  const parts: string[] = []
  for (const seg of clean(/^[a-zA-Z]:|^\//.test(p) ? p : base + '/' + p).split('/')) {
    if (seg === '..') parts.pop()
    else if (seg && seg !== '.') parts.push(seg)
  }
  return (/^\//.test(p) || (!/^[a-zA-Z]:/.test(p) && /^\//.test(base)) ? '/' : '') + parts.join('/')
}

// The board as items, each remembering its own line so a move finds it again.
type Item = { sec: Section; line: string; title: string }
function parse(text: string) {
  const out: Item[] = []
  let sec: Section | '' = ''
  for (const line of text.split(/\r?\n/)) {
    const h = line.match(/^## (.+?)\s*$/)
    if (h) { const name = h[1] ?? ''; sec = (SECTIONS as readonly string[]).includes(name) ? name as Section : ''; continue }
    if (!sec || !/^- /.test(line)) continue
    out.push({ sec, line, title: line.replace(/^- (\[[ x]\] )?/, '').replace(/\s*_\(.*?\)_\s*$/, '') })
  }
  return out
}

function addLine(text: string, section: Section, line: string) {
  const lines = (text || EMPTY).split(/\r?\n/)
  let i = lines.findIndex(l => l.trim() === '## ' + section)
  if (i < 0) { lines.push('', '## ' + section); i = lines.length - 1 }
  let j = i + 1
  while (j < lines.length && !(lines[j] ?? '').startsWith('## ')) j++
  while (j > i + 1 && !(lines[j - 1] ?? '').trim()) j--
  lines.splice(j, 0, line)
  return lines.join('\n')
}

function removeLine(text: string, line: string) {
  const lines = text.split(/\r?\n/)
  const i = lines.indexOf(line)
  if (i >= 0) lines.splice(i, 1)
  return lines.join('\n')
}

// The line shapes the board skill writes (skills/board/SKILL.md).
function lineFor(to: Section, title: string) {
  const t = title
  switch (to) {
    case 'To do': return `- [ ] ${t} _(added ${today()})_`
    case 'In progress': return `- [ ] ${t} _(started ${today()})_`
    case 'Parked': return `- [ ] ${t.includes(' — ') ? t : t + ' — no reason given'} _(parked ${today()})_`
    case 'Done': return `- [x] ${t} _(done ${today()})_`
    case 'Pinned notes': return `- ${t} _(${today()})_`
  }
}

async function reload($: Engine) {
  const file = await fileOf($, await read($, project))
  let text = ''
  try { text = await $.fs.read(file) } catch { text = '' }
  await log($, 'reload ' + file + ' (' + text.length + ' chars)')
  await update($, board, () => text)
  await reloadMap($)
  return text
}

// The map lives in its own file, so rewriting it (by hand, by Claude, later from the code)
// never touches the tasks in board.md.
const mapFileOf = async ($: Engine) => (await fileOf($, await read($, project))).replace(/board\.md$/, 'map.md')
async function reloadMap($: Engine) {
  let text = ''
  try { text = await $.fs.read(await mapFileOf($)) } catch { text = '' }
  await update($, mapText, () => text)
  return text
}

// A part: "- **Name** `path/` — what it does → what it talks to"; path, does and talks are optional.
type Part = { line: string; name: string; path: string; does: string; talks: string }
function parseMap(text: string): Part[] {
  return text.split(/\r?\n/).flatMap(line => {
    const m = line.match(/^- \*\*(.+?)\*\*(?: `([^`]*)`)?(?: — (.*?))?(?: → (.*?))?\s*$/)
    return m ? [{ line, name: m[1] ?? '', path: m[2] ?? '', does: m[3] ?? '', talks: m[4] ?? '' }] : []
  })
}
const partLine = (p: Omit<Part, 'line'>) => '- **' + p.name + '**' + (p.path ? ' `' + p.path + '`' : '')
  + (p.does ? ' — ' + p.does : '') + (p.talks ? ' → ' + p.talks : '')
const tidy = (v: string) => v.replace(/\s+/g, ' ').replace(/ (—|→) /g, ', ').trim().slice(0, 300)

// Replace, remove (next = null) or add (old = undefined) one part; the rest of the file stays as written.
async function writePart($: Engine, old: Part | undefined, next: string | null) {
  const cur = await reloadMap($)
  const lines = (cur || '# Map').replace(/\s+$/, '').split(/\r?\n/)
  if (old) {
    const i = lines.indexOf(old.line)
    if (i < 0) { $.ui.toast('That part changed on disk; the map is refreshed.'); return }
    if (next === null) lines.splice(i, 1)
    else lines[i] = next
  } else if (next) {
    if (lines.length === 1) lines.push('')
    lines.push(next)
  }
  const text = lines.join('\n') + '\n'
  await $.fs.write(await mapFileOf($), text)
  await log($, 'save map (' + text.length + ' chars)')
  await update($, mapText, () => text)
}

async function addPart($: Engine, value: string) {
  const [name = '', ...rest] = value.split(/\s+—\s+|\s+-\s+/)
  const n = tidy(name).replace(/\*/g, '')
  if (!n) { $.ui.toast('Type a part name first.'); return }
  if (parseMap(await reloadMap($)).some(p => p.name.toLowerCase() === n.toLowerCase())) { $.ui.toast(n + ' is already on the map.'); return }
  await writePart($, undefined, partLine({ name: n, path: '', does: tidy(rest.join(', ')), talks: '' }))
}

async function save($: Engine, text: string) {
  const file = await fileOf($, await read($, project))
  await $.fs.write(file, text)
  await log($, 'save ' + file + ' (' + text.length + ' chars)')
  await update($, board, () => text)
}

// "started 3 d ago" from the date the board skill writes at the end of a line.
function age(line: string) {
  const m = line.match(/_\((?:(added|started|parked|done) )?(\d{4}-\d\d-\d\d)\)_\s*$/)
  if (!m) return ''
  const d = Math.round((Date.parse(today()) - Date.parse(m[2] ?? '')) / 864e5)
  return (m[1] ?? 'pinned') + ' ' + (d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' d ago')
}

// The same line with a new title; its box, section and date stay.
function retitle(line: string, title: string) {
  const m = line.match(/^(- (?:\[[ x]\] )?)(.*?)(\s*_\(.*?\)_\s*)?$/)
  return (m?.[1] ?? '- ') + title + (m?.[3] ?? '')
}

// Re-read first; a line changed on disk meanwhile is left alone.
async function replaceLine($: Engine, line: string, next: string | null) {
  const cur = await reload($)
  const lines = cur.split(/\r?\n/)
  const i = lines.indexOf(line)
  if (i < 0) { $.ui.toast('That item changed on disk; the board is refreshed.'); return }
  if (next === null) lines.splice(i, 1)
  else lines[i] = next
  await save($, lines.join('\n'))
}

// Done items go to .board/archive.md (newest batch last), so board.md keeps its shape.
async function archiveDone($: Engine) {
  const cur = await reload($)
  const done = parse(cur).filter(i => i.sec === 'Done')
  if (!done.length) return
  const file = (await fileOf($, await read($, project))).replace(/board\.md$/, 'archive.md')
  let old = ''
  try { old = await $.fs.read(file) } catch {}
  await $.fs.write(file, (old || '# Archive\n') + '\n## Archived ' + today() + '\n' + done.map(i => i.line).join('\n') + '\n')
  await save($, done.reduce((t, i) => removeLine(t, i.line), cur))
  $.ui.toast('Archived ' + done.length + ' done to .board/archive.md')
}

// Cuts at a word boundary, so a long item never pushes its buttons away.
const clip = (t: string, n: number) => t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'

// A reply made into one line: headings end in a colon, list and quote marks go, inline
// **bold** and `code` stay so the keywords still stand out.
function flatten(md: string) {
  const parts = md.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^(```|---|\|)/.test(l))
    .map(l => /^#{1,6}\s/.test(l) ? l.replace(/^#{1,6}\s+/, '').replace(/[:.]?$/, ':') : l.replace(/^([-*+>]|\d+[.)])\s+/, ''))
  return clip(parts.join(' ').replace(/\s+/g, ' ').trim(), 500)
}

// The item a few words name: the one holding them as typed, else the one holding every word.
function findItem(items: Item[], match: string) {
  const m = match.toLowerCase().trim()
  const hits = items.filter(i => i.title.toLowerCase().includes(m))
  if (hits.length) return hits
  const words = m.split(/\s+/).filter(Boolean)
  return items.filter(i => words.every(w => i.title.toLowerCase().includes(w)))
}

// INV-028 board summary on every prompt (see prompt.submit).
// The board in a few lines, for Claude: what is open, what is parked, the standing notes.
function summary(text: string, name: string, map = '') {
  const items = parse(text)
  const parts = parseMap(map).length
  const mapLine = parts ? [`Project map: ${parts} part${parts > 1 ? 's' : ''} in .board/map.md (read and change it with the ${TOOL} tool: map, unmap).`] : []
  const line = (s: Section) => {
    const got = items.filter(i => i.sec === s)
    return got.length ? `${s}: ` + got.slice(0, 12).map(i => clip(i.title, 100)).join('; ') + (got.length > 12 ? ` (+${got.length - 12} more)` : '') : `${s}: none`
  }
  return [`Bookboard for ${name} (.board/board.md), as it stands now:`,
    line('In progress'), line('To do'), line('Parked'), line('Pinned notes'),
    ...mapLine,
    `Pinned notes are standing instructions. Change the board only with the ${TOOL} tool (list, add, note, move, unpin): start a task when you begin it, mark it Done only when it is really finished. Keep titles short and concrete; put the key words in **bold**.`].join('\n')
}

// Re-read before every change so an edit Claude or the person made meanwhile is kept.
async function move($: Engine, item: Item, to: Section | null) {
  const cur = await reload($)
  if (!cur.split(/\r?\n/).includes(item.line)) { $.ui.toast('That item changed on disk; the board is refreshed.'); return }
  const rest = removeLine(cur, item.line)
  // Leaving Parked drops the park reason ("title — why"); any other dash in a title stays.
  const title = item.sec === 'Parked' && to !== 'Parked' ? item.title.split(' — ')[0] ?? item.title : item.title
  await save($, to ? addLine(rest, to, lineFor(to, title)) : rest)
}

// The submitted text, else what was typed into that field.
async function take($: Engine, key: string, value: string) {
  const text = value.trim() ? value : (await read($, drafts))[key] ?? ''
  await log($, 'submit ' + key + ' value=' + value.length + ' draft=' + text.length)
  await update($, drafts, d => ({ ...d, [key]: '' }))
  return text
}

async function add($: Engine, to: Section, value: string) {
  const title = value.replace(/\s+/g, ' ').trim().slice(0, 1000)
  if (!title) { $.ui.toast('Type something first.'); return }
  await save($, addLine(await reload($), to, lineFor(to, title)))
}

type BoardCall = { action?: string; title?: string; match?: string; to?: string; reason?: string; part?: string; path?: string; does?: string; talks?: string }
// What Claude's board tool does; every answer is a sentence it can act on.
// INV-027 Claude's board tool.
async function serve($: Engine, a: BoardCall) {
  const name = nameOf(await rootOf($, await read($, project)))
  const text = await reload($)
  if (a.action === 'map' || a.action === 'unmap') {
    const parts = parseMap(await read($, mapText))
    const p = (a.part ?? '').replace(/\*/g, '').trim()
    const old = parts.find(x => x.name.toLowerCase() === p.toLowerCase())
    const names = parts.map(x => x.name).join(', ') || 'none yet'
    if (!p) return a.action === 'map' && parts.length ? `Project map of ${name} (.board/map.md):\n` + parts.map(x => x.line).join('\n')
      : a.action === 'map' ? `No map in ${name} yet. Add a part: action map with part, and path, does, talks if known.` : 'Name the part.'
    if (a.action === 'unmap') {
      if (!old) return `No part named "${p}". Parts: ${names}.`
      await writePart($, old, null)
      return `Removed from the map: ${old.name}`
    }
    const next = { name: old?.name ?? tidy(p), path: a.path !== undefined ? a.path.replace(/`/g, '').trim() : old?.path ?? '',
      does: a.does !== undefined ? tidy(a.does) : old?.does ?? '', talks: a.talks !== undefined ? tidy(a.talks) : old?.talks ?? '' }
    await writePart($, old, partLine(next))
    return (old ? 'Updated on the map: ' : 'Added to the map: ') + partLine(next).slice(2)
  }
  if (a.action === 'list' || !a.action) return text ? summary(text, name, await read($, mapText)) : `No board in ${name} yet. Add a task to create it.`
  if (a.action === 'add' || a.action === 'note') {
    if (!a.title?.trim()) return 'Give a title.'
    await add($, a.action === 'add' ? 'To do' : 'Pinned notes', a.title)
    return `Added to ${a.action === 'add' ? 'To do' : 'Pinned notes'}: ${a.title.trim()}`
  }
  if (a.action === 'move' || a.action === 'unpin') {
    const to = a.action === 'unpin' ? null : SECTIONS.find(s => s.toLowerCase() === (a.to ?? '').toLowerCase())
    if (to === undefined) return `Say where to move it: one of ${SECTIONS.join(', ')}.`
    const items = parse(text).filter(i => a.action === 'unpin' ? i.sec === 'Pinned notes' : i.sec !== 'Pinned notes')
    const hits = findItem(items, a.match ?? '')
    if (!a.match?.trim() || !hits.length) return `No item matches "${a.match ?? ''}". The board:\n` + summary(text, name)
    if (hits.length > 1) return `"${a.match}" matches ${hits.length} items; name one: ` + hits.map(h => `[${h.sec}] ${clip(h.title, 80)}`).join('; ')
    const item = hits[0]!
    const title = to === 'Parked' && a.reason ? (item.sec === 'Parked' ? item.title.split(' — ')[0] : item.title) + ' — ' + a.reason : item.title
    await move($, { ...item, title }, to)
    return to ? `Moved to ${to}: ${clip(item.title, 100)}` : `Unpinned: ${clip(item.title, 100)}`
  }
  return 'Unknown action. Use list, add, note, move, unpin, map or unmap.'
}

// The board picked for a chat folder, kept in $.store so the next chat there opens on it.
const pickKey = async ($: Engine) => 'project:' + clean(await $.session.root()).toLowerCase()

async function useProject($: Engine, dir: string) {
  await update($, project, () => dir)
  await $.store.set(await pickKey($), dir).catch(err => log($, 'store.set failed: ' + String(err)))
  await reload($)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'board-check', description: 'Report what this window can draw for the board' })
    await $.command.register({ name: 'show-board', description: "Show a project's pinned notes and tasks (optional: a folder path)" })
    // A tool that fails to register must not take the panel down with it.
    await $.tool.register({
      name: 'board',
      isDeferred: false,
      description: "The project's task board and pinned notes (.board/board.md), the one the person sees in the Bookboard panel. "
        + 'Use it to read the board (list) and to change it: add a task, pin a note, move a task (To do, In progress, Parked, Done), unpin a note. '
        + 'Name an item with a few of its words (match). Start a task when you begin it; mark it Done only when the work is really finished. '
        + 'The project map (.board/map.md) lists the parts of the project: map with no part lists it; map with part adds or updates that part '
        + '(path, does, talks: only the fields given change); unmap removes a part. Add or update a part when you learn what a folder does.',
      inputSchema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['list', 'add', 'note', 'move', 'unpin', 'map', 'unmap'] },
          title: { type: 'string', description: 'For add and note: short and concrete, key words in **bold**.' },
          match: { type: 'string', description: 'For move and unpin: a few words of the item.' },
          to: { type: 'string', enum: SECTIONS.filter(s => s !== 'Pinned notes'), description: 'For move.' },
          reason: { type: 'string', description: 'For a move to Parked: why.' },
          part: { type: 'string', description: 'For map and unmap: the part name, e.g. Payments.' },
          path: { type: 'string', description: 'For map: its folder, e.g. api/payments/.' },
          does: { type: 'string', description: 'For map: what it does, in one short sentence.' },
          talks: { type: 'string', description: 'For map: the parts it calls, comma separated.' },
        },
        required: ['action'],
      },
    }).catch(err => log($, 'tool.register failed: ' + String(err)))
    // A chat opens on the board last picked in its folder, else its own; the rest starts clean.
    const picked = await $.store.get(await pickKey($)).catch(() => undefined)
    await update($, project, () => typeof picked === 'string' ? picked : '')
    await update($, folders, () => [])
    await update($, replies, () => [])
    await update($, expanded, () => [])
    await update($, switching, () => false)
    await update($, menu, () => '')
    await update($, editing, () => null)
    await log($, 'session.start root=' + (await $.session.root()) + ' cwd=' + (await $.session.cwd()))
    await reload($)
    await openPane($, 'start')
    const found = await findFolders($)
    await log($, 'workspace folders: ' + JSON.stringify(found))
    await update($, folders, () => found)
    return next(e)
  })

  // INV-029 auto-open on start and attach.
  // VS Code attaches after session.start, when an open there has nowhere to go: open again once it does.
  on('session.attach', async ($, e, next) => {
    const ran = await next(e)
    await log($, 'attach ' + e.surface + ' ' + e.clientId)
    await openPane($, 'attach ' + e.surface)
    return ran
  })

  // A close (the X or the Board button) redraws the replies, so their Board button reads "open" again.
  on('ui.close', async ($, e, next) => {
    const ran = await next(e)
    if (e.id === PANE) $.ui.invalidate('ui.render')
    return ran
  })

  // INV-030 auto-refresh after turns and board edits (also the Bash, Edit and Write hooks).
  on('turn.complete', async ($, e, next) => {
    const ran = await next(e)
    await reload($)
    const text = (ran.text ?? '').trim()
    if (text) {
      await update($, replies, list => [...list, text].slice(-50))
      $.ui.invalidate('ui.render')
    }
    return ran
  })

  // INV-022 Note, INV-023 Task, INV-024 Board toggle.
  // Under each final reply: pin it or add it as a task (the panel opens with it in the field to trim),
  // and under the newest one a button that opens and closes the panel.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const drawn = await next(e)
    const block = e.props.text.trim()
    const list = await read($, replies)
    const at = list.findIndex(r => r === block || (block.length > 20 && r.endsWith(block)))
    if (!block || e.props.isSummary || at < 0) return drawn
    const { Box, Button } = $.ui.resolve(e)
    const isOpen = (await $.ui.panes()).some(p => p.id === PANE)
    const prefill = (key: string) => press($, 'reply ' + key, async () => {
      await update($, drafts, d => ({ ...d, [key]: flatten(list[at] ?? '') }))
      await update($, tab, () => key === 'newnote' ? 'notes' : 'todo')
      await reload($)
      await openPane($, 'reply')
      $.ui.invalidate('ui.render')
    })
    return (
      <Box flexDirection="column">
        {drawn}
        <Box flexDirection="row" gap={1}>
          <Button key={'note:' + at} plain dimColor label="📌 Note" onPress={prefill('newnote')} />
          <Button key={'task:' + at} plain dimColor label="＋ Task" onPress={prefill('newtask')} />
          {at === list.length - 1 && <Button key="toggle" plain dimColor label={isOpen ? '📋 Close board' : '📋 Board'}
            onPress={press($, 'toggle', async () => {
              if (isOpen) await $.ui.close({ id: PANE })
              else { await reload($); await openPane($, 'toggle') }
              $.ui.invalidate('ui.render')
            })} />}
        </Box>
      </Box>
    )
  })

  // INV-025 /board-check.
  on('command.run', { command: 'board-check' }, async $ => {
    const surfaces = await $.session.surfaces()
    const opened = await $.ui.open({ id: PANE, title: 'Bookboard' })
    const panes = await $.ui.panes()
    return { text: 'surfaces: ' + JSON.stringify(surfaces) + ' | open: ' + JSON.stringify(opened) + ' | panes: ' + JSON.stringify(panes) + ' | folders: ' + JSON.stringify(await read($, folders)) }
  })

  // INV-026 /show-board.
  on('command.run', { command: 'show-board' }, async ($, e) => {
    if (e.args.trim()) await useProject($, e.args.trim().replace(/^"|"$/g, ''))
    await reload($)
    await openPane($, 'command')
    return { text: 'Board pane opened.' }
  })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    const text = await serve($, e as unknown as BoardCall)
    await log($, 'tool ' + JSON.stringify(e).slice(0, 200) + ' -> ' + text.slice(0, 80))
    // The engine takes a plugin tool's result as text (or content blocks), not as an MCP envelope.
    return { result: text }
  })

  // Every prompt carries the board as it stands, so Claude works from the real status.
  on('prompt.submit', async ($, e, next) => {
    const text = await reload($)
    const map = await read($, mapText)
    if (!text && !map) return next(e)
    const name = nameOf(await rootOf($, await read($, project)))
    const n = parseMap(map).length
    const ctx = text ? summary(text, name, map) : `Project map: ${n} part${n === 1 ? '' : 's'} in .board/map.md (read and change it with the ${TOOL} tool: map, unmap).`
    return next({ ...e, context: [...(e.context ?? []), ctx] })
  })

  // A shell command that touches the board file refreshes the panel too.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e)
    if (/\.board/.test(e.command)) await reload($)
    return ran
  })

  // Keep the pane fresh when Claude edits a board file.
  on('tool.call', { tool: 'Edit' }, async ($, e, next) => {
    const ran = await next(e)
    if (/\.board[\\/](board|map)\.md$/.test(e.file_path)) await reload($)
    return ran
  })
  on('tool.call', { tool: 'Write' }, async ($, e, next) => {
    const ran = await next(e)
    if (/\.board[\\/](board|map)\.md$/.test(e.file_path)) await reload($)
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Text, Button, Markdown } = ui
    // INV-020 phone app: buttons only.
    // The phone app draws no text field or dropdown; there the board is buttons only.
    const Input = 'Input' in ui ? ui.Input : null
    const Select = 'Select' in ui ? ui.Select : null
    const typed = await read($, drafts)
    const keep = (key: string) => (v: string) => { void update($, drafts, d => ({ ...d, [key]: v })) }
    const text = await read($, board)
    const dir = await read($, project)
    const here = await $.session.root()
    const current = await rootOf($, dir)
    const name = nameOf(current)
    const items = text ? parse(text) : []
    const of = (s: Section) => items.filter(i => i.sec === s)
    await log($, 'render pane on ' + e.surface + ' (' + text.length + ' chars)')

    // Folder picker: this chat's folder, the workspace's folders, and any typed one.
    const list = [clean(here), ...(await read($, folders)).filter(f => !same(f, here))]
    if (dir && !list.some(f => same(f, current))) list.push(current)
    const picker = (
      <Box flexDirection="column" gap={1}>
        {Select && list.length > 1
          ? <Select key="folder" label="Board for" value={list.find(f => same(f, current))}
              options={list.map(f => ({ value: f, label: same(f, here) ? nameOf(f) + ' (this chat)' : nameOf(f) }))}
              onSelect={v => press($, 'folder', () => useProject($, same(v, here) ? '' : v))()} />
          : <Text dimColor>Board for {name}</Text>}
        {Input && <Input key="path" value={typed.path ?? ''} placeholder="Or type a folder path…" submitLabel="use" onInput={keep('path')}
          onSubmit={v => press($, 'path', async () => { const t = (await take($, 'path', v)).trim().replace(/^"|"$/g, ''); if (t) await useProject($, t) })()} />}
      </Box>
    )

    // INV-001 name heading, INV-002 Refresh, INV-003 Close, INV-004 picker, INV-005 "Board for" text, INV-006 path input.
    // The picker is folded behind "⇄ Switch" once a board is showing; with no board it stays open.
    const canSwitch = !!Input || (!!Select && list.length > 1)
    const isSwitching = canSwitch && (!text || await read($, switching))
    const header = (
      <Box flexDirection="row" justifyContent="space-between" alignItems="center">
        <Text size="heading" weight="bold">{name}</Text>
        <Box flexDirection="row" gap={1}>
          {canSwitch && text
            ? <Button key="switch" plain dimColor label={isSwitching ? '⇄ Done switching' : '⇄ Switch'}
                onPress={press($, 'switch', () => update($, switching, s => !s))} />
            : null}
          <Button key="refresh" plain dimColor label="↻ Refresh" onPress={press($, 'refresh', () => reload($))} />
          <Button key="hide" plain dimColor label="Close" onPress={press($, 'close', () => $.ui.close({ id: PANE }))} />
        </Box>
      </Box>
    )

    // INV-007 empty state.
    if (!text) {
      return (
        <Box flexDirection="column" gap={1}>
          {header}
          {picker}
          <Text dimColor>No board in {name} yet.</Text>
          <Button key="create" variant="primary" label="Create the board" onPress={press($, 'create', () => save($, EMPTY))} />
        </Box>
      )
    }

    // Each row: the title, its age, the one likely next move, and "⋯" for the rest.
    // The first move of each list is the next move; the rest wait behind "⋯".
    const moves: Record<Section, [string, Section | null][]> = {
      'In progress': [['✓ Done', 'Done'], ['Park', 'Parked'], ['Back', 'To do']],
      'To do': [['▶ Start', 'In progress'], ['✓ Done', 'Done'], ['Park', 'Parked']],
      'Parked': [['Unpark', 'To do'], ['✓ Done', 'Done']],
      'Done': [['Reopen', 'To do']],
      'Pinned notes': [['Unpin', null]],
    }
    // Keys name the place, never the text: a long title made keys too long and broke the row.
    const open = await read($, expanded)
    const menuOf = await read($, menu)
    const edit = await read($, editing)
    const moveButton = (item: Item, id: string, [label, to]: [string, Section | null], isMain: boolean) => {
      // Park asks for a reason where there is a field to type it in.
      const asks = label === 'Park' && !!Input
      return (
        <Button key={label.replace(/\W/g, '') + ':' + id} plain dimColor={!isMain} label={asks ? 'Park…' : label}
          onPress={press($, label + ' ' + clip(item.title, 60), async () => {
            await update($, menu, () => '')
            if (asks) {
              await update($, drafts, d => ({ ...d, edit: '' }))
              await update($, editing, () => ({ id, line: item.line, mode: 'park' }))
            } else await move($, item, to)
          })} />
      )
    }
    const editor = (item: Item, mode: 'edit' | 'park') => Input && (
      <Box key="editor" flexDirection="row" gap={1}>
        <Input key="edit" value={typed.edit ?? ''} placeholder={mode === 'park' ? 'Why park it? (optional)' : 'New title…'}
          submitLabel={mode === 'park' ? 'park' : 'save'} onInput={keep('edit')}
          onSubmit={v => press($, mode, async () => {
            const t = (await take($, 'edit', v)).replace(/\s+/g, ' ').trim()
            await update($, editing, () => null)
            if (mode === 'park') await move($, { ...item, title: t ? item.title + ' — ' + t : item.title }, 'Parked')
            else if (t) await replaceLine($, item.line, retitle(item.line, t))
          })()} />
        <Button key="cancel-edit" plain dimColor label="Cancel" onPress={press($, 'cancel', () => update($, editing, () => null))} />
      </Box>
    )
    // INV-016 title and age, INV-017 next move and ⋯, INV-018 more/less, INV-031 park reason (moveButton, editor).
    const row = (item: Item, i: number) => {
      const id = item.sec.replace(/\s/g, '') + ':' + i
      const isWhole = open.includes(id)
      const shown = isWhole ? item.title : clip(item.title, 140)
      const md = item.sec === 'Done' ? '~~' + shown + '~~' : shown
      const [main, ...rest] = moves[item.sec]
      const isMenu = menuOf === id || menuOf === 'del:' + id
      const when = age(item.line)
      return (
        <Box key={'row:' + id} flexDirection="column">
          <Markdown key={'md:' + id} text={md} dimColor={item.sec === 'Done' || item.sec === 'Parked'} />
          <Box flexDirection="row" gap={1} flexWrap="wrap">
            {when ? <Text key={'age:' + id} dimColor>{when}</Text> : null}
            {main ? moveButton(item, id, main, item.sec === 'To do' || item.sec === 'In progress') : null}
            {shown !== item.title || isWhole
              ? <Button key={'more:' + id} plain dimColor label={isWhole ? 'less' : 'more'}
                  onPress={press($, 'more', () => update($, expanded, l => isWhole ? l.filter(x => x !== id) : [...l, id]))} />
              : null}
            <Button key={'menu:' + id} plain dimColor label={isMenu ? '⋯ less' : '⋯'}
              onPress={press($, 'menu', () => update($, menu, m => m === id || m === 'del:' + id ? '' : id))} />
          </Box>
          {isMenu
            ? <Box key={'menu-row:' + id} flexDirection="row" gap={1} flexWrap="wrap">
                {rest.map(m => moveButton(item, id, m, false))}
                {Input
                  ? <Button key={'Edit:' + id} plain dimColor label="Edit" onPress={press($, 'edit', async () => {
                      await update($, menu, () => '')
                      await update($, drafts, d => ({ ...d, edit: item.title }))
                      await update($, editing, () => ({ id, line: item.line, mode: 'edit' }))
                    })} />
                  : null}
                {item.sec !== 'Pinned notes'
                  ? menuOf === 'del:' + id
                    ? <Button key={'Delete:' + id} label="Delete for good?" onPress={press($, 'delete ' + clip(item.title, 60), async () => {
                        await update($, menu, () => '')
                        await replaceLine($, item.line, null)
                      })} />
                    : <Button key={'Delete:' + id} plain dimColor label="Delete" onPress={press($, 'delete?', () => update($, menu, () => 'del:' + id))} />
                  : null}
              </Box>
            : null}
          {edit && edit.id === id && edit.line === item.line ? editor(item, edit.mode) : null}
        </Box>
      )
    }
    // INV-019 "Nothing here."
    const card = (s: Section, shown: Item[], extra?: string, action?: unknown) => (
      <Box key={'sec:' + s} flexDirection="column" borderStyle="round" borderDimColor paddingX={1} gap={1}>
        <Box flexDirection="row" justifyContent="space-between">
          <Text weight="semibold">{s} <Text dimColor>{of(s).length}{extra ?? ''}</Text></Text>
          {action ?? null}
        </Box>
        {shown.length ? shown.map(row) : <Text dimColor>Nothing here.</Text>}
      </Box>
    )
    const count = (s: Section, word: string) => of(s).length + ' ' + word
    // INV-010 In progress, INV-011 To do (progress line and cards).
    const progress = [count('In progress', 'in progress'), count('To do', 'to do'),
      ...(of('Parked').length ? [count('Parked', 'parked')] : []), count('Done', 'done')].join(' · ')
    const done = of('Done')
    const shown = await read($, tab)
    // INV-008 tabs. INV-009 add task, INV-012 Parked, INV-013 Done and Archive all, INV-014 pin a note, INV-015 notes card (below).
    const parts = parseMap(await read($, mapText))
    // A part's open tasks: To do and In progress items that name it.
    const openTasks = [...of('In progress'), ...of('To do')]
    const partRow = (p: Part, i: number) => {
      const id = 'map:' + i
      const hits = openTasks.filter(t => t.title.toLowerCase().includes(p.name.toLowerCase()))
      const isWhole = open.includes(id)
      const isMenu = menuOf === id || menuOf === 'del:' + id
      return (
        <Box key={'row:' + id} flexDirection="column">
          <Markdown key={'md:' + id} text={'**' + p.name + '**' + (p.path ? ' `' + p.path + '`' : '')} />
          {p.does ? <Text key={'does:' + id} dimColor>{p.does}</Text> : null}
          {p.talks ? <Text key={'talks:' + id} dimColor>{'→ ' + p.talks}</Text> : null}
          <Box flexDirection="row" gap={1} flexWrap="wrap">
            {hits.length
              ? <Button key={'tasks:' + id} plain label={isWhole ? 'hide tasks' : hits.length + ' open task' + (hits.length > 1 ? 's' : '')}
                  onPress={press($, 'part tasks', () => update($, expanded, l => isWhole ? l.filter(x => x !== id) : [...l, id]))} />
              : null}
            <Button key={'menu:' + id} plain dimColor label={isMenu ? '⋯ less' : '⋯'}
              onPress={press($, 'menu', () => update($, menu, m => m === id || m === 'del:' + id ? '' : id))} />
          </Box>
          {isWhole ? hits.map((t, j) => <Markdown key={'task:' + id + ':' + j} text={'• ' + clip(t.title, 140)} dimColor />) : null}
          {isMenu
            ? menuOf === 'del:' + id
              ? <Button key={'remove:' + id} label="Remove for good?" onPress={press($, 'remove ' + p.name, async () => {
                  await update($, menu, () => '')
                  await writePart($, p, null)
                })} />
              : <Button key={'remove:' + id} plain dimColor label="Remove" onPress={press($, 'remove?', () => update($, menu, () => 'del:' + id))} />
            : null}
        </Box>
      )
    }
    const tabButton = (id: 'todo' | 'notes' | 'map', label: string) => (
      <Button key={'tab:' + id} variant={shown === id ? 'primary' : 'secondary'} dimColor={shown !== id} label={label}
        onPress={press($, 'tab ' + id, () => update($, tab, () => id))} />
    )

    return (
      <Box flexDirection="column" gap={1}>
        {header}
        {isSwitching ? picker : null}
        <Text key="progress" dimColor>{progress}</Text>
        <Box flexDirection="row" gap={1}>
          {tabButton('todo', '☑ Tasks ' + (of('To do').length + of('In progress').length))}
          {tabButton('notes', '📌 Notes ' + of('Pinned notes').length)}
          {tabButton('map', '🗺 Map ' + parts.length)}
        </Box>
        {shown === 'map'
          ? <Box key="map" flexDirection="column" gap={1}>
              {Input && <Input key="newpart" value={typed.newpart ?? ''} placeholder="Add a part: Name — what it does" submitLabel="add" onInput={keep('newpart')}
                onSubmit={v => press($, 'add part', async () => addPart($, await take($, 'newpart', v)))()} />}
              <Box key="sec:map" flexDirection="column" borderStyle="round" borderDimColor paddingX={1} gap={1}>
                <Text weight="semibold">Parts <Text dimColor>{parts.length}</Text></Text>
                {parts.length ? parts.map(partRow) : <Text dimColor>Nothing here. Claude adds parts as it learns the project.</Text>}
              </Box>
            </Box>
          : shown === 'notes'
          ? <Box key="notes" flexDirection="column" gap={1}>
              {Input && <Input key="newnote" value={typed.newnote ?? ''} placeholder="Pin a note…" submitLabel="pin" onInput={keep('newnote')}
                onSubmit={v => press($, 'add note', async () => add($, 'Pinned notes', await take($, 'newnote', v)))()} />}
              {card('Pinned notes', of('Pinned notes'))}
            </Box>
          : <Box key="todo" flexDirection="column" gap={1}>
              {Input && <Input key="newtask" value={typed.newtask ?? ''} placeholder="Add a task…" submitLabel="add" onInput={keep('newtask')}
                onSubmit={v => press($, 'add task', async () => add($, 'To do', await take($, 'newtask', v)))()} />}
              {card('In progress', of('In progress'))}
              {card('To do', of('To do'))}
              {of('Parked').length > 0 && card('Parked', of('Parked'))}
              {done.length > 0 && card('Done', done.slice(-5).reverse(), done.length > 5 ? ' · last 5' : '',
                <Button key="archive" plain dimColor label="Archive all" onPress={press($, 'archive', () => archiveDone($))} />)}
            </Box>}
      </Box>
    )
  })
}
