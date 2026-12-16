import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const HeartPulse=()=> <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="8" fill="currentColor"/><path d="M5 13h5l2-6 3 12 2-6h4" stroke="white" strokeWidth="2" fill="none"/></svg>
import './style.css'
import Office from './Office'
import Simulation from './Simulation'
const Demo=React.lazy(()=>import('./demo/Demo'))
type Slot={id:string,doctor:string,specialty:string,day:string,time:string,booked:boolean}
const date=(day:string)=>new Date(day+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'})
function App(){
const [slots,set]=useState<Slot[]>([]),[mine,view]=useState(false),[day,select]=useState(''),[filter,choose]=useState(''),[busy,lock]=useState(false),[msg,say]=useState('Carregando agenda…')
async function load(message=''){
try{const r=await fetch('/api/agenda');if(!r.ok)throw Error();const rows:Slot[]=await r.json();set(rows);select(d=>rows.some(s=>s.day===d)?d:rows[0].day);say(message)}catch{say('Agenda indisponível. Recarregue a página.')}}
useEffect(()=>{load()},[])
async function change(s:Slot){
if(!confirm((s.booked?'Cancelar':'Confirmar')+' consulta fictícia com '+s.doctor+' em '+date(s.day)+' às '+s.time+'?'))return
lock(true)
try{const r=await fetch('/api/agenda',{method:'POST',headers:{'Content-Type':'application/json','X-Medsched':'demo'},body:JSON.stringify({id:s.id,book:!s.booked})});if(!r.ok)throw Error();await load(s.booked?'Consulta cancelada.':'Consulta marcada. Confira em Minhas consultas.')}catch{await load('Verifique suas consultas antes de repetir a operação.')}finally{lock(false)}}
const booked=slots.filter(s=>s.booked).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))
return <><header><b><HeartPulse/> MedSched</b><a className="officeLink" href="?gestao">Área de gestão →</a></header><main>
<nav>{['Agendar','Minhas consultas ('+booked.length+')'].map((t,i)=><button key={t} aria-pressed={mine===!!i} onClick={()=>{view(!!i);say('')}}>{t}</button>)}</nav>
<h1>{mine?'Minhas consultas':'Encontre um horário'}</h1>
<p>Agenda fictícia e individual para testes. Horários de Brasília.</p>
<section><a className="officeLink" href="?demo">Clínica virtual 360° →</a><a className="officeLink" href="?simulacao">Assistir ao atendimento virtual →</a></section>
<div role="status">{msg}</div>
{mine?booked.length?booked.map(s=><article key={s.id}><strong>{s.doctor} · {s.specialty}</strong><p>{date(s.day)} às {s.time}</p><button disabled={busy} onClick={()=>change(s)}>Cancelar consulta</button></article>):<p>Você ainda não marcou nenhuma consulta.</p>:<>
<label>Especialidade <select value={filter} onChange={e=>choose(e.target.value)}><option value="">Todas</option>{[...new Set(slots.map(s=>s.specialty))].map(x=><option key={x}>{x}</option>)}</select></label>
<section>{[...new Set(slots.map(s=>s.day))].map(d=><button key={d} aria-pressed={d===day} onClick={()=>select(d)}>{date(d)}</button>)}</section>
{[...new Set(slots.filter(s=>!filter||s.specialty===filter).map(s=>s.doctor))].map(doc=>{const list=slots.filter(s=>s.doctor===doc&&s.day===day);return <article key={doc}><strong>{doc}</strong><p>{list[0]?.specialty}</p><small> Unidade Centro · Presencial</small><section>{list.map(s=><button key={s.id} disabled={busy||s.booked} onClick={()=>change(s)}>{s.time}{s.booked?' ✓':''}</button>)}</section></article>})}</>}</main></>}
const params=new URLSearchParams(location.search)
createRoot(document.getElementById('root')!).render(params.has('demo')?<React.Suspense fallback={<main>Preparando clínica virtual…</main>}><Demo/></React.Suspense>:params.has('simulacao')?<Simulation/>:params.has('gestao')?<Office/>:<App/>)


