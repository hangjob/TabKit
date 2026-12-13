import { execFileSync } from 'node:child_process'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })

// Read the staged policy, not an unstaged change to .gitignore.
const allowed = new Set(
  git('show', ':.gitignore')
    .split(/\r?\n/)
    .filter(line => line.startsWith('!/') && !line.endsWith('/'))
    .map(line => line.slice(2)),
)

const entries = git('ls-files', '--stage', '-z').split('\0').filter(Boolean)
for (const entry of entries) {
  const path = entry.slice(entry.indexOf('\t') + 1)
  if (!entry.startsWith('100644 ') || !allowed.delete(path)) {
    throw Error('Unexpected path or mode in the Git index: ' + path)
  }
}
if (allowed.size) throw Error('Missing demo files: ' + [...allowed].join(', '))
console.log('Demo file list verified (' + entries.length + ' files).')
