import assert from 'node:assert/strict'
import {base,state,summary,doctors,nurses,people,specialties,today,startTime} from './model.mjs'
import {excel,pdf} from './reports.mjs'
import {PDFDocument} from 'pdf-lib'
import {unzipSync,strFromU8} from 'fflate'
import {writeFileSync} from 'node:fs'
assert.deepEqual([base.length,doctors.length,nurses.length,people.length,specialties.length],[2000,30,10,500,15])
assert.equal(new Set(base.map(r=>r.patient)).size,500)
const list=base.filter(r=>r.day===today)
assert.equal(list.length,100)
for(let t=480;t<=1080;t+=5){
 const rows=list.map(r=>state(r,t))
 const occupied=rows.filter(r=>r.phase===4&&r.service!==3)
 assert.equal(new Set(occupied.map(r=>r.unit+'-'+r.room)).size,occupied.length)
 const s=summary(rows)
 assert.equal(s.gross+s.open,rows.reduce((a,r)=>a+(r.phase===5?r.amount:0),0))
 assert.equal(s.net,s.gross-s.cost)
}
const rows=list.map(r=>state(r,startTime)), s=summary(rows)
assert(summary(list.map(r=>state(r,1020))).done>s.done)
assert.equal(state(list[0],startTime,{[list[0].id]:{cancelled:true}}).phase,7)
const title='Todas as unidades | Dezembro 2026',xlsx=excel(rows,title),doc=await pdf(rows,title)
assert.equal((await PDFDocument.load(doc)).getPageCount(),5)
assert.equal(strFromU8(unzipSync(xlsx)['xl/worksheets/sheet1.xml']).match(/<row /g).length,102)
if(process.argv.includes('--preview')){
 writeFileSync('dist/test.xlsx',xlsx)
 writeFileSync('dist/test.pdf',doc)
}
console.log('OK',s)
