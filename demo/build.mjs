// Builds the Bookboard demo: a real git repo that plays one sprint, day by day, and writes
// what Bookboard reads on each day (board file, git log output, the sprint) to demo/days.ts.
// tests/demo.test.tsx then runs the real plugin on each day and captures what it shows.
//
//   node demo/build.mjs <folder for the demo repo>
//
// Sample project and people, all fictional. Optera is stood in by the sprint file in the repo:
// the stand-in answers in Optera's sprint_status format.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const target = process.argv[2]
if (!target) { console.error('Usage: node demo/build.mjs <folder for the demo repo>'); process.exit(2) }
const MARK = '.bookboard-demo'
// Only a folder this script made is wiped and rebuilt.
if (existsSync(target)) {
  if (!existsSync(join(target, MARK))) { console.error(`${target} exists and was not made by this script; pick another folder.`); process.exit(2) }
  rmSync(target, { recursive: true, force: true })
}
mkdirSync(target, { recursive: true })

const PEOPLE = { asha: 'Asha (demo)', ben: 'Ben (demo)', priya: 'Priya (demo PM)' }
let clock = ''
const git = (args, who = 'asha', cwd = target) => execFileSync('git', args, {
  cwd, encoding: 'utf8',
  env: { ...process.env, GIT_AUTHOR_NAME: PEOPLE[who], GIT_AUTHOR_EMAIL: who + '@demo.invalid', GIT_COMMITTER_NAME: PEOPLE[who],
    GIT_COMMITTER_EMAIL: who + '@demo.invalid', GIT_AUTHOR_DATE: clock, GIT_COMMITTER_DATE: clock },
})
const write = (path, text) => { mkdirSync(dirname(join(target, path)), { recursive: true }); writeFileSync(join(target, path), text) }
const read = path => readFileSync(join(target, path), 'utf8')
const commit = (who, msg, at) => { clock = at; git(['add', '-A'], who); git(['commit', '-q', '-m', msg], who) }

// The board in the line shapes Bookboard writes (hooks/register.tsx lineFor).
const SECTIONS = ['Pinned notes', 'In progress', 'To do', 'Parked', 'Done']
const board = rows => '# Board\n' + SECTIONS.map(s => `\n## ${s}\n` + rows.filter(r => r[0] === s).map(r => r[1] + '\n').join('')).join('')
const BOARD = '.board/board.md'

// The sprint as Priya keeps it; the stand-in reads it the way Optera would.
const SPRINT = { sprint_id: 'SP-1', name: 'Booking and payments', start_date: '2026-12-15', end_date: '2026-12-26', status: 'active' }
let stories = []
const sprintFile = () => `# ${SPRINT.sprint_id} ${SPRINT.name}\n\nStart: ${SPRINT.start_date}  \nEnd: ${SPRINT.end_date}\n\n| Story | Title | Status |\n|---|---|---|\n`
  + stories.map(s => `| ${s.story_id} | ${s.title} | ${s.status} |`).join('\n') + '\n'

const days = []
// What Bookboard reads on this day, captured from the real repo.
function snap(day, title, what) {
  const until = day + 'T23:59:59'
  const since = new Date(Date.parse(day) - 7 * 864e5).toISOString().slice(0, 10)
  days.push({
    day, title, what,
    board: existsSync(join(target, BOARD)) ? read(BOARD) : '',
    decisionsLog: git(['log', '-n', '300', '--until=' + until, '--format=%h%x1f%an%x1f%ad%x1f%B%x1e', '--date=short']),
    weekLog: git(['log', '--no-merges', '--since=' + since, '--until=' + until, '--format=%ad%x1f%B%x1e', '--date=short']),
    commits: git(['log', '--until=' + until, '--format=%h%x1f%an%x1f%ad%x1f%s', '--date=short']).trim().split('\n').filter(Boolean)
      .map(l => { const [hash, who, date, subject] = l.split('\x1f'); return { hash, who, date, subject } }),
    sprint: { ...SPRINT, stories: stories.map(s => ({ ...s })) },
  })
}

