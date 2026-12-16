export const clinics=['Horizonte','Vida Plena','Bem Viver'],units=['Centro','Jardim','Vila Nova','Parque Sul','Lago Norte'],network=[0,0,1,1,2]
export const specialties='Clínica geral|Cardiologia|Dermatologia|Pediatria|Oftalmologia|Ortopedia|Neurologia|Endocrinologia|Geriatria|Pneumologia|Urologia|Reumatologia|Psiquiatria|Gastroenterologia|Otorrinolaringologia'.split('|')
export const plans=['Particular','Plano Aurora','Rede Solar','Saúde Viva'],services=['Consulta inicial','Retorno','Avaliação','Teleconsulta'],prices=[200,120,180,150]
const names='Ana Bruno Clara Diego Elisa Felipe Gabriela Hugo Iara João Karina Lucas Marta Nilo Olívia Paulo Rita Samuel Tânia Vítor Yara Caio Luísa Rafael Bia'.split(' ')
const surnames='Santos Pereira Duarte Ferreira Matos Freitas Ramos Melo Costa Barros Dias Lima Barbosa Alves Rocha Pinto Nunes Souza Silva Martins'.split(' ')
export const people=surnames.flatMap(s=>names.map(n=>n+' '+s))
const teamNames='Helena Rafael Marina Caio Clara Gabriel Marta Bruno Fernanda Luiz Joana Vinícius Lívia Henrique Luana Eduardo Beatriz Luís Rafaela André Camila Danilo Flávia Fábio Alice Murilo Letícia Marcos Diana Carlos'.split(' ')
export const doctors=teamNames.map((name,i)=>({name:(i%2?'Dr. ':'Dra. ')+name+' '+surnames[(i*7+8)%20],unit:Math.floor(i/6),area:specialties[i%15]}))
export const nurses='Lara Nélio Amanda Leandro Vânia Gustavo Cecília Marcelo Paula Ricardo'.split(' ').map((name,i)=>({name:name+' '+surnames[i+4],unit:Math.floor(i/2)}))
export const statuses=['Agendada','Confirmada','Na fila','Triagem','Em consulta','Concluída','Faltou','Cancelada']
export const today=15,startTime=584
export function time(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
export const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
export const base=Array.from({length:2000},(_,i)=>{
 const day=6+Math.floor(i/100),unit=i%5,slot=Math.floor(i%100/5)
 const doctor=unit*6+(slot+day)%6,patient=(i*37+19)%500
 return {id:i+1,day,unit,doctor,patient,slot,minute:480+slot*25+unit*4,service:(slot+day+unit)%4,plan:patient%4,room:slot%2+1,absent:i%17===0,token:'ABCDE'[unit]+String(slot+1).padStart(3,'0')}
})
export function state(row,now,overrides={}){
 const r={...row,...overrides[row.id]},delta=(today-r.day)*1440+now-r.minute,wait=5+r.id%6
 const automatic=delta < -60?0:delta < -wait?1:r.absent&&!r.manual?(delta<15?1:6):delta<0?2:delta<5?3:delta<27?4:5
 const phase=r.cancelled?7:Math.max(r.manual||0,automatic)
 const paid=phase===5 && (r.paid||r.id%7!==0)
 return {...r,phase,wait,status:statuses[phase],paid,amount:prices[r.service],fee:phase===5?Math.round(prices[r.service]*0.35):0,area:doctors[r.doctor].area,person:people[r.patient],professional:doctors[r.doctor].name}
}
export function summary(rows){
 const done=rows.filter(r=>r.phase===5),miss=rows.filter(r=>r.phase===6).length
 const gross=done.reduce((a,r)=>a+(r.paid?r.amount:0),0),cost=done.reduce((a,r)=>a+r.fee,0)
 return {done:done.length,miss,waiting:rows.filter(r=>r.phase===2).length,active:rows.filter(r=>[3,4].includes(r.phase)).length,
 gross,cost,open:done.reduce((a,r)=>a+(!r.paid?r.amount:0),0),net:gross-cost,noShow:Math.round(100*miss/Math.max(1,done.length+miss)),
 wait:done.length?Math.round(done.reduce((a,r)=>a+r.wait,0)/done.length):0}
}
export function reportRows(rows){
 return rows.map(r=>[String(r.day).padStart(2,'0')+'/12/2026',time(r.minute),units[r.unit],r.person,r.professional,r.status,r.paid?r.amount:0,r.fee])
}
export const columns=['Data','Hora','Unidade','Paciente','Profissional','Situação','Recebido (R$)','Custo (R$)']
