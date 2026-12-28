import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'bookboard',
  component: 'Pane',
  requestId: 'bookboard',
  surface: 'vscode',
  props: { title: 'Bookboard', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

const BOARD = 'D:/Proj/.board/board.md'
const START = '# Board\n\n## Pinned notes\n\n## To do\n- [ ] Write spec _(added 2026-10-01)_\n\n## In progress\n\n## Parked\n\n## Done\n'

// What git and Optera answer in a test; by default the folder is no git repository and not linked to Optera.
type Ext = { git?: (argv: readonly string[]) => string; optera?: (tool: string, args: any) => unknown; env?: Record<string, string>; node?: (argv: readonly string[]) => { exitCode: number; stdout: string } }
// An in-memory disk with a VS Code workspace that lists D:/Proj and ../Other.
function engine(on: any, files: Record<string, string>, ext: Ext = {}) {
  const pane = { isOpen: false }
  files['C:/AppData/Code/User/workspaceStorage/abc/workspace.json'] = JSON.stringify({ workspace: 'file:///D%3A/Work/Combined.code-workspace' })
  files['D:/Work/Combined.code-workspace'] = JSON.stringify({ folders: [{ path: 'D:/Proj' }, { path: '../Other' }] })
  on('command.register', () => ({ value: {} }))
  on('tool.register', () => ({ value: { tool: 'mcp__bookboard__board' } }))
  on('ui.open', () => { pane.isOpen = true; return { value: { isPlaced: true } } })
  on('ui.close', () => { pane.isOpen = false; return { value: undefined } })
  on('ui.panes', () => ({ value: pane.isOpen ? [{ id: 'bookboard', title: 'Bookboard', isShown: true, isFocused: false, isPlaced: true }] : [] }))
  on('session.surfaces', () => ({ value: ['vscode'] }))
  on('session.root', () => ({ value: 'D:\\Proj' }))
  on('session.cwd', () => ({ value: 'D:\\Proj' }))
  on('env.get', (_: any, e: any) => ({ value: ext.env?.[e.name] ?? 'C:\\AppData' }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  // The engine hands paths over in Windows form; the fake disk keys them with /.
  const at = (p: string) => p.replace(/\\/g, '/')
  on('fs.read', (_: any, e: any) => (at(e.path) in files ? { value: files[at(e.path)] } : { deny: 'ENOENT' }))
  on('fs.write', (_: any, e: any) => { files[at(e.path)] = e.text; return { value: undefined } })
  // As the real engine lists them: every entry is a folder, and a folder's mtimeMs is 0.
  on('fs.list', (_: any, e: any) => {
    const dir = at(e.path)
    if (!dir.endsWith('workspaceStorage')) return { deny: 'ENOENT' }
    const names = [...new Set(Object.keys(files).filter(k => k.startsWith(dir + '/')).map(k => k.slice(dir.length + 1).split('/')[0]!))].sort()
    return { value: names.map(name => ({ name, kind: 'directory', size: 0, mtimeMs: 0, isLink: false })) }
  })
  // A fake state.vscdb holds its own mtime as its text.
  on('fs.stat', (_: any, e: any) => at(e.path) in files
    ? { value: { kind: 'file', size: 1, mtimeMs: Number(files[at(e.path)]) || 1, isLink: false } }
    : { deny: 'ENOENT' })
  const kept: Record<string, unknown> = {}
  on('store.get', (_: any, e: any) => ({ value: kept[e.key] }))
  on('store.set', (_: any, e: any) => { kept[e.key] = e.value; return { value: undefined } })
  on('fs.exists', (_: any, e: any) => ({ value: at(e.path) in files }))
  // node runs the spec graph; with no node fake the project has no specs folder (exit 3).
  on('process.run', (_: any, e: any) => ({ value: e.argv[0] === 'node'
    ? { stderr: '', ...(ext.node ? ext.node(e.argv) : { exitCode: 3, stdout: '' }) }
    : ext.git
    ? { exitCode: 0, stdout: ext.git(e.argv), stderr: '' }
    : { exitCode: 128, stdout: '', stderr: 'fatal: not a git repository' } }))
  on('mcp.call', (_: any, e: any) => ({ value: ext.optera && e.server === 'optera'
    ? ext.optera(e.tool, e.args)
    : { content: [{ type: 'text', text: 'This workspace is not linked to a project yet.' }], isError: true } }))
  return pane
}

test('the workspace is found among many stored windows, the newest one first', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  const S = 'C:/AppData/Code/User/workspaceStorage'
  // This window's entry sorts after ten others; an older copy of the workspace sorts first.
  const ws = files[S + '/abc/workspace.json']!
  delete files[S + '/abc/workspace.json']
  files[S + '/zzz/workspace.json'] = ws
  files[S + '/zzz/state.vscdb'] = '300'
  files[S + '/aaa/workspace.json'] = JSON.stringify({ workspace: 'file:///D%3A/Old/Combined.code-workspace' })
  files[S + '/aaa/state.vscdb'] = '100'
  files['D:/Old/Combined.code-workspace'] = JSON.stringify({ folders: [{ path: 'D:/Proj' }, { path: '../Stale' }] })
  for (let i = 0; i < 10; i++) files[S + '/f' + i + '/workspace.json'] = JSON.stringify({ folder: 'file:///D%3A/Single' + i })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'switch' })
  const options = JSON.stringify((await ui.find({ key: 'folder' }))?.props.options)
  expect(options).toContain('D:/Other')
  expect(options).not.toContain('D:/Stale')
  await ui.unmount()
})