// Day 1 — Priya opens the sprint; Asha starts the repo and the board.
git(['init', '-q', '-b', 'main'])
write(MARK, 'Made by demo/build.mjs in the Bookboard repo. Safe to delete.\n')
write('README.md', '# Clinic booking (demo)\n\nSample project for the Bookboard demo. Fictional.\n')
stories = [
  { story_id: 'ST-1', title: 'Book an appointment', status: 'Not started' },
  { story_id: 'ST-2', title: 'Pay online', status: 'Not started' },
  { story_id: 'ST-3', title: 'SMS reminders', status: 'Not started' },
]
write('specs/sprints/SP-1.md', sprintFile())
commit('priya', 'SP-1 planned: booking, payments, reminders', '2026-12-15T09:30:00')
write('.board/.gitattributes', 'board.md merge=union\n')
let rows = [
  ['Pinned notes', '- Never store card data on our server (R5) _(2026-12-15)_'],
  ['To do', '- [ ] ST-1 **Book an appointment** _(added 2026-12-15)_'],
  ['To do', '- [ ] ST-2 **Pay online** _(added 2026-12-15)_'],
  ['To do', '- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_'],
]
write(BOARD, board(rows))
commit('asha', 'Start the board for SP-1', '2026-12-15T11:00:00')
snap('2026-12-15', 'Sprint opens', 'Priya plans SP-1 with three stories. Asha starts the board; each task starts with its story id.')

// Day 2 — both start work; Asha records a decision in her commit.
stories[0].status = 'In progress'; stories[1].status = 'In progress'
write('specs/sprints/SP-1.md', sprintFile())
commit('priya', 'SP-1: ST-1 and ST-2 started', '2026-12-16T09:15:00')
rows = rows.map(r => r[1].includes('ST-2') ? ['In progress', '- [ ] ST-2 **Pay online** _(started 2026-12-16)_'] : r)
write(BOARD, board(rows)); write('src/payments.js', '// Hosted payment page: redirect, then read the result.\n')
commit('asha', 'ST-2 hosted payment page skeleton\n\nDecision: Payments use the provider\'s hosted page — no card data reaches our server (R5)', '2026-12-16T15:40:00')
rows = rows.map(r => r[1].includes('ST-1') ? ['In progress', '- [ ] ST-1 **Book an appointment** _(started 2026-12-16)_'] : r)
write(BOARD, board(rows)); write('src/booking.js', '// Booking form.\n')
commit('ben', 'ST-1 booking form', '2026-12-16T16:20:00')
snap('2026-12-16', 'A decision, in a commit', 'Asha writes the payment decision as a Decision: line in her commit. Ben starts ST-1.')

// Day 3 — Asha and Ben both add a task at the same time; git merges the board line by line.
git(['checkout', '-q', '-b', 'ben/slots'])
const benRows = [...rows, ['To do', '- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_']]
write(BOARD, board(benRows)); write('src/slots.js', '// Time slots.\n')
commit('ben', 'ST-1 time-slot picker task', '2026-12-17T10:05:00')
git(['checkout', '-q', 'main'])
rows = [...rows, ['To do', '- [ ] ST-2 **Payment result webhook** _(added 2026-12-17)_']]
write(BOARD, board(rows))
commit('asha', 'ST-2 webhook task', '2026-12-17T10:12:00')
clock = '2026-12-17T11:00:00'
git(['merge', '-q', '--no-ff', 'ben/slots', '-m', 'Merge ben/slots'], 'ben')
snap('2026-12-17', 'Two people edit the board', 'Asha and Ben each add a task to the same section on different branches. Git merges the board with merge=union: both lines are kept, no conflict to fix.')

// Day 5 — Priya changes the plan in Optera: ST-1 is done, ST-4 joins the sprint.
stories[0].status = 'Done'
stories.push({ story_id: 'ST-4', title: 'Cancel a booking', status: 'Not started' })
write('specs/sprints/SP-1.md', sprintFile())
commit('priya', 'SP-1: ST-1 accepted; ST-4 Cancel a booking added', '2026-12-19T12:00:00')
let cur = read(BOARD).replace('- [ ] ST-1 **Book an appointment** _(started 2026-12-16)_\n', '')
  .replace('\n## Done\n', '\n## Done\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n')
  .replace('\n## To do\n', '\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n')
write(BOARD, cur)
commit('ben', 'ST-1 done; ST-4 on the board', '2026-12-19T14:30:00')
stories[2].status = 'In progress'
write('specs/sprints/SP-1.md', sprintFile())
commit('priya', 'SP-1: ST-3 started', '2026-12-19T15:00:00')
snap('2026-12-19', 'The PM changes the plan', 'Priya accepts ST-1, adds ST-4 and marks ST-3 started in Optera. The next chat shows what changed since the last look.')

