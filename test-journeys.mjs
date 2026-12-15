import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import assert from 'node:assert/strict'
const code=stripTypeScriptTypes(readFileSync(new URL('./journeys.ts',import.meta.url),'utf8'))
const {journeys}=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(code))
assert.equal(new Set(journeys.map(j=>j.id)).size,7)
for(const j of journeys){
 assert.deepEqual([...new Set(j.events.map(e=>e[0]))],[0,1,2,3,4,5])
 assert.equal(j.stages.length,6)
 assert(j.events.every((e,i)=>e.length===5 && e.slice(1).every(Boolean) && (!i||e[0]>=j.events[i-1][0])))
 console.log(j.id,j.events.length)
}