test('the chosen board is kept for the next chat in the same folder', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START, 'D:/Other/.board/board.md': START.replace('Write spec', 'Other task') }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  let ui = await $.ui.mount(PANE)
  await ui.press({ key: 'switch' })
  await ui.select({ key: 'folder', value: 'D:/Other' })
  await ui.unmount()
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Markdown', text: /Other task/ })).toBeTruthy()
  // Picking this chat's own folder again is kept too.
  await ui.press({ key: 'switch' })
  await ui.select({ key: 'folder', value: 'D:/Proj' })
  await ui.unmount()
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Markdown', text: /Write spec/ })).toBeTruthy()
  await ui.unmount()
})

test('tasks are added, started, finished and pinned from the panel', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)

  await ui.input({ key: 'newtask', text: 'Ship it' })
  expect(files[BOARD]).toContain('## To do\n- [ ] Write spec _(added 2026-10-01)_\n- [ ] Ship it _(added ')

  const start = (await ui.findAll({ type: 'Button' })).find(b => b.text === '▶ Start' && b.key === 'Start:Todo:0')
  await ui.press({ key: String(start?.key) })
  expect(files[BOARD]).toMatch(/## In progress\n- \[ \] Write spec _\(started \d{4}-\d\d-\d\d\)_/)

  const done = (await ui.findAll({ type: 'Button' })).find(b => b.text === '✓ Done' && b.key === 'Done:Inprogress:0')
  await ui.press({ key: String(done?.key) })
  expect(files[BOARD]).toMatch(/## Done\n- \[x\] Write spec _\(done /)
  expect(files[BOARD]).not.toContain('started')

  await ui.press({ key: 'tab:notes' })
  await ui.input({ key: 'newnote', text: 'Use pnpm' })
  expect(files[BOARD]).toMatch(/## Pinned notes\n- Use pnpm _\(/)
  await ui.unmount()
})

test('the last reply gets Note, Task and a Board button that closes and reopens the panel', async ($, on) => {
  const pane = engine(on, { [BOARD]: START })
  on('turn.complete', (_: any, e: any) => ({ text: e.answer }))
  on('ui.render', { component: 'AssistantMessage' }, ($: any, e: any) => { const { Text } = $.ui.resolve(e); return <Text>{e.props.text}</Text> })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  await $.turn.complete({ reason: 'answer', answer: 'Use the cache  for reads', durationMs: 1, isAborted: false } as any)

  const reply = await $.ui.mount({ plugin: 'bookboard', component: 'AssistantMessage', surface: 'vscode', props: { text: 'Use the cache  for reads', isFirstOfReply: true } } as any)
  expect((await reply.find({ key: 'toggle' }))?.text).toBe('📋 Close board')
  await reply.press({ key: 'toggle' })
  expect(pane.isOpen).toBe(false)
  expect((await reply.find({ key: 'toggle' }))?.text).toBe('📋 Board')
  await reply.press({ key: 'toggle' })
  expect(pane.isOpen).toBe(true)

  // Note puts the reply in the panel's field to trim; Enter pins it.
  await reply.press({ key: 'note:0' })
  const panel = await $.ui.mount(PANE)
  expect((await panel.find({ key: 'newnote' }))?.props.value).toBe('Use the cache for reads')
  await reply.unmount()
  await panel.unmount()

  // An older block that is not a final reply gets no buttons.
  const other = await $.ui.mount({ plugin: 'bookboard', component: 'AssistantMessage', surface: 'vscode', props: { text: 'Looking at the files', isFirstOfReply: true } } as any)
  expect(await other.find({ key: 'note:0' })).toBeFalsy()
  await other.unmount()
})

test('the workspace folders are offered and picking one switches the board', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  // The picker is folded away until Switch is pressed, so the board starts at the top.
  expect(await ui.find({ key: 'folder' })).toBeFalsy()
  await ui.press({ key: 'switch' })
  const sel = await ui.find({ key: 'folder' })
  expect(JSON.stringify(sel?.props.options)).toContain('D:/Other')
  await ui.select({ key: 'folder', value: 'D:/Other' })
  expect(await ui.find({ type: 'Text', text: /No board in Other yet/ })).toBeTruthy()
  await ui.press({ key: 'create' })
  expect(files['D:/Other/.board/board.md']).toContain('## To do')
  await ui.unmount()
})

