import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const staticFiles = [
  /^(?:tabkit|sea-sunrise)\.png$/,
  /^licenses\/(?:Inter|Lucide|Simple-Icons)\.txt$/,
]
const asset = /^assets\/[\w-]+-[\w-]{8,}\.(?:js|css|woff2)$/
const checks = [
  ['source map', /sourceMappingURL\s*=|["']sourcesContent["']\s*:/i],
  ['development URL', /\/@(?:vite\/client|fs\/)|(?:src|href)\s*=\s*["'](?:\.?\/)?src\//i],
  ['private key', /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ['possible credential', /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i],
]

function checkText(file, text) {
  for (const [reason, pattern] of checks) {
    if (pattern.test(text)) throw Error(file + ': ' + reason)
  }
  if (file.endsWith('.js') && /\bconsole\s*\.\s*(?:debug|log|info|warn|error|trace|table)\b|\bdebugger\b/.test(text)) {
    throw Error(file + ': debug statement')
  }
  if (file.endsWith('.html') && text.includes('<!--')) throw Error(file + ': HTML comment')
}

// Vite copies public/ verbatim. Reject unexpected files before that copy as well
// as after packaging. Never print matched content, which may contain a secret.
export function verifyFiles(root, kind) {
  const built = kind !== 'public'
  const extension = kind === 'chromium' || kind === 'firefox'
  const files = new Set()
  function visit(dir) {
    const path = join(root, dir)
    if (!lstatSync(path).isDirectory()) throw Error('Expected a directory: ' + path)
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const file = dir + entry.name
      if (entry.isDirectory()) {
        if (entry.name.startsWith('.')) throw Error('Hidden directory: ' + file)
        visit(file + '/')
        continue
      }
      const allowed = staticFiles.some(pattern => pattern.test(file)) ||
        (built && (file === 'index.html' || asset.test(file))) ||
        (extension && file === 'manifest.json')
      if (!entry.isFile() || !allowed) throw Error('Unexpected release file: ' + file)
      if (/\.(?:html|css|js|json|svg|txt)$/.test(file)) {
        checkText(file, readFileSync(join(root, file), 'utf8'))
      }
      files.add(file)
    }
  }
  visit('')
  if (built && (!files.has('index.html') || ![...files].some(file => file.endsWith('.js')))) {
    throw Error('Missing application entry in ' + root)
  }
  if (extension && !files.has('manifest.json')) throw Error('Missing extension manifest in ' + root)
  return files.size
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const kind of ['web', 'chromium', 'firefox']) {
    console.log(kind, verifyFiles('dist/' + kind, kind), 'files checked')
  }
}