// Day 8 — the decision is reversed, with its reason; both stay visible in git.
write('src/payments.js', '// Embedded card fields from the provider; the card number never reaches our server.\n')
commit('asha', 'ST-2 switch to embedded card fields\n\nDecision: Payments move to the provider\'s embedded card fields — the hosted page cannot keep the clinic\'s branding; card data still never reaches our server (R5)', '2026-12-22T11:10:00')
snap('2026-12-22', 'A decision is reversed', 'Asha replaces the hosted page with embedded card fields and writes why. The board shows the new decision first, the old one under it.')

// Day 9 — Asha marks the webhook done while Ben parks it on his branch: the merge keeps both.
git(['checkout', '-q', '-b', 'ben/park'])
cur = read(BOARD).replace('- [ ] ST-2 **Payment result webhook** _(added 2026-12-17)_\n', '')
  .replace('\n## Parked\n', '\n## Parked\n- [ ] ST-2 **Payment result webhook** — waiting on provider sandbox keys _(parked 2026-12-23)_\n')
write(BOARD, cur)
commit('ben', 'Park the webhook: no sandbox keys yet', '2026-12-23T09:40:00')
git(['checkout', '-q', 'main'])
cur = read(BOARD).replace('- [ ] ST-2 **Payment result webhook** _(added 2026-12-17)_\n', '')
  .replace('\n## Done\n', '\n## Done\n- [x] ST-2 **Payment result webhook** _(done 2026-12-23)_\n')
write(BOARD, cur); write('src/webhook.js', '// Payment result webhook.\n')
commit('asha', 'ST-2 payment result webhook', '2026-12-23T10:30:00')
clock = '2026-12-23T11:00:00'
git(['merge', '-q', '--no-ff', 'ben/park', '-m', 'Merge ben/park'], 'ben')
snap('2026-12-23', 'Same task, two moves', 'Asha marks the webhook Done; Ben parks it on his branch. Git keeps both lines. Bookboard finds the task in two places and asks which to keep.')

// Same day — Asha presses "Keep in Done"; Bookboard removes the parked copy.
cur = read(BOARD).replace('- [ ] ST-2 **Payment result webhook** — waiting on provider sandbox keys _(parked 2026-12-23)_\n', '')
write(BOARD, cur)
commit('asha', 'Board: keep the webhook in Done', '2026-12-23T11:20:00')
snap('2026-12-23', 'One copy kept', 'Asha presses Keep in Done. The parked copy goes; the board is back to one line per task.')

// Day 10 — work off the plan, and a started story nobody commits to.
stories[3].status = 'In progress'
write('specs/sprints/SP-1.md', sprintFile())
commit('priya', 'SP-1: ST-4 started', '2026-12-24T09:00:00')
write('.eslintrc.json', '{ "root": true }\n')
commit('ben', 'Upgrade the lint config', '2026-12-24T10:00:00')
write('README.md', read('README.md') + '\nRun: open index.html.\n')
commit('ben', 'Fix the README run line', '2026-12-24T10:20:00')
write('src/cancel.js', '// Cancel a booking.\n')
commit('asha', 'ST-4 cancel a booking: first cut', '2026-12-24T15:00:00')
snap('2026-12-24', 'Off the plan', 'Ben spends the morning on lint and README fixes, which name no story. ST-3 has been started for five days with no commit. The track check counts both.')

// Today — the sprint ended two days ago with work open; a new chat starts cold.
snap('2026-12-28', 'A new chat, today', 'SP-1 ended on 2026-12-26 with ST-3 and ST-4 open. A fresh chat opens: the reminder shows, and Claude gets the board, the decisions and the track check without a handoff.')

const out = join(dirname(fileURLToPath(import.meta.url)), 'days.ts')
writeFileSync(out, '// Written by demo/build.mjs from a real git repo. Sample project and people, all fictional.\n'
  + 'type Story = { story_id: string; title: string; status: string }\n'
  + 'export type Day = { day: string; title: string; what: string; board: string; decisionsLog: string; weekLog: string;\n'
  + '  commits: { hash: string; who: string; date: string; subject: string }[];\n'
  + '  sprint: { sprint_id: string; name: string; start_date: string; end_date: string; status: string; stories: Story[] } }\n'
  + 'export const DAYS: Day[] = ' + JSON.stringify(days, null, 1) + '\n')
console.log(`Demo repo: ${target}\n${days.length} days written to ${out}`)