test('a submit that arrives empty still adds what was typed (as VS Code sends it)', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'tab:notes' })
  await ui.input({ key: 'newnote', text: 'Keep it small', kind: 'change' })
  await ui.input({ key: 'newnote', text: '' })
  expect(files[BOARD]).toMatch(/## Pinned notes\n- Keep it small _\(/)
  await ui.unmount()
})

const LONG = 'Rework the onboarding flow so that **sign-in** keeps the `returnTo` path and the user never lands on a blank page after the redirect finishes, including the mobile deep-link case, the expired-session case and the case where two tabs race each other on the same callback'

test('a long task is clipped with "more" and keeps its Start button', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START.replace('## To do\n', '## To do\n- [ ] ' + LONG + ' _(added 2026-10-01)_\n') }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  const buttons = await ui.findAll({ type: 'Button' })
  expect(buttons.filter(b => b.text === '▶ Start')).toHaveLength(2)
  expect(buttons.every(b => String(b.key ?? '').length <= 64)).toBe(true)
  const shown = await ui.find({ type: 'Markdown', text: /Rework the onboarding/ })
  expect(String(shown?.props.text).length).toBeLessThan(170)
  expect(String(shown?.props.text)).toContain('**sign-in**')
  const more = buttons.find(b => b.text === 'more')
  await ui.press({ key: String(more?.key) })
  expect(String((await ui.find({ type: 'Markdown', text: /Rework the onboarding/ }))?.props.text)).toContain('race each other')
  await ui.unmount()
})

test('Claude reads and changes the board through its own tool, and the panel follows', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  const TOOL = 'mcp__bookboard__board'
  const listed = await $.tool.call({ tool: TOOL, action: 'list' } as any)
  expect(JSON.stringify(listed)).toContain('Write spec')
  await $.tool.call({ tool: TOOL, action: 'add', title: 'Fix login' } as any)
  expect(files[BOARD]).toMatch(/## To do\n- \[ \] Write spec .*\n- \[ \] Fix login _\(added /)
  await $.tool.call({ tool: TOOL, action: 'move', match: 'write SPEC', to: 'In progress' } as any)
  expect(files[BOARD]).toMatch(/## In progress\n- \[ \] Write spec _\(started /)
  expect(await ui.find({ type: 'Markdown', text: /Fix login/ })).toBeTruthy()
  const missing = await $.tool.call({ tool: TOOL, action: 'move', match: 'nothing like this', to: 'Done' } as any)
  expect(JSON.stringify(missing)).toContain('No item matches')
  await ui.unmount()
})

test('every prompt carries the board as it stands, so Claude knows the real status', async ($, on) => {
  engine(on, { [BOARD]: START.replace('## In progress\n', '## In progress\n- [ ] Ship v2 _(started 2026-10-02)_\n') })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const sent = await $.prompt.submit({ text: 'what next?' } as any)
  const ctx = ((sent as any).context ?? []).join('\n')
  expect(ctx).toContain('In progress: Ship v2')
  expect(ctx).toContain('To do: Write spec')
  expect(ctx).toContain('mcp__bookboard__board')
})

test('a shell command that writes the board refreshes the panel', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  on('tool.call', { tool: 'Bash' }, () => { files[BOARD] += '- [ ] Added by shell _(added 2026-10-03)_\n'; return { result: { stdout: '', stderr: '', interrupted: false } } })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  await $.tool.call({ tool: 'Bash', command: 'echo x >> .board/board.md' } as any)
  expect(await ui.find({ type: 'Markdown', text: /Added by shell/ })).toBeTruthy()
  await ui.unmount()
})

