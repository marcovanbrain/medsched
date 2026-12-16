import {columns,reportRows,summary,money} from './model.mjs'
import {zipSync,strToU8} from 'fflate'
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib'
const xml=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function excel(rows,title){
 const ns='http://schemas.openxmlformats.org/',ss=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships'
 const links=items=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+items.map(([type,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>'
 const data=[['MedSched | Simulação fictícia',title],columns,...reportRows(rows)]
 const sheet=data.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((x,j)=>'<c r="'+String.fromCharCode(65+j)+(i+1)+'" s="'+(i<2?1:j>5?2:0)+'" '+(typeof x==='number'?'t="n"><v>'+x+'</v>':'t="inlineStr"><is><t>'+xml(x)+'</t></is>')+'</c>').join('')+'</row>').join('')
 const files={
 '[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['workbook','sheet.main'],['worksheets/sheet1','worksheet'],['styles','styles']].map(([path,type])=>'<Override PartName="/xl/'+path+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+type+'+xml"/>').join('')+'</Types>',
 '_rels/.rels':links([['officeDocument','xl/workbook.xml']]),
 'xl/workbook.xml':'<workbook xmlns="'+ss+'" xmlns:r="'+rel+'"><sheets><sheet name="Agenda fictícia" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':links([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]),
 'xl/styles.xml':'<styleSheet xmlns="'+ss+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF116960"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf xfId="0" numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf xfId="0" numFmtId="0" fontId="1" fillId="2" borderId="0" applyFill="1" applyFont="1"/><xf xfId="0" numFmtId="4" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ss+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="2" topLeftCell="A3" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="8" width="26" customWidth="1"/></cols><sheetData>'+sheet+'</sheetData><autoFilter ref="A2:H'+data.length+'"/><mergeCells count="1"><mergeCell ref="B1:H1"/></mergeCells></worksheet>'}
 return zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,strToU8(v)])))
}
export async function pdf(rows,title){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const ink=rgb(.07,.21,.25),teal=rgb(.04,.39,.35),s=summary(rows),data=reportRows(rows)
 const xs=[32,105,150,244,370,510,625,725]
 for(let i=0;i<Math.max(1,data.length);i+=22){
 const p=doc.addPage([842,595])
 const line=(t,x,y,size=10,f=font,color=ink)=>p.drawText(String(t),{x,y,size,font:f,color})
 line('MedSched   /   Dados fictícios',32,551,19,bold,teal)
 line(title,32,525,12)
 line(rows.length+' consultas     |     '+s.done+' concluídas     |     Recebido '+money(s.gross)+'     |     Custos '+money(s.cost),32,502,11,bold)
 p.drawRectangle({x:26,y:464,width:790,height:24,color:teal})
 columns.forEach((t,j)=>line(t,xs[j],472,10,bold,rgb(1,1,1)))
 data.slice(i,i+22).forEach((row,k)=>{const y=447-k*18;if(k%2)p.drawRectangle({x:26,y:y-5,width:790,height:18,color:rgb(.94,.97,.97)});row.forEach((v,j)=>line(j>5?money(v):v,xs[j],y,9))})
 line('Simulação sem valor clínico ou fiscal',32,26,9)
 line('Página '+(1+i/22)+' de '+Math.max(1,Math.ceil(data.length/22)),720,26,9)
 }
 return doc.save()
}
export async function download(rows,title,ext){
 const bytes=ext==='pdf'?await pdf(rows,title):excel(rows,title)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes],{type:ext==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
 a.download='MedSched-ficticio.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
