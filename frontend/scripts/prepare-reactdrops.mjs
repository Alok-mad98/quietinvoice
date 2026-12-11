import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

// Optional dependency: never publish these reusable upstream files from this repository.
// Pass a saved registry JSON as the first argument to prepare an offline build.
const url = 'https://reactdrops.dev/r/liquid-glass-logo.json'
const sha = 'f9ea6a97078151c4bc40b4fc6bd87c47bf7f7bfe5a3dcbf257712999db2ae5ee'
const files = ['liquid-glass-logo.tsx','liquid-glass-logo-video.ts','liquid-glass-logo-renderer.ts','liquid-glass-logo-shaders.ts','liquid-glass-logo.css']
const dest = fileURLToPath(new URL('../src/licensed-reactdrops/', import.meta.url))
let raw
if(process.argv[2]) raw = await readFile(process.argv[2])
else { const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)}); if(!res.ok)throw Error('Registry HTTP '+res.status);raw=Buffer.from(await res.arrayBuffer()) }
if(createHash('sha256').update(raw).digest('hex')!==sha)throw Error('ReactDrops registry changed; review its source and license before updating the pin.')
const item=JSON.parse(raw.toString('utf8'))
if(item.files.length!==files.length)throw Error('Unexpected registry file count')
const checked=files.map(name=>{const entry=item.files.find(f=>f.path==='components/'+name);if(!entry||typeof entry.content!=='string'||!entry.content.includes('ReactDrops Component License 1.0'))throw Error('Missing reviewed component or notice');return [name,entry.content]})
await mkdir(dest,{recursive:true})
for (const [name,source] of checked) await writeFile(join(dest,name),source)
console.log('Prepared pinned ReactDrops Liquid Glass Logo in the ignored build directory.')