test('a reply sent to a note keeps its keywords and drops list and heading marks', async ($, on) => {
  engine(on, { [BOARD]: START })
  on('turn.complete', (_: any, e: any) => ({ text: e.answer }))
  on('ui.render', { component: 'AssistantMessage' }, ($: any, e: any) => { const { Text } = $.ui.resolve(e); return <Text>{e.props.text}</Text> })
  const reply = '## Plan\n\n- **Cache** the `reads` first.\n- Then retry writes.'
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  await $.turn.complete({ reason: 'answer', answer: reply, durationMs: 1, isAborted: false } as any)
  const msg = await $.ui.mount({ plugin: 'bookboard', component: 'AssistantMessage', surface: 'vscode', props: { text: reply, isFirstOfReply: true } } as any)
  await msg.press({ key: 'note:0' })
  const panel = await $.ui.mount(PANE)
  // A note gets the reply's first sentence, not the whole reply.
  expect((await panel.find({ key: 'newnote' }))?.props.value).toBe('Plan: **Cache** the `reads` first.')
  await msg.unmount()
  await panel.unmount()
})

test('the panel switches between a Notes tab and a To do tab', async ($, on) => {
  engine(on, { [BOARD]: START.replace('## Pinned notes\n', '## Pinned notes\n- Use **pnpm** _(2026-10-01)_\n') })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  // To do is the default tab: tasks and their field, no notes.
  expect((await ui.find({ key: 'tab:todo' }))?.text).toBe('☑ Tasks 1')
  expect((await ui.find({ key: 'tab:notes' }))?.text).toBe('📌 Notes 1')
  expect(await ui.find({ key: 'newtask' })).toBeTruthy()
  expect(await ui.find({ key: 'newnote' })).toBeFalsy()
  expect(await ui.find({ type: 'Markdown', text: /Write spec/ })).toBeTruthy()
  expect(await ui.find({ type: 'Markdown', text: /pnpm/ })).toBeFalsy()

  await ui.press({ key: 'tab:notes' })
  expect(await ui.find({ key: 'newnote' })).toBeTruthy()
  expect(await ui.find({ key: 'newtask' })).toBeFalsy()
  expect(await ui.find({ type: 'Markdown', text: /pnpm/ })).toBeTruthy()
  expect(await ui.find({ type: 'Markdown', text: /Write spec/ })).toBeFalsy()

  await ui.press({ key: 'tab:todo' })
  expect(await ui.find({ key: 'newtask' })).toBeTruthy()
  await ui.unmount()
})

test('the board tool answers in plain text, as the real engine requires', async ($, on) => {
  engine(on, { [BOARD]: START })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ran: any = await $.tool.call({ tool: 'mcp__bookboard__board', action: 'list' } as any)
  expect(typeof ran.result).toBe('string')
  expect(ran.result).toContain('To do: Write spec')
})

