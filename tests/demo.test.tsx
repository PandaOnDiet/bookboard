import { expect, test } from 'claude-code/testing'
import { DAYS, type Day } from '../demo/days'

declare const console: { log(...a: unknown[]): void }

// Plays the demo sprint (demo/build.mjs) through the real plugin, one chat per day, and prints what
// each chat shows as REPLAY lines; demo/replay.mjs turns them into demo/replay.json for the artifact.
const PANE = {
  plugin: 'bookboard', component: 'Pane', requestId: 'bookboard', surface: 'vscode',
  props: { title: 'Bookboard', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const
const ROOT = 'D:/Demo'
const BOARD = ROOT + '/.board/board.md'

test('the demo sprint plays through the real plugin, day by day', async ($, on) => {
  const files: Record<string, string> = {}
  const kept: Record<string, unknown> = {}
  const toasts: string[] = []
  let day: Day = DAYS[0]!
  const at = (p: string) => p.replace(/\\/g, '/')
  on('command.register', () => ({ value: {} }))
  on('tool.register', () => ({ value: { tool: 'mcp__bookboard__board' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))
  on('ui.panes', () => ({ value: [] }))
  on('ui.toast', (_: any, e: any) => { toasts.push(String(e.text ?? e)); return { value: undefined } })
  on('session.surfaces', () => ({ value: ['vscode'] }))
  on('session.root', () => ({ value: ROOT }))
  on('session.cwd', () => ({ value: ROOT }))
  on('env.get', (_: any, e: any) => ({ value: e.name === 'BOOKBOARD_TODAY' ? day.day : undefined }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('fs.read', (_: any, e: any) => (at(e.path) in files ? { value: files[at(e.path)] } : { deny: 'ENOENT' }))
  on('fs.write', (_: any, e: any) => { files[at(e.path)] = e.text; return { value: undefined } })
  on('fs.exists', (_: any, e: any) => ({ value: at(e.path) in files }))
  on('fs.list', () => ({ deny: 'ENOENT' }))
  on('fs.stat', () => ({ deny: 'ENOENT' }))
  on('store.get', (_: any, e: any) => ({ value: kept[e.key] }))
  on('store.set', (_: any, e: any) => { kept[e.key] = e.value; return { value: undefined } })
  // git answers with what the real demo repo printed on that day.
  on('process.run', (_: any, e: any) => ({ value: e.argv[0] === 'node' ? { exitCode: 3, stderr: '', stdout: '' } : { exitCode: 0, stderr: '', stdout: e.argv.includes('--since=7.days') ? day.weekLog : day.decisionsLog } }))
  // The Optera stand-in: the sprint file of that day, in sprint_status's shape.
  on('mcp.call', (_: any, e: any) => {
    const body = e.args.sprint_id ? day.sprint : { current_sprint_id: day.sprint.sprint_id, sprints: [day.sprint] }
    return { value: { content: [{ type: 'text', text: 'Stand-in for Optera.\n\n' + JSON.stringify(body) }], isError: false } }
  })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text, context: e.context }))

  const nodes = async (ui: any) => (await ui.findAll({})).filter((n: any) => ['Text', 'Markdown', 'Button', 'Input'].includes(n.type))
    .map((n: any) => ({ type: n.type, text: n.text || n.props?.text || n.props?.label || n.props?.placeholder || '', key: n.key ?? null }))
  for (let i = 0; i < DAYS.length; i++) {
    day = DAYS[i]!
    files[BOARD] = day.board
    files[ROOT + '/.board/.gitattributes'] = 'board.md merge=union\n'
    toasts.length = 0
    await $.session.start({ cwd: ROOT, surface: 'vscode', isInteractive: true })
    const context = (((await $.prompt.submit({ text: 'Where are we?' } as any)) as any).context ?? []).join('\n')
    const ui = await $.ui.mount(PANE)
    const tasks = await nodes(ui)
    await ui.press({ key: 'tab:notes' })
    const notes = await nodes(ui)
    await ui.press({ key: 'tab:todo' })
    console.log('REPLAY ' + JSON.stringify({ i, day: day.day, toasts: [...toasts], context, tasks, notes }))
    // Same task, two moves: pressing Keep in Done must give the board that was committed next.
    if (day.title === 'Same task, two moves') {
      const keep: any = (await ui.findAll({ type: 'Button' })).find((b: any) => b.text?.startsWith('Keep in Done'))
      expect(keep).toBeTruthy()
      await ui.press({ key: keep.key })
      expect(files[BOARD]).toBe(DAYS[i + 1]!.board)
    }
    await ui.unmount()
  }
})
