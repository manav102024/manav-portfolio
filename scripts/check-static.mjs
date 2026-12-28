import { readFile, access } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
const html = await readFile('web/index.html','utf8')
const assets = new Set(['keys.webp','desk.webp','camera.webp','shop.webp','Portfolio.zip'])
for (const [, path] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!path.startsWith('https:')) assets.add(path)
}
assert(html.includes('id="home"'))
for (const asset of assets) await access('web/' + asset)
console.log('Validated homepage and ' + assets.size + ' local assets')