test('a title with a dash stays whole; unparking drops only the park reason', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const TOOL = 'mcp__bookboard__board'
  await $.tool.call({ tool: TOOL, action: 'add', title: 'MCP server — next release' } as any)
  expect(files[BOARD]).toContain('- [ ] MCP server — next release _(added ')
  await $.tool.call({ tool: TOOL, action: 'move', match: 'write spec', to: 'Parked', reason: 'waiting on design' } as any)
  expect(files[BOARD]).toContain('- [ ] Write spec — waiting on design _(parked ')
  await $.tool.call({ tool: TOOL, action: 'move', match: 'write spec', to: 'To do' } as any)
  expect(files[BOARD]).toMatch(/- \[ \] Write spec _\(added /)
  await $.tool.call({ tool: TOOL, action: 'move', match: 'MCP server', to: 'In progress' } as any)
  expect(files[BOARD]).toContain('- [ ] MCP server — next release _(started ')
})

test('nothing is logged unless BOOKBOARD_DEBUG names a file', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  expect(Object.keys(files).filter(k => /\.log$/.test(k))).toHaveLength(0)
})

test('workspace folders are found on macOS and Linux too', async ($, on) => {
  const files: Record<string, string> = {
    [BOARD]: START,
    '/home/p/.config/Code/User/workspaceStorage/abc/workspace.json': JSON.stringify({ workspace: 'file:///home/p/work/all.code-workspace' }),
    '/home/p/work/all.code-workspace': JSON.stringify({ folders: [{ path: '/home/p/proj' }, { path: '../other' }] }),
  }
  // The test host runs on Windows and puts its drive in front of /home; a Linux machine does not.
  const at = (p: string) => p.replace(/\\/g, '/').replace(/^[A-Za-z]:(?=\/home\/)/, '')
  on('command.register', () => ({ value: {} }))
  on('tool.register', () => ({ value: { tool: 'mcp__bookboard__board' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.surfaces', () => ({ value: ['vscode'] }))
  on('session.root', () => ({ value: '/home/p/proj' }))
  on('session.cwd', () => ({ value: '/home/p/proj' }))
  on('env.get', (_: any, e: any) => ({ value: e.name === 'HOME' ? '/home/p' : undefined }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('fs.read', (_: any, e: any) => (at(e.path) in files ? { value: files[at(e.path)] } : { deny: 'ENOENT' }))
  on('fs.write', (_: any, e: any) => { files[at(e.path)] = e.text; return { value: undefined } })
  on('fs.list', (_: any, e: any) => at(e.path) === '/home/p/.config/Code/User/workspaceStorage'
    ? { value: [{ name: 'abc', kind: 'directory', size: 0, mtimeMs: 1, isLink: false }] }
    : { deny: 'ENOENT' })
  await $.session.start({ cwd: '/home/p/proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  // No board in /home/p/proj yet, so the picker is open without pressing Switch.
  expect(JSON.stringify((await ui.find({ key: 'folder' }))?.props.options)).toContain('/home/p/other')
  await ui.unmount()
})

test('the panel shows progress and each task age, with the next move up front and the rest behind ⋯', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START.replace('## Done\n', '## Done\n- [x] Old _(done 2026-09-01)_\n') }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: '0 in progress · 1 to do · 1 done' })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^added \d+ d ago$/ })).toBeTruthy()
  expect(await ui.find({ key: 'Start:Todo:0' })).toBeTruthy()
  expect(await ui.find({ key: 'Park:Todo:0' })).toBeFalsy()
  await ui.press({ key: 'menu:Todo:0' })
  expect(await ui.find({ key: 'Park:Todo:0' })).toBeTruthy()
  expect(await ui.find({ key: 'Edit:Todo:0' })).toBeTruthy()
  await ui.unmount()
})

test('a task is parked with a reason, edited, and deleted only on the second press', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)

  await ui.press({ key: 'menu:Todo:0' })
  await ui.press({ key: 'Edit:Todo:0' })
  expect((await ui.find({ key: 'edit' }))?.props.value).toBe('Write spec')
  await ui.input({ key: 'edit', text: 'Write the **spec**' })
  expect(files[BOARD]).toContain('- [ ] Write the **spec** _(added 2026-10-01)_')

  await ui.press({ key: 'menu:Todo:0' })
  await ui.press({ key: 'Park:Todo:0' })
  await ui.input({ key: 'edit', text: 'waiting on design' })
  expect(files[BOARD]).toMatch(/## Parked\n- \[ \] Write the \*\*spec\*\* — waiting on design _\(parked /)

  await ui.press({ key: 'menu:Parked:0' })
  await ui.press({ key: 'Delete:Parked:0' })
  expect(files[BOARD]).toContain('waiting on design')
  expect((await ui.find({ key: 'Delete:Parked:0' }))?.text).toBe('Delete for good?')
  await ui.press({ key: 'Delete:Parked:0' })
  expect(files[BOARD]).not.toContain('Write the')
  await ui.unmount()
})

