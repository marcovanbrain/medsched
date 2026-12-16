import React,{useState,useMemo,useEffect} from 'react'
import {HeartPulse,LayoutDashboard,CalendarDays,Users,ClipboardList,Monitor,Building2,Bell,Wallet,Headphones,Video,Stethoscope,Star,Play,Pause,RotateCcw,Moon,Sun,Maximize,Minimize,ArrowUpRight,FileDown,Clock3,Activity,CheckCircle2,Timer,ChevronRight,X,Search} from 'lucide-react'
import {base,clinics,network,units,people,nurses,doctors,specialties,plans,services,prices,statuses,state,summary,time,money,today,startTime} from './model.mjs'
import './demo.css'

const pages={
 'Visão geral':LayoutDashboard,'Agenda':CalendarDays,'Recepção':ClipboardList,'Enfermagem':HeartPulse,'Consultório':Stethoscope,'Teleconsulta':Video,'Pacientes':Users,'Estrutura':Building2,'Painel de senhas':Monitor,'Salas':Building2,'Financeiro':Wallet,'Notificações':Bell,'Suporte':Headphones,'Meu portal':Star
}
const profiles:any={
 Administrador:Object.keys(pages),
 Médico:['Consultório','Agenda','Teleconsulta','Notificações'],
 Enfermeiro:['Enfermagem','Salas','Painel de senhas','Notificações'],
 Recepcionista:['Recepção','Agenda','Pacientes','Painel de senhas','Salas','Notificações'],
 Paciente:['Meu portal','Teleconsulta','Notificações'],
 Suporte:['Suporte','Estrutura','Notificações'],
 Financeiro:['Financeiro','Notificações']
}
const months=Array.from({length:31},(_,i)=>i+1)
const clinical=['Enfermagem','Consultório','Teleconsulta']
const fmt=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const empty='Nenhum registro para estes filtros.'
function Chart({items,amount=false}:{items:any[],amount?:boolean}){
 const max=Math.max(1,...items.map(i=>i[1]))
 return <div className="bars360">{items.map(([k,v])=><div key={k}><span>{k}</span><progress max={max} value={v}/><b>{amount?money(v):v}</b></div>)}</div>
}
function Tile({label,value,icon:Icon,detail}:any){
 return <div className="tile360"><div><Icon size={17}/>{label}</div><b>{value}</b><small>{detail}</small></div>
}
function Card({title,children,extra}:any){return <div className="card360"><div className="cardHead"><h2>{title}</h2>{extra}</div>{children}</div>}
function Tags({values,active,onChange}:any){return <div className="tags360">{values.map((v:string)=><button key={v} aria-pressed={active===v} onClick={()=>onChange(v)}>{v}</button>)}</div>}
function List({rows,open,hideNames=false}:any){
 const [limit,more]=useState(10)
 return <>{!rows.length&&<p>{empty}</p>}{rows.slice(0,limit).map((r:any)=><button className="row360" key={r.id} onClick={()=>open(r.id)}>
 <time>{time(r.minute)}<small>{r.day}/12</small></time><span><b>{hideNames?r.token:r.person}</b><small>{r.area} · {units[r.unit]}</small></span>
 <span className="wide360">{r.professional}<small>{services[r.service]}</small></span><em data-phase={r.phase}>{r.status}</em><ChevronRight size={16}/></button>)}
 {rows.length>limit&&<button onClick={()=>more(limit+25)}>Ver mais ({rows.length-limit})</button>}</>
}
const calls=['Ajustar filtro da recepção','Verificar lembrete duplicado','Restaurar visualização da fila']
export default function Demo(){
 const [role,profile]=useState('Administrador'),[page,setPage]=useState('Visão geral'),[now,tick]=useState(startTime),[speed,rate]=useState(1),[playing,play]=useState(true)
 const [dark,theme]=useState(false),[full,expand]=useState(false),[unit,pick]=useState(-1),[clinic,group]=useState(-1),[day,date]=useState(today),[period,range]=useState('Dia')
 const [doctor,assign]=useState(-1),[patient,identify]=useState(base[920].patient),[query,search]=useState(''),[filter,choose]=useState(-1),[selected,open]=useState(0)
 const [changes,update]=useState<any>({}),[tickets,resolve]=useState<number[]>([]),[stars,vote]=useState<any>({}),[message,tell]=useState(''),[manual,log]=useState<any[]>([])
 const [joined,join]=useState(false),[cursor,limit]=useState(30),[exporting,wait]=useState(false)
 const [tour,present]=useState(new URLSearchParams(location.search).has('tour'))
 const tourPages=['Visão geral','Recepção','Enfermagem','Consultório','Painel de senhas','Salas','Financeiro','Notificações']
 useEffect(()=>{if(!tour||!playing||selected)return
 const t=setTimeout(()=>nav(tourPages[(tourPages.indexOf(page)+1)%tourPages.length]),10000)
 return()=>clearTimeout(t)},[tour,page,playing,selected])
 useEffect(()=>{if(!playing)return
 const id=setInterval(()=>tick(n=>Math.min(1080,n+1)),2000/speed)
 return()=>clearInterval(id)},[playing,speed])
 useEffect(()=>{if(now>=1080)play(false)},[now])
 useEffect(()=>{const sync=()=>expand(Boolean(document.fullscreenElement));document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync)},[])
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){open(0);join(false)}};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape)},[])
 function nav(p:string){setPage(p);open(0);search('');choose(-1);date(today);range('Dia');limit(30);tell('');join(false);window.scrollTo(0,0)}
 function switchRole(r:string){present(false);profile(r);nav(profiles[r][0]);pick(-1);group(-1);assign(-1)}
 function reset(){if(!confirm('Restaurar a simulação e descartar as alterações desta aba?'))return
 switchRole('Administrador');tick(startTime);play(true);rate(1);update({});resolve([]);vote({});log([]);identify(base[920].patient)}
 const records=useMemo(()=>base.map(r=>state(r,now,changes)),[now,changes])
 const isPatient=role==='Paciente',isDoctor=role==='Médico',isAdmin=role==='Administrador'
 const allowed=(i:number)=>(clinic<0||network[i]===clinic)&&(unit<0||unit===i)
 const scope=records.filter(r=>isPatient?r.patient===patient:allowed(r.unit)&&(!isDoctor||doctor<0||r.doctor===doctor))
 const daily=scope.filter(r=>r.day===today)
 const counts=summary(daily),month=summary(scope)
 const waiting=daily.filter(r=>[2,3,4].includes(r.phase))
 const occupied=waiting.filter(r=>r.phase===4&&r.service!==3)
 const chosen=scope.find(r=>r.id===selected)
 const weekStart=day-((day+0)%7)
 const matches=(r:any)=>period==='Mês'||(period==='Semana'?r.day>=weekStart&&r.day<weekStart+7:r.day===day)
 const matchText=(r:any)=>fmt([r.person,r.professional,r.area,r.token,units[r.unit],r.status].join(' ')).includes(fmt(query))
 const calendar=scope.filter(r=>matches(r)&&(filter<0||r.phase===filter)&&matchText(r))
 const currentUnit=unit>=0?units[unit]:clinic>=0?clinics[clinic]:'Todas as unidades'
 const countUnits=units.filter((_,i)=>allowed(i)).length
 const grouped=(items:string[],key:string,rows:any[])=>items.map((name,i)=>[name,rows.filter(r=>r[key]===i).length] as [string,number]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 const byDoctor=grouped(doctors.map(d=>d.name),'doctor',daily.filter(r=>r.phase===5))
 const byArea=specialties.map(s=>[s,daily.filter(r=>r.area===s).length] as [string,number]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 const events=daily.flatMap(r=>[[-60,'Confirmação · WhatsApp'],[-r.wait,'Check-in · Recepção'],[0,'Triagem iniciada'],[5,r.service===3?'Sala virtual aberta':'Chamada para consulta'],[27,'Prontuário atualizado'],[27,r.paid?'Pagamento registrado':'Conta a receber']].map(([off,text],idx)=>({at:r.minute+Number(off),text,id:r.id,unit:r.unit,token:r.token,idx,phase:r.phase,patient:r.patient}))).filter(e=>e.at<=now&&e.phase!==7&&(e.phase!==6||e.idx===0)&&e.idx<=[-1,0,1,2,3,5,0,-1][e.phase])
 const advanceEvents=daily.flatMap(r=>[
 {at:r.minute-105,text:'Solicitação virtual · '+r.area},
 {at:r.minute-101,text:'Agendamento simulado · MedSched'},
 {at:r.minute-90,text:'Comprovante · E-mail'},
 {at:r.minute-18,text:'Lembrete · SMS'}].filter(e=>e.at<=now&&r.phase!==7).map(e=>({...e,id:r.id,unit:r.unit,token:r.token})))
 const activity=[...manual.filter(e=>scope.some(r=>r.id===e.id)),...events,...advanceEvents].sort((a,b)=>b.at-a.at)
 function note(r:any,text:string){log(old=>[{at:now,text,id:r.id,unit:r.unit,token:r.token,patient:r.patient},...old]);tell(text)}
 function change(r:any,values:any,text:string){
 if(values.manual===4&&r.minute>now){tell('Aguarde o horário da consulta no relógio virtual.');return}
 if(values.manual===4&&daily.some(x=>x.id!==r.id&&x.phase===4&&x.unit===r.unit&&x.room===r.room&&x.service!==3&&r.service!==3)){tell('Sala ocupada. Aguarde a liberação.');return}
 update((all:any)=>({...all,[r.id]:{...all[r.id],...values}}));note(r,text);open(0);join(false)
 }
 async function report(ext:string,rows:any[],name:string){wait(true);try{const mod=await import('./reports.mjs');await mod.download(rows,currentUnit+' | '+name+' | Dezembro 2026',ext);tell('Relatório gerado com '+rows.length+' registros.')}catch{tell('Não foi possível gerar o arquivo. Tente novamente.')}finally{wait(false)}}
 const exportsFor=(rows:any[],label:string)=><div className="tools360">{['pdf','xlsx'].map(ext=><button disabled={exporting} key={ext} onClick={()=>report(ext,rows,label)}><FileDown size={15}/>{ext==='pdf'?'PDF':'Excel'}</button>)}</div>
 const feed=(max:number)=><div className="feed360">{!activity.length&&<p>Sem eventos nesta seleção.</p>}{activity.slice(0,max).map((e,i)=><div key={i}><time>{time(e.at)}</time><span><b>{e.text}</b><small>{units[e.unit]} · {e.token}</small></span></div>)}</div>
 const find=<div className="find360"><Search size={16}/><input aria-label="Buscar" placeholder="Buscar por nome, especialidade ou senha" value={query} onChange={e=>{search(e.target.value);limit(30)}}/></div>
 const unitCards=units.map((u,i)=>({u,i})).filter(x=>allowed(x.i))
 const allowedPeople=new Set(scope.map(r=>r.patient))
 const patients=people.map((p,i)=>({p,i})).filter(x=>allowedPeople.has(x.i)&&fmt(x.p).includes(fmt(query)))
 const officeRows=page==='Teleconsulta'?scope.filter(r=>r.service===3&&(isPatient||r.day===today)):page==='Consultório'?daily.filter(r=>[3,4,5].includes(r.phase)):page==='Enfermagem'?daily.filter(r=>[2,3].includes(r.phase)):daily.filter(r=>![5,6,7].includes(r.phase))
 const timeline=officeRows.filter(matchText).sort((a,b)=>Math.abs(a.minute-now)-Math.abs(b.minute-now))
 const modal=chosen&&<div className="shade360" onClick={()=>{open(0);join(false)}}><div className="modal360" role="dialog" aria-modal="true" aria-label="Detalhes do atendimento" onClick={e=>e.stopPropagation()}>
 <div className="cardHead"><small>ATENDIMENTO FICTÍCIO #{chosen.id}</small><button autoFocus aria-label="Fechar" onClick={()=>{open(0);join(false)}}><X size={18}/></button></div>
 <h2>{chosen.person}</h2><em data-phase={chosen.phase}>{chosen.status}</em>
 <p>{chosen.day}/12 · {time(chosen.minute)} · {units[chosen.unit]} · {chosen.token}</p>
 <b>{chosen.professional}</b><p>{chosen.area} · {services[chosen.service]} · {plans[chosen.plan]}</p>
 {chosen.service===3&&<div className="virtual360"><Video/><b>{joined?'Sala virtual em andamento':'Teleconsulta simulada'}</b><p>Sem acesso a áudio ou câmera.</p><button onClick={()=>join(!joined)}>{joined?'Encerrar simulação':'Simular chamada'}</button></div>}
 {(clinical.includes(page)||isPatient||isAdmin)&&chosen.phase>=3&&chosen.phase<=5&&<div className="memo360"><b>Ficha fictícia · {chosen.token}</b><p>Enfermagem · {nurses[2*chosen.unit+chosen.slot%2].name}</p><p>Motivo registrado · {services[chosen.service]}. Cadastro conferido e ficha vinculada ao atendimento.</p>{chosen.phase===5&&<p>Consulta encerrada por {chosen.professional}. Resumo de demonstração sem validade clínica.</p>}</div>}
 {chosen.phase===5&&<p>{money(chosen.amount)} · {chosen.paid?'Recebido':'A receber'}</p>}
 <div className="tools360">
 {(isAdmin||role==='Recepcionista'||isPatient)&&chosen.phase<2&&<button onClick={()=>change(chosen,{cancelled:true},'Consulta cancelada')}>Cancelar consulta</button>}
 {chosen.day===today&&chosen.phase<5&&(isAdmin||(role==='Recepcionista'&&chosen.phase<2)||(role==='Enfermeiro'&&[2,3].includes(chosen.phase))||(isDoctor&&[3,4].includes(chosen.phase)))&&<button className="accent360" onClick={()=>change(chosen,{manual:Math.max(2,chosen.phase+1)},'Etapa registrada · '+statuses[Math.max(2,chosen.phase+1)])}>{['Fazer check-in','Fazer check-in','Iniciar triagem','Iniciar consulta','Concluir atendimento'][chosen.phase]}</button>}
 {(isAdmin||role==='Financeiro')&&chosen.phase===5&&!chosen.paid&&<button onClick={()=>change(chosen,{paid:true},'Pagamento simulado')}>Simular recebimento</button>}</div>
 {isPatient&&chosen.phase===5&&<><h3>Como foi a experiência?</h3><div className="tools360">{[1,2,3,4,5].map(s=><button aria-pressed={stars[chosen.id]===s} key={s} onClick={()=>{vote({...stars,[chosen.id]:s});note(chosen,'Avaliação registrada')}}>{s} ★</button>)}</div></>}
 <p role="status">{message}</p></div></div>
 return <div className={'lab360'+(dark?' night360':'')}>
 <aside><a className="brand360" href="/"><HeartPulse/> MedSched</a><small>DEMONSTRAÇÃO 360°</small>
 <label>Experimentar perfil<select value={role} onChange={e=>switchRole(e.target.value)}>{Object.keys(profiles).map(r=><option key={r}>{r}</option>)}</select></label>
 <nav>{profiles[role].map((p:string)=>{const Icon=pages[p as keyof typeof pages];return <button key={p} aria-pressed={page===p} onClick={()=>nav(p)}><Icon size={17}/>{p}</button>})}</nav>
 <a href="?simulacao">10 roteiros virtuais <ArrowUpRight size={16}/></a></aside>
 <div className="body360">
 <div className="toolbar360"><div className="clock360"><span className={playing?'pulse360':''}/>15 dez 2026 · {time(now)}</div>
 <div className="tools360">
 <button aria-label={playing?'Pausar':'Continuar'} title={playing?'Pausar':'Continuar'} onClick={()=>{if(now===1080)tick(startTime);play(!playing)}}>{playing?<Pause/>:<Play/>}</button>
 {isAdmin&&<button aria-pressed={tour} onClick={()=>{if(!tour){nav('Visão geral');if(now===1080)tick(startTime);play(true)}present(!tour)}}>{tour?'Encerrar tour':'Tour automático'}</button>}
 <select aria-label="Velocidade do relógio" value={speed} onChange={e=>rate(+e.target.value)}>{[1,2,5,10].map(s=><option key={s} value={s}>{s}×</option>)}</select>
 <button title="Restaurar dados" aria-label="Restaurar dados" onClick={reset}><RotateCcw/></button>
 <button title="Alternar tema" aria-label="Alternar tema" onClick={()=>theme(!dark)}>{dark?<Sun/>:<Moon/>}</button>
 <button title="Tela cheia" aria-label="Tela cheia" onClick={async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('Tela cheia indisponível neste navegador.')}}}>{full?<Minimize/>:<Maximize/>}</button>
 </div></div>
 <main><div className="title360"><div><h1>{page}</h1><p>Clínica virtual · Dados fictícios · Alterações apenas nesta aba</p></div>
 <div className="tools360">{isPatient?<select aria-label="Paciente fictício" value={patient} onChange={e=>identify(+e.target.value)}>{people.map((p,i)=><option key={p} value={i}>{p}</option>)}</select>:<>
 <select aria-label="Clínica" value={clinic} onChange={e=>{group(+e.target.value);pick(-1);assign(-1)}}><option value={-1}>Todas as clínicas</option>{clinics.map((c,i)=><option key={c} value={i}>{c}</option>)}</select>
 <select aria-label="Unidade" value={unit} onChange={e=>{pick(+e.target.value);assign(-1)}}><option value={-1}>Todas as unidades</option>{units.map((u,i)=>(clinic<0||network[i]===clinic)&&<option key={u} value={i}>{u}</option>)}</select>
 {isDoctor&&<select aria-label="Médico" value={doctor} onChange={e=>assign(+e.target.value)}><option value={-1}>Todos os médicos</option>{doctors.map((d,i)=>allowed(d.unit)&&<option key={i} value={i}>{d.name}</option>)}</select>}</>}</div></div>
 {message&&<div className="toast360" role="status">{message}<button aria-label="Dispensar" onClick={()=>tell('')}><X size={15}/></button></div>}
 {page==='Visão geral'&&<>
 <div className="tiles360"><Tile label="Consultas hoje" value={daily.length-counts.miss-daily.filter(r=>r.phase===7).length} detail={counts.done+' concluídas'} icon={CalendarDays}/><Tile label="Aguardando" value={counts.waiting} detail={counts.active+' em triagem ou consulta'} icon={Timer}/><Tile label="Recebido hoje" value={money(counts.gross)} detail={money(month.gross)+' no mês'} icon={Wallet}/><Tile label="Espera média" value={counts.wait+' min'} detail={counts.noShow+'% de faltas entre desfechos'} icon={Clock3}/></div>
 <div className="split360"><Card title="Atividade por horário" extra={<small>Hoje · agendamentos</small>}><div className="graph360">{Array.from({length:9},(_,i)=>{const hour=i+8,rows=daily.filter(r=>Math.floor(r.minute/60)===hour&&r.phase!==7),done=summary(rows).done;return <div key={hour}><b>{rows.length}</b><svg viewBox="0 0 32 135" aria-label={done+' concluídas de '+rows.length}><rect x="0" width="32" y={135-rows.length*8} height={rows.length*8} rx="5" fill="var(--tint)"/><rect width="32" y={135-done*8} height={done*8} rx="5" fill="var(--green)"/></svg><small>{hour}h</small></div>})}</div><p>Verde escuro · concluídas &nbsp; / &nbsp; Verde claro · demais</p></Card>
 <Card title="Ao vivo" extra={<button onClick={()=>nav('Notificações')}>Ver tudo</button>}>{feed(4)}</Card></div>
 <div className="split360"><Card title="Fluxo de atendimento" extra={<button onClick={()=>nav('Recepção')}>Recepção →</button>}><List rows={waiting} open={open}/></Card>
 <Card title="Ocupação das salas"><h2>{Math.round(100*occupied.length/(countUnits*2))}%</h2><progress max={countUnits*2} value={occupied.length}/><p>{occupied.length} de {countUnits*2} salas físicas ocupadas</p><button onClick={()=>nav('Salas')}>Ver mapa</button></Card></div>
 <div className="pair360"><Card title="Especialidades mais procuradas"><Chart items={byArea.slice(0,5)}/></Card><Card title="Produção médica · concluídas"><Chart items={byDoctor.slice(0,5)}/></Card>
 <Card title="Atendimentos por unidade"><Chart items={grouped(units,'unit',daily.filter(r=>r.phase===5))}/></Card><Card title="Satisfação"><h2>{Object.keys(stars).length?(Object.values(stars).reduce((a:number,b:any)=>a+b,0) as number/Object.keys(stars).length).toFixed(1)+' / 5':'Sem avaliações'}</h2><p>Avalie uma consulta concluída no perfil Paciente.</p></Card></div></>}
 {page==='Agenda'&&<Card title="Dezembro de 2026" extra={exportsFor(calendar,'Agenda filtrada · '+period)}><Tags active={period} values={['Dia','Semana','Mês']} onChange={range}/>
 <div className="calendar360">{months.filter(n=>period!=='Semana'||n>=weekStart&&n<weekStart+7).map(n=><button key={n} aria-pressed={day===n} onClick={()=>{date(n);if(period==='Mês')range('Dia')}}>{n}<small>{scope.filter(r=>r.day===n&&r.phase!==7).length} cons.</small></button>)}</div>
 <div className="tools360">{find}<select aria-label="Situação" value={filter} onChange={e=>choose(+e.target.value)}><option value={-1}>Todas as situações</option>{statuses.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></div><p>{calendar.length} registros · Dia de referência {day}/12</p><List key={day+period} rows={calendar} open={open}/></Card>}
 {(['Recepção',...clinical].includes(page))&&<Card title={page==='Teleconsulta'?'Salas virtuais':'Atendimentos de hoje'}>{find}<List rows={timeline} open={open}/></Card>}
 {page==='Pacientes'&&<Card title={patients.length+' pacientes'}>{find}{patients.slice(0,cursor).map(({p,i})=><button className="person360" key={i} onClick={()=>{identify(i);nav('Meu portal')}}>{p}<small>{plans[i%4]} · Ficha {i+1}</small><ChevronRight size={15}/></button>)}{patients.length>cursor&&<button onClick={()=>limit(cursor+40)}>Mais pacientes</button>}</Card>}
 {page==='Meu portal'&&<Card title={people[patient]} extra={<small>{plans[patient%4]}</small>}><p>Abra uma consulta para ver a ficha e avaliar o atendimento concluído.</p><List rows={scope.filter(r=>r.patient===patient)} open={open}/></Card>}
 {page==='Estrutura'&&<><Card title="Rede de atendimento"><p>3 clínicas · 5 unidades · 30 médicos · 15 especialidades · 10 profissionais de enfermagem</p><p>Convênios e modalidades · {plans.join(' / ')}</p><p>{services.map((s,i)=>s+' '+money(prices[i])).join(' · ')}</p></Card><div className="pair360">{unitCards.map(({i,u})=><Card key={i} title={clinics[network[i]]+' · '+u}><p>Salas 1 e 2 · {nurses.filter(n=>n.unit===i).map(n=>n.name).join(' e ')}</p>{doctors.filter(d=>d.unit===i).map(d=><div className="person360" key={d.name}>{d.name}<small>{d.area}</small></div>)}</Card>)}</div></>}
 {page==='Salas'&&<div className="pair360">{unitCards.flatMap(({i,u})=>[1,2].map(room=>{const r=occupied.find(a=>a.unit===i&&a.room===room);return <Card key={u+room} title={u+' · Sala '+room}><em data-phase={r?4:5}>{r?'Ocupada':'Livre'}</em><p>{r?r.professional+' · '+r.token:'Disponível para chamada'}</p></Card>}))}</div>}
 {page==='Painel de senhas'&&<div className="tv360"><small>CHAMADAS · {time(now)}</small>{occupied.map(r=><div key={r.id}><strong>{r.token}</strong> {units[r.unit]} · Sala {r.room}</div>)}{!occupied.length&&'Aguarde a próxima chamada'}<p>Em espera · {waiting.filter(r=>r.phase<4).map(r=>r.token).join('  ')||'—'}</p></div>}
 {page==='Financeiro'&&<><div className="tiles360">{[['Receitas',month.gross],['Repasses',month.cost],['Saldo',month.net],['A receber',month.open]].map(([k,v])=><Tile key={k} label={k} value={money(v)} detail="Dezembro · simulado" icon={Wallet}/>)}</div><Card title="Receita por unidade" extra={exportsFor(scope.filter(r=>r.phase===5),'Financeiro')}><Chart amount items={unitCards.map(({u,i})=>[u,summary(scope.filter(r=>r.unit===i)).gross])}/><p>Repasses simulados de 35% por consulta concluída. Sem transações reais.</p></Card><Card title="Recebimentos pendentes"><List rows={scope.filter(r=>r.phase===5&&!r.paid)} open={open}/></Card></>}
 {page==='Notificações'&&<Card title="Eventos e lembretes simulados"><p>Atualização automática · nenhum envio externo</p>{feed(45)}</Card>}
 {page==='Suporte'&&<Card title="Chamados fictícios">{calls.map((x,i)=><div className="person360" key={x}>#{102+i} · {x}<button disabled={tickets.includes(i)} onClick={()=>resolve([...tickets,i])}>{tickets.includes(i)?'Resolvido':'Resolver'}</button></div>)}</Card>}
 </main></div>{modal}</div>
}
