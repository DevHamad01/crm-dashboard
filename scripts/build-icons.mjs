// Extracts only the Solar icons the app uses into src/components/icons.data.json.
// Run `npm run icons` after editing src/components/icon-map.json.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'

const require = createRequire(import.meta.url)
const { icons } = require('@iconify-json/solar/icons.json')
const mapUrl = new URL('../src/components/icon-map.json', import.meta.url)
const map = JSON.parse(readFileSync(mapUrl, 'utf8'))

// Icons drawn by hand because Solar has no close match.
const custom = {
  sparkles: '<path fill="currentColor" d="M12 2.5c.9 5.4 4.1 8.6 9.5 9.5-5.4.9-8.6 4.1-9.5 9.5-.9-5.4-4.1-8.6-9.5-9.5 5.4-.9 8.6-4.1 9.5-9.5Z"/>',
}
const out = { ...custom }
const missing = []
for (const [name, solar] of Object.entries(map)) {
  const icon = icons[`${solar}-linear`]
  if (icon) out[name] = icon.body
  else missing.push(`${name} -> ${solar}`)
}
if (missing.length) {
  console.error('Missing icons:\n' + missing.join('\n'))
  process.exit(1)
}
writeFileSync(new URL('../src/components/icons.data.json', import.meta.url), JSON.stringify(out))
console.log(`Wrote ${Object.keys(out).length} icons`)