test('Archive all moves done tasks to .board/archive.md and keeps the rest', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START.replace('## Done\n', '## Done\n- [x] Shipped v1 _(done 2026-10-02)_\n') }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'archive' })
  expect(files[BOARD]).not.toContain('Shipped v1')
  expect(files[BOARD]).toContain('## Done')
  expect(files[BOARD]).toContain('Write spec')
  expect(files['D:/Proj/.board/archive.md']).toMatch(/^# Archive\n\n## Archived \d{4}-\d\d-\d\d\n- \[x\] Shipped v1 _\(done 2026-10-02\)_\n$/)
  expect(await ui.find({ key: 'archive' })).toBeFalsy()
  await ui.unmount()
})



test('a note is one line of at most 120 characters, from the tool and from the panel', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const long = 'Always run the full integration suite against staging before any release, and post the results in the release channel for review'
  const said = await $.tool.call({ tool: 'mcp__bookboard__board', action: 'note', title: long } as any)
  expect(JSON.stringify(said)).toContain('Too long')
  expect(files[BOARD]).toBe(START)
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'tab:notes' })
  await ui.input({ key: 'newnote', text: long })
  expect(files[BOARD]).toBe(START)
  // The note stays in the field to shorten.
  expect((await ui.find({ key: 'newnote' }))?.props.value).toBe(long)
  await ui.input({ key: 'newnote', text: 'Run the integration suite on staging before a release' })
  expect(files[BOARD]).toContain('- Run the integration suite on staging before a release _(')
  await ui.unmount()
})

test('a pinned note that names a rule reaches Claude as the id alone', async ($, on) => {
  engine(on, { [BOARD]: START.replace('## Pinned notes\n', '## Pinned notes\n- Never store card data, use the hosted page (R12) _(2026-10-01)_\n- Use **pnpm** _(2026-10-01)_\n') })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ctx = (((await $.prompt.submit({ text: 'go' } as any)) as any).context ?? []).join('\n')
  expect(ctx).toContain('Rules pinned by id')
  expect(ctx).toContain('R12')
  expect(ctx).not.toContain('hosted page')
  expect(ctx).toContain('Pinned notes: Use **pnpm**')
})

const DAY = new Date().toISOString().slice(0, 10)
// git log as the board asks for it: records split by \x1e, fields by \x1f.
const LOG = [
  ['a1b2c3d', 'Developer A', DAY, 'OPT-1 hosted payment page\n\nDecision: Payments use the hosted page — no card data stored\n'],
  ['e4f5a6b', 'Developer B', DAY, 'Fix typo in README\n'],
]
const gitFake = (argv: readonly string[]) => argv.includes('--since=7.days')
  ? LOG.map(([, , d, b]) => d + '\x1f' + b + '\x1e').join('\n')
  : LOG.map(r => r.join('\x1f') + '\x1e').join('\n')

test('decisions are read from Decision: lines in git, for the panel and for Claude', async ($, on) => {
  engine(on, { [BOARD]: START }, { git: gitFake })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'tab:notes' })
  expect(String((await ui.find({ key: 'dec:0' }))?.props.text)).toContain('Payments use the hosted page — no card data stored')
  expect(String((await ui.find({ key: 'dec:0' }))?.props.text)).toContain('Developer A')
  const ctx = (((await $.prompt.submit({ text: 'go' } as any)) as any).context ?? []).join('\n')
  expect(ctx).toContain('Decisions (from git): Payments use the hosted page')
  expect(ctx).toContain('Decision: <what>')
  await ui.unmount()
})

