import React,{useState,useEffect} from 'react'
import {LayoutDashboard,Building2,Stethoscope,Users,ClipboardList,ShieldCheck,HeartPulse,LogOut,RefreshCw,Layers,ArrowRight} from 'lucide-react'
import './office.css'

const names:any={home:'Visão geral',units:'Unidades',specialties:'Especialidades',doctors:'Médicos',patients:'Pacientes',visits:'Recepção',team:'Equipe e acessos'}
const icons:any={home:LayoutDashboard,units:Building2,specialties:Layers,doctors:Stethoscope,patients:Users,visits:ClipboardList,team:ShieldCheck}
const labels:any={name:'Nome',city:'Cidade',crm:'CRM fictício (SP-12345)',reference:'Código fictício do paciente',unit:'Unidade',specialty:'Especialidade',patient:'Paciente',doctor:'Médico',login:'Usuário',password:'Senha (mínimo de 12 caracteres)',code:'Código de 6 dígitos',invite:'Convite da clínica'}
const fields:any={units:['name','city'],specialties:['name'],doctors:['name','crm','specialty','unit'],patients:['name','reference'],visits:['patient','doctor']}
const lists:any={unit:'units',specialty:'specialties',patient:'patients',doctor:'doctors'}
const roles=['Recepção','Enfermagem','Médico','Paciente','Suporte']
const stages=['Aguardando','Em atendimento','Concluído']
const clock=(n:number)=>new Date(n*1000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})
async function request(action:string,fields={},version=-1){
 const r=await fetch('/api/office',{method:'POST',headers:{'Content-Type':'application/json','X-Office':'1'},body:JSON.stringify({action,fields,version})})
 const result=await r.json()
 if(r.status===401)return null
 if(!r.ok)throw Error(typeof result.detail==='string'?result.detail:'Confira os dados e tente novamente.')
 return result
}
export default function Office(){
 const [d,set]=useState<any>(),[page,go]=useState('home'),[mode,change]=useState('Entrar'),[seed,key]=useState(''),[msg,say]=useState(''),[busy,lock]=useState(false),[filter,search]=useState(''),[role,choose]=useState(roles[0]),[invite,show]=useState(''),[unit,pick]=useState('')
 function navigate(p:string){go(p);say('');search('');show('');pick('')}
 async function run(action='read',f:any={},form?:HTMLFormElement){
 lock(true);say('')
 try{
 const result=await request(action,f,d?.version)
 if(!result||action==='logout'){set(null);key('');navigate('home');change('Entrar');return}
 if(action==='seed'){key(result.seed);return}
 if(action==='invite'){show(result.invite);return}
 const data=action==='read'?result:await request('read')
 set(data)
 if(['login','register'].includes(action)){key('');navigate('home');change('Entrar')}
 else if(action!=='read'){form?.reset();say(action==='visits'?'Check-in registrado.':action==='advance'?'Fila atualizada.':'Cadastro salvo.')}
 }catch(e:any){say(e.message||'Falha de conexão. Atualize para conferir o resultado.');if(d===undefined)set(null)}
 finally{lock(false)}
 }
 useEffect(()=>{run()},[])
 useEffect(()=>{if(!d)return;const t=setTimeout(()=>{set(null);navigate('home');say('Sessão expirada. Entre novamente.')},900000);return()=>clearTimeout(t)},[d])
 const field=(k:string,source=lists[k],name=k)=><label key={k}>{labels[k]}{source?<select required name={name} defaultValue=""><option value="" disabled>{d[source].length?'Selecione':'Cadastre em '+names[source]}</option>{d[source].map((x:any)=><option key={x.id} value={x.id}>{x.name} {x.reference||x.crm}</option>)}</select>:<input required name={name} type={k==='password'?'password':'text'} minLength={k==='password'?12:k==='login'?4:2} maxLength={k==='password'?128:k==='code'?6:90} autoComplete={k==='code'?'one-time-code':k==='password'?(mode==='Entrar'?'current-password':'new-password'):'off'} pattern={k==='code'?'[0-9]{6}':undefined}/>}</label>
 const submit=(action:string)=>(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();const f=e.currentTarget;run(action,{...Object.fromEntries(new FormData(f)),...(action==='register'?{seed}:{})},f)}
 const brand=<b><HeartPulse/>MedSched</b>
 const notice=<div role="status">{busy?'Processando…':msg}</div>
 if(d===undefined)return <main>Carregando área de gestão…</main>
 if(!d)return <div className="office auth"><header>{brand}<a href="/">Voltar à agenda</a></header><main><article><small>HOMOLOGAÇÃO · SOMENTE DADOS FICTÍCIOS</small><h1>Área de gestão</h1>
 <nav>{['Entrar','Criar clínica','Usar convite'].map(m=><button key={m} disabled={busy} aria-pressed={mode===m} onClick={()=>{change(m);key('');say('');if(m!=='Entrar')run('seed')}}>{m}</button>)}</nav>
 <form key={mode} onSubmit={submit(mode==='Entrar'?'login':'register')}>
 {mode==='Criar clínica'&&<label>Nome da clínica fictícia<input name="name" required minLength={2} maxLength={90}/></label>}
 {mode==='Usar convite'&&field('invite')}
 {field('login')}{field('password')}
 {mode!=='Entrar'&&<aside>Adicione uma conta no seu aplicativo autenticador. Escolha inserir chave manualmente, com base no tempo. Guarde a conta para os próximos acessos.<code>{seed}</code>Use o código gerado abaixo. Não compartilhe a chave.</aside>}
 {field('code')}{notice}<button className="primary" disabled={busy||(!seed&&mode!=='Entrar')}>{mode} <ArrowRight size={17}/></button></form></article></main></div>
 const admin=d.role==='Administrador',front=d.role==='Recepção',support=d.role==='Suporte',patient=d.role==='Paciente'
 const pages=Object.keys(names).filter(k=>admin||k!=='team'&&!(support&&['patients','visits'].includes(k))&&!(patient&&k==='patients'))
 const canAdd=admin||front&&['patients','visits'].includes(page)
 const lookup=(key:string,id:string)=>d[lists[key]].find((r:any)=>r.id===id)?.name||'—'
 const visits=d.visits.filter((v:any)=>(!unit||unit===v.unit)&&(v.day===d.day||v.status!=='Concluído'))
 const queue=<article><h2>{patient?'Meus atendimentos':'Fila de atendimento'}</h2><p>Atendimentos de hoje e pendências anteriores · Brasília</p>
 <label>Filtrar por unidade<select value={unit} onChange={e=>pick(e.target.value)}><option value="">Todas as unidades</option>{d.units.map((x:any)=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 {!visits.length&&<p>Nenhum atendimento nesta fila.</p>}
 {visits.map((v:any)=><div className="row" key={v.id}><div><strong>{lookup('patient',v.patient)}</strong><small>{clock(v.created)} · {lookup('doctor',v.doctor)} · {lookup('unit',v.unit)}</small></div><span>{v.status}</span>
 {!patient&&v.status!==stages[2]&&<button disabled={busy} onClick={()=>{if(confirm('Alterar atendimento de '+lookup('patient',v.patient)+' para '+stages[stages.indexOf(v.status)+1]+'?'))run('advance',{id:v.id})}}>{v.status===stages[0]?'Iniciar':'Concluir'}</button>}</div>)}</article>
 return <div className="office"><header>{brand}<small>Homologação · Dados fictícios</small><button onClick={()=>run('logout')}><LogOut size={16}/> Sair</button></header>
 <div className="shell"><nav><strong>{d.name}</strong><small>{d.login} · {d.role}</small>{pages.map(k=>{const Icon=icons[k];return <button key={k} aria-pressed={page===k} onClick={()=>navigate(k)}><Icon size={18}/>{names[k]}</button>})}<a href="/">Agenda demonstrativa ↗</a></nav>
 <main><div className="title"><h1>{names[page]}</h1><button disabled={busy} onClick={()=>run()}><RefreshCw size={16}/> Atualizar</button></div>{notice}
 {page==='home'&&<><p>{d.name} · {d.day.split('-').reverse().join('/')}</p>
 <div className="metrics">{(support?['units','doctors','specialties']:stages).map((s:string)=><article key={s}>{names[s]||s}<b>{support?d[s].length:visits.filter((x:any)=>x.status===s).length}</b></article>)}</div>
 {admin&&<aside><strong>Configurar a clínica</strong><p>Cadastre uma unidade e uma especialidade antes de adicionar médicos. Para registrar uma chegada, inclua um paciente e abra Recepção.</p><section>{['units','specialties','doctors','patients','visits'].map(k=><button key={k} onClick={()=>navigate(k)}>{names[k]} · {d[k].length}</button>)}</section></aside>}</>}
 {fields[page]&&canAdd&&<article key={page}><h2>{page==='visits'?'Check-in sem agendamento':'Novo cadastro'}</h2><form onSubmit={submit(page)}>{fields[page].map((k:string)=>field(k))}<button className="primary" disabled={busy}>{page==='visits'?'Registrar chegada':'Salvar cadastro'}</button></form></article>}
 {['home','visits'].includes(page)&&!support&&queue}
 {fields[page]&&page!=='visits'&&<article><h2>{names[page]} ({d[page].length})</h2><input aria-label="Buscar por nome" placeholder="Buscar por nome" value={filter} onChange={e=>search(e.target.value)}/>
 {!d[page].length&&<p>Nenhum cadastro ainda.</p>}
 {d[page].filter((x:any)=>x.name.toLowerCase().includes(filter.toLowerCase())).map((x:any)=><div className="row" key={x.id}><strong>{x.name}</strong>{x.city||x.reference||x.crm}{x.crm&&<small>{lookup('specialty',x.specialty)} · {lookup('unit',x.unit)}</small>}</div>)}</article>}
 {page==='team'&&admin&&<><article><h2>Convidar pessoa</h2><form onSubmit={submit('invite')}><label>Perfil<select name="role" value={role} onChange={e=>{choose(e.target.value);show('')}}>{roles.map(x=><option key={x}>{x}</option>)}</select></label>
 {role==='Médico'&&field('doctor','doctors','link')}{role==='Paciente'&&field('patient','patients','link')}<button disabled={busy} className="primary">Gerar convite</button></form>
 {invite&&<aside>Uso único, válido por uma hora. Compartilhe em particular. A pessoa deve selecionar “Usar convite” na área de gestão.<code>{invite}</code></aside>}
 {d.team.map((m:any)=><div className="row" key={m.login}>{m.login}<span>{m.role}</span></div>)}</article>
 <article><h2>Atividade recente</h2>{d.audit.map((e:any,i:number)=><div className="row" key={i}>{new Date(e.stamp*1000).toLocaleString('pt-BR')} · {e.actor} · {names[e.action]||({login:'Entrada',register:'Conta criada',advance:'Atualização da fila',invite:'Convite gerado'} as any)[e.action]}</div>)}</article></>}
 </main></div></div>
}

