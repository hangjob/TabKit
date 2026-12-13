import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { build } from 'vite'
import { verifyFiles } from './check-release.mjs'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'tabkit-release-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'assets'))
  return root
}

test('Vite refuses source map and unminified overrides before writing files', async () => {
  for (const option of [{ sourcemap: 'inline' }, { sourcemap: 'hidden' }, { minify: false }]) {
    await assert.rejects(build({ logLevel: 'silent', build: { write: false, ...option } }), /Release builds require/)
  }
})

test('public assets cannot include source, configuration, maps or executable files', t => {
  const root = fixture(t)
  for (const file of ['.env.local', 'main.ts', 'key.pem', 'config.json', 'assets/app.js.map', 'assets/index-12345678.js']) {
    writeFileSync(join(root, file), '')
    assert.throws(() => verifyFiles(root, 'public'), /Unexpected release file/)
    rmSync(join(root, file))
  }
})

test('reject debug output, source maps and secret markers in built text', t => {
  const root = fixture(t)
  const script = join(root, 'assets/index-12345678.js')
  writeFileSync(join(root, 'index.html'), '<!doctype html><p>TabKit</p>')
  for (const [content, expected] of [
    ['//# sourceMappingURL=data:application/json;base64,e30=', /source map/],
    ['console.error("example")', /debug statement/],
    ['debugger;', /debug statement/],
    ['const apiKey="sample-only"', /possible credential/],
    ['-----BEGIN PRIVATE KEY-----', /private key/],
  ]) {
    writeFileSync(script, content)
    assert.throws(() => verifyFiles(root, 'web'), expected)
  }
  writeFileSync(script, 'document.title="TabKit"')
  writeFileSync(join(root, 'index.html'), '<!-- development -->')
  assert.throws(() => verifyFiles(root, 'web'), /HTML comment/)
  writeFileSync(join(root, 'index.html'), '<script src="/src/main.ts"></script>')
  assert.throws(() => verifyFiles(root, 'web'), /development URL/)
})

test('web and extension packages have distinct requirements', t => {
  const root = fixture(t)
  writeFileSync(join(root, 'index.html'), '<script src="./assets/app-12345678.js"></script>')
  writeFileSync(join(root, 'assets/app-12345678.js'), 'document.title="TabKit"')
  assert.equal(verifyFiles(root, 'web'), 2)
  assert.throws(() => verifyFiles(root, 'firefox'), /Missing extension manifest/)
  writeFileSync(join(root, 'manifest.json'), '{"manifest_version":3}')
  assert.equal(verifyFiles(root, 'firefox'), 3)
  assert.equal(verifyFiles(root, 'chromium'), 3)
  assert.throws(() => verifyFiles(root, 'web'), /Unexpected release file/)
})