test('the board reads the Optera sprint: reminder, track check, and what changed since the last look', async ($, on) => {
  const status: Record<string, string> = { 'OPT-1': 'In progress', 'OPT-2': 'In progress', 'OPT-3': 'Done' }
  const optera = (tool: string, args: any) => {
    expect(tool).toBe('sprint_status')
    const body = args.sprint_id
      ? { sprint_id: 'Sprint 4', name: 'Payments', end_date: '2026-01-01', status: 'active',
          stories: Object.entries(status).map(([id, s]) => ({ story_id: id, title: id + ' work', status: s })) }
      : { current_sprint_id: 'Sprint 4', sprints: [] }
    return { content: [{ type: 'text', text: 'Summary line.\n\n' + JSON.stringify(body) }], isError: false }
  }
  engine(on, { [BOARD]: START }, { git: gitFake, optera })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  let ui = await $.ui.mount(PANE)
  expect(String((await ui.find({ key: 'due' }))?.props.text)).toMatch(/Sprint 4 ended \d+ d ago with 2 open/)
  expect(await ui.find({ type: 'Text', text: /^1 of 2 commits this week name no story/ })).toBeTruthy()
  // OPT-1 has a commit today; OPT-2 has none.
  expect((await ui.find({ type: 'Text', text: /^Stalled/ }))?.text).toBe('Stalled, no commit for 3 d: OPT-2')
  expect(await ui.find({ type: 'Text', text: /^New:/ })).toBeFalsy()
  const ctx = (((await $.prompt.submit({ text: 'go' } as any)) as any).context ?? []).join('\n')
  expect(ctx).toContain('Track check (Optera and git): Sprint 4 Payments: 1 of 3 stories done')
  await ui.unmount()
  // Next chat: the PM moved OPT-2 to Done in Optera.
  status['OPT-2'] = 'Done'
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  ui = await $.ui.mount(PANE)
  expect((await ui.find({ type: 'Text', text: /^New:/ }))?.text).toBe('New: OPT-2 is now Done')
  await ui.unmount()
})

test('a folder not linked to Optera shows no track check and no error', async ($, on) => {
  engine(on, { [BOARD]: START })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: /Track check/ })).toBeFalsy()
  expect(await ui.find({ key: 'due' })).toBeFalsy()
  expect(await ui.find({ key: 'Start:Todo:0' })).toBeTruthy()
  await ui.unmount()
})

test('saving the board sets git union merge for it, so two people\'s lines are both kept', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  await $.tool.call({ tool: 'mcp__bookboard__board', action: 'add', title: 'Fix login' } as any)
  expect(files['D:/Proj/.board/.gitattributes']).toBe('board.md merge=union\n')
})

test('picking a folder closes the picker; a folder with no board keeps it open', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START, 'D:/Other/.board/board.md': START.replace('Write spec', 'Other task') }
  engine(on, files)
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'switch' })
  await ui.select({ key: 'folder', value: 'D:/Other' })
  expect(await ui.find({ type: 'Markdown', text: /Other task/ })).toBeTruthy()
  expect(await ui.find({ key: 'folder' })).toBeFalsy()
  expect((await ui.find({ key: 'switch' }))?.text).toBe('⇄ Switch')
  // A folder with no board yet: the picker stays, to pick another one.
  delete files[BOARD]
  await ui.press({ key: 'switch' })
  await ui.select({ key: 'folder', value: 'D:/Proj' })
  expect(await ui.find({ key: 'folder' })).toBeTruthy()
  await ui.unmount()
})

// Dev A marked the task Done on the 28th; Dev B parked it on the 27th; git's union merge kept both lines.
const MERGED = START.replace('## Parked\n', '## Parked\n- [ ] Fix **login** redirect — waiting on the API team _(parked 2026-12-27)_\n')
  .replace('## Done\n', '## Done\n- [x] Fix **login** redirect _(done 2026-12-28)_\n')

