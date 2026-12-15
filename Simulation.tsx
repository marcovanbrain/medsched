import React,{useEffect,useRef,useState} from 'react'
import {HeartPulse,MessagesSquare,CalendarDays,MapPin,Check,Pause,Play,RotateCcw,SkipForward,ChevronRight,Clock3,Building2,UserRound,ClipboardCheck,Stethoscope,CheckCircle2,Bot} from 'lucide-react'
import './simulation.css'
import {journeys} from './journeys'

type Event = [stage:number, time:string, actor:string, message:string, status:string]
type Story = {title:string,patient:string,doctor:string,area:string,place:string,slot?:string,events:Event[],id?:string,panel?:string,stages?:string[]}
const bot='MedSched', user='Paciente', desk='Recepção', doc='Consultório'
const stories:Story[]=[
 {title:'Primeira consulta',patient:'Ana Martins',doctor:'Dra. Helena Costa',area:'Clínica geral',place:'Unidade Centro',slot:'Quarta · 09:00',events:[
 [0,'Seg · 10:15',user,'Olá! Quero marcar uma consulta de rotina. Tem algum horário pela manhã?','Solicitação recebida'],
 [0,'Seg · 10:15',bot,'Olá, Ana! Encontrei dois horários com a Dra. Helena Costa na Unidade Centro.','Buscando disponibilidade'],
 [1,'Seg · 10:16',bot,'Você prefere quarta às 9h ou quinta às 10h30?','2 horários disponíveis'],
 [1,'Seg · 10:16',user,'Quarta às 9h fica ótimo.','Horário selecionado'],
 [1,'Seg · 10:17',bot,'Reservei esse horário por 10 minutos. Posso confirmar a consulta de clínica geral?','Reserva temporária'],
 [1,'Seg · 10:17',user,'Pode confirmar, obrigada!','Confirmando reserva'],
 [2,'Seg · 10:17',bot,'Tudo certo, Ana! Sua consulta ficou para quarta às 9h na Unidade Centro.','Consulta confirmada'],
 [2,'Ter · 09:00',bot,'Lembrete de teste: sua consulta é amanhã. Você vai comparecer?','Lembrete simulado'],
 [2,'Ter · 09:04',user,'Sim, estarei lá.','Presença confirmada'],
 [3,'Qua · 08:49',user,'Bom dia! Já cheguei à unidade.','Chegada registrada'],
 [3,'Qua · 08:50',desk,'Bom dia, Ana! Seu check-in foi concluído. Sua senha é A012.','Na fila · A012'],
 [4,'Qua · 09:00',desk,'Senha A012, por favor, siga para a sala 3.','Em atendimento · Sala 3'],
 [5,'Qua · 09:28',doc,'Consulta concluída. O atendimento foi encerrado na agenda de demonstração.','Atendimento concluído']]},
 {title:'Reagendamento',patient:'Bruno Reis',doctor:'Dr. Rafael Lima',area:'Cardiologia',place:'Unidade Jardim',slot:'Sexta · 15:00',events:[
 [0,'Ter · 14:20',user,'Preciso mudar minha consulta de quinta. Há vagas na sexta?','Alteração solicitada'],
 [0,'Ter · 14:20',bot,'Olá, Bruno! Localizei sua consulta de quinta às 11h. Vou manter essa vaga até a troca ser confirmada.','Consulta original mantida'],
 [1,'Ter · 14:21',bot,'O Dr. Rafael Lima está disponível na sexta às 15h, na mesma unidade. Esse horário funciona?','Alternativa encontrada'],
 [1,'Ter · 14:22',user,'Sim, confirmo a troca para sexta às 15h.','Validando nova vaga'],
 [2,'Ter · 14:22',bot,'Pronto! O novo horário foi confirmado e a vaga de quinta foi liberada.','Consulta reagendada'],
 [2,'Qui · 15:00',bot,'Bruno, nos vemos amanhã às 15h na Unidade Jardim.','Lembrete simulado'],
 [3,'Sex · 14:55',user,'Cheguei para a consulta.','Chegada registrada'],
 [3,'Sex · 14:56',desk,'Check-in concluído. Aguarde a chamada da senha B007.','Na fila · B007'],
 [4,'Sex · 15:02',desk,'Senha B007, pode seguir para a sala 2.','Em atendimento · Sala 2'],
 [5,'Sex · 15:32',doc,'Atendimento finalizado. O horário anterior permaneceu livre.','Atendimento concluído']]},
 {title:'Horário ocupado',patient:'Clara Melo',doctor:'Dra. Marina Alves',area:'Dermatologia',place:'Unidade Centro',slot:'Quinta · 16:30',events:[
 [0,'Qua · 11:10',user,'Queria uma consulta de dermatologia amanhã, às 15h.','Solicitação recebida'],
 [1,'Qua · 11:10',bot,'Olá, Clara! Esse horário acabou de ser ocupado. A Dra. Marina Alves ainda tem uma vaga às 16h30.','Conflito de horário'],
 [1,'Qua · 11:11',user,'Consigo ir às 16h30. É na Unidade Centro?','Alternativa selecionada'],
 [1,'Qua · 11:11',bot,'Isso mesmo. Posso confirmar quinta às 16h30 na Unidade Centro?','Reserva temporária'],
 [1,'Qua · 11:12',user,'Sim, pode confirmar!','Confirmando reserva'],
 [2,'Qua · 11:12',bot,'Consulta confirmada para as 16h30. A vaga das 15h continua com a outra pessoa.','Consulta confirmada'],
 [3,'Qui · 16:20',user,'Já estou na recepção.','Chegada registrada'],
 [3,'Qui · 16:21',desk,'Olá, Clara! Sua senha é C004. Aguarde a chamada no painel.','Na fila · C004'],
 [4,'Qui · 16:30',desk,'Senha C004, por favor, siga para a sala 5.','Em atendimento · Sala 5'],
 [5,'Qui · 16:54',doc,'Atendimento finalizado. Nenhum horário foi duplicado.','Atendimento concluído']]}
]
stories.push(...journeys)
const defaultStages=['Solicitação','Escolha de horário','Confirmação','Check-in e fila','Consulta','Conclusão']
const identifiers=stories.map((s,n)=>s.id||['consulta','reagendamento','ocupado'][n])
const initial=Math.max(0,identifiers.indexOf(new URLSearchParams(location.search).get('cenario')||''))
const icons=[MessagesSquare,Clock3,CalendarDays,ClipboardCheck,Stethoscope,CheckCircle2]
export default function Simulation(){
 const [scenario,setScenario]=useState(initial),[index,step]=useState(0),[playing,play]=useState(true),[speed,rate]=useState(1)
 const story=stories[scenario],events=story.events,[stage,time,actor,,status]=events[index],last=index===events.length-1
 const stages=story.stages||defaultStages
 const feed=useRef<HTMLDivElement>(null)
 useEffect(()=>{history.replaceState(null,'','?simulacao&cenario='+identifiers[scenario])},[scenario])
 function start(n:number){setScenario(n);step(0);play(true)}
 function next(){if(last)start((scenario+1)%stories.length);else step(index+1)}
 useEffect(()=>{
   if(!playing)return
   const timer=window.setTimeout(next,(last?8000:Math.max(3300,events[index][3].length*65))/speed)
   return ()=>clearTimeout(timer)
 },[scenario,index,playing,speed])
 useEffect(()=>{const el=feed.current;if(el)el.scrollTop=el.scrollHeight},[index,scenario])
 const initials=story.patient.split(' ').map(x=>x[0]).join('')
 return <div className="oz">
 <header><b><HeartPulse size={26}/> MedSched</b><a href="/">Ver agenda <ChevronRight size={16}/></a></header>
 <main><div className="ozTitle"><div><small>SIMULAÇÃO AUTOMÁTICA · {scenario+1} DE {stories.length}</small><h1>MedSched em ação</h1></div>
 <div className="ozControls"><button onClick={()=>play(!playing)}>{playing?<Pause/>:<Play/>}{playing?'Pausar':'Continuar'}</button>
 <button aria-label="Avançar uma mensagem" title="Avançar" onClick={next}><SkipForward/></button>
 <button aria-label="Reiniciar cenário" title="Reiniciar cenário" onClick={()=>start(scenario)}><RotateCcw/></button>
 <select aria-label="Velocidade" value={speed} onChange={e=>rate(Number(e.target.value))}>{[0.5,1,2,4].map(x=><option key={x} value={x}>{String(x).replace('.',',')}×</option>)}</select></div></div>
 <p>Todos os participantes e dados são fictícios. Os roteiros não geram registros, mensagens, chamadas ou cobranças reais.</p>
 <nav aria-label="Cenários">{stories.map((s,n)=><button key={s.title} aria-pressed={n===scenario} onClick={()=>start(n)}>{s.title}</button>)}</nav>
 <select className="ozPicker" aria-label="Selecionar cenário" value={scenario} onChange={e=>start(Number(e.target.value))}>{stories.map((s,n)=><option key={s.title} value={n}>{n+1} · {s.title}</option>)}</select>
 <div className="ozGrid">
 <div className="ozChat"><div className="ozBar"><i>{initials}</i><div><strong>{story.patient}</strong><small>{story.id==='suporte'?'Equipe fictícia':'Paciente fictício'} · {story.area}</small></div><em>{playing?'Em curso':'Pausado'}</em></div>
 <div className="ozStage"><span>{stages[stage]}</span><span>{status}</span></div>
 <div className="ozFeed" role="log" aria-label="Conversa simulada" aria-live="off" tabIndex={0} ref={feed}>
 {events.slice(0,index+1).map((e,i)=><div key={scenario+'-'+i} className={e[2]===user?'sent':'received'}><small>{e[2]===user?story.patient:e[2]} · {e[1]}</small><div>{e[3]}</div></div>)}</div>
 <div className="ozFoot"><Bot size={20}/>{!playing?'Simulação em pausa':last?'Próximo cenário: '+stories[(scenario+1)%stories.length].title:'Próxima mensagem automática'}<span>{index+1} / {events.length}</span></div>
 <progress aria-label="Progresso do cenário" value={index+1} max={events.length}/></div>
 <div className="ozSide"><div className="ozTicket"><small>{story.panel||'AGENDA VIRTUAL'}</small><strong>{story.panel?status:stage>=2?story.slot:scenario===1?'Quinta · 11:00':'Aguardando confirmação'}</strong>
 <div><UserRound/>{story.doctor}</div><div><Building2/>{story.place}</div></div>
 <div className="ozTimeline"><h2>{story.title}</h2>
 {stages.map((title,n)=>{const Icon=icons[n];return <button key={title} className={n===stage?'active':n<stage?'done':''} aria-current={n===stage?'step':undefined} onClick={()=>step(events.findIndex(e=>e[0]===n))}><i>{n<stage||n===5&&last?<Check/>:<Icon/>}</i><div>{title}{n===stage&&<small>{status}</small>}</div></button>})}</div></div>
 </div></main></div>
}

