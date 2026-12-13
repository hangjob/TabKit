import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { verifyFiles } from './check-release.mjs'

const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const web = new URL('../dist/web/', import.meta.url)
verifyFiles(fileURLToPath(web), 'web')
for (const target of ['chromium', 'firefox']) {
  const dir = new URL('../dist/' + target + '/', import.meta.url)
  const manifest = {
    manifest_version: 3,
    name: 'TabKit 演示版',
    description: '包含时钟、搜索和常用网站快捷方式的新标签页。',
    version,
    chrome_url_overrides: { newtab: 'index.html' },
    icons: { 128: 'tabkit.png' },
  }
  if (target === 'firefox') {
    manifest.browser_specific_settings = {
      gecko: {
        id: 'newtab-demo@tabkit.local',
        strict_min_version: '140.0',
        data_collection_permissions: { required: ['none'] },
      },
    }
  }
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  await cp(web, dir, { recursive: true })
  await writeFile(new URL('manifest.json', dir), JSON.stringify(manifest, null, 2))
  verifyFiles(fileURLToPath(dir), target)
}