test('a task in two places after a merge is shown once to fix, newest copy first, and Claude is told', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: MERGED }
  engine(on, files)
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ctx = (((await $.prompt.submit({ text: 'go' } as any)) as any).context ?? []).join('\n')
  expect(ctx).toContain('In two places, likely after a git merge')
  expect(ctx).toContain('Fix **login** redirect (Done, Parked)')
  const ui = await $.ui.mount(PANE)
  expect((await ui.find({ key: 'keep:0:0' }))?.text).toBe('Keep in Done (2026-12-28)')
  expect((await ui.find({ key: 'keep:0:1' }))?.text).toBe('Keep in Parked (2026-12-27)')
  // Nothing is removed until the person picks.
  expect(files[BOARD]).toBe(MERGED)
  await ui.press({ key: 'keep:0:1' })
  expect(files[BOARD]).toContain('waiting on the API team')
  expect(files[BOARD]).not.toContain('_(done 2026-12-28)_')
  expect(await ui.find({ key: 'keep:0:0' })).toBeFalsy()
  await ui.unmount()
})

test('different tasks, and notes with the same words, are not taken for duplicates', async ($, on) => {
  const text = START.replace('## Pinned notes\n', '## Pinned notes\n- Write spec _(2026-10-01)_\n')
    .replace('## Done\n', '## Done\n- [x] Write spec v2 _(done 2026-10-02)_\n')
  engine(on, { [BOARD]: text })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ key: 'keep:0:0' })).toBeFalsy()
  await ui.unmount()
})

test('BOOKBOARD_TODAY fixes the date for new lines and ages; anything else is ignored', async ($, on) => {
  const files: Record<string, string> = { [BOARD]: START }
  engine(on, files, { env: { BOOKBOARD_TODAY: '2026-10-03' } })
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  await $.tool.call({ tool: 'mcp__bookboard__board', action: 'add', title: 'Probe' } as any)
  expect(files[BOARD]).toContain('- [ ] Probe _(added 2026-10-03)_')
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: 'added 2 d ago' })).toBeTruthy()
  await ui.unmount()
})

const BRIEF = { folder: 'specs', items: 134, kinds: { rule: 66, decision: 16, criterion: 52 }, missing: [], duplicate: [],
  uncovered: ['R3', 'R11', 'R28', 'R29', 'R30', 'R31', 'R32', 'R34', 'R35'], uncoveredMeans: 'rule with no criterion', unused: ['D-02'] }

test('the spec graph gaps reach Claude and the Notes tab, and the tool answers impact', async ($, on) => {
  const calls: string[][] = []
  engine(on, { [BOARD]: START }, { node: argv => {
    calls.push([...argv])
    return argv.includes('brief') ? { exitCode: 0, stdout: JSON.stringify(BRIEF) + '\n' }
      : { exitCode: 0, stdout: 'R5 The extension never touches credentials.\n  named by: AC-45; AC-46\n' }
  } })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  expect(calls[0]?.[1]).toMatch(/\/specgraph\/specgraph\.mjs$/)
  expect(calls[0]?.slice(2)).toEqual(['D:/Proj', 'brief', 'D:/Proj/specgraph-out/graph.html'])
  const ctx = (((await $.prompt.submit({ text: 'go' } as any)) as any).context ?? []).join('\n')
  expect(ctx).toContain('Spec graph: 134 items in specs/ (66 rule, 16 decision, 52 criterion); gaps: 9 rule with no criterion (R3, R11, R28, R29, R30, R31, R32, R34 (+1 more)); 1 named nowhere else (D-02)')
  expect(ctx).toContain('action impact')
  const said = await $.tool.call({ tool: 'mcp__bookboard__board', action: 'impact', match: 'R5' } as any)
  expect(JSON.stringify(said)).toContain('named by: AC-45')
  expect(calls.at(-1)?.slice(2)).toEqual(['D:/Proj', 'impact', 'R5'])
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'tab:notes' })
  expect((await ui.find({ type: 'Text', text: /^Spec graph: 134 items/ }))).toBeTruthy()
  await ui.unmount()
})

test('a project with no specs folder shows no spec graph, and impact says why', async ($, on) => {
  engine(on, { [BOARD]: START })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))
  await $.session.start({ cwd: 'D:/Proj', surface: 'vscode', isInteractive: true })
  const ctx = (((await $.prompt.submit({ text: 'go' } as any)) as any).context ?? []).join('\n')
  expect(ctx).not.toContain('Spec graph')
  const said = await $.tool.call({ tool: 'mcp__bookboard__board', action: 'impact', match: 'R5' } as any)
  expect(JSON.stringify(said)).toContain('no specs folder')
})
