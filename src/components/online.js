import { mustInstall } from '../lib/install.js';
import { db, esc } from '../lib/supabase.js';
import { ART, NAMES } from '../lib/art.js';
const box=document.createElement('dialog');box.id='online';
const SEAT={'red-chief':'Jefe rojo','red-op':'Operativo rojo','blue-chief':'Jefe azul','blue-op':'Operativo azul'};
let code='', last='', timer;
async function call(action,extra={}){
  let {data}=await db.auth.getSession();
  if(!data.session)({data}=await db.auth.signInAnonymously()); // los invitados entran sin registrarse
  if(!data?.session){code='';return show('No se pudo entrar. Prueba desde Credencial.');}
  const res=await fetch('/.netlify/functions/room',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({action,code,...extra})}).catch(()=>null);
  if(!res?.ok){const m=res?await res.text():'Sin conexión.';if(action!=='get')alert(m);return;}
  const r=await res.json(), key=r.code+r.v;
  code=r.code;localStorage.setItem('d5-room',code);
  if(key!==last){last=key;draw(r);}
}
function show(note=''){
  last='';box.innerHTML=`<h1>Partida online</h1><p>${note}</p><button data-o="create">Crear sala</button>
  <input id="rc" maxlength="4" placeholder="Código" value="${esc(localStorage.getItem('d5-room'))}"><button data-o="join">Entrar</button><button data-o="close">Volver</button>`;
}
function draw({seat,players,g}){
  const seats=Object.entries(SEAT).map(([k,n])=>`<button data-o="seat" data-seat="${k}">${k===seat?'✓ ':''}${n}: ${esc(players.filter(p=>p.seat===k).map(p=>p.name).join(', ')||'libre')}</button>`).join('');
  let html=`<p>Sala <b>${code}</b> <button data-o="share">Invitar</button> <button data-o="name">Mi nombre</button> <button data-o="close">Salir</button></p>`;
  if(!g||g.winner)html+=`${g?`<p class="stamp">Gana el equipo ${NAMES[g.winner]}</p>`:''}${seats}<button data-o="start" data-bots="false">${g?'Revancha':'Empezar'} solo amigos</button><button data-o="start" data-bots="true">${g?'Revancha':'Empezar'} con bots</button>`;
  else if(!seat)html+=seats;
  if(g){
    const mine=!g.winner&&seat===`${g.turn}-${g.clue?'op':'chief'}`;
    html+=`<div class="grid">${g.cards.map((c,i)=>`<button class="card ${c.role||''}${c.open?' open':c.role?' peek':''}" style="--r:${c.tilt}deg;--n:${Math.max(c.word.length,5)}" data-o="guess" data-i="${i}"><span class="in"><span class="f">${c.word.toUpperCase()}</span><span class="b">${c.role?ART[c.role]:''}<small>${c.word}</small></span></span></button>`).join('')}</div>
    <p>${g.winner?'':`Turno ${NAMES[g.turn]}. ${g.clue?`${esc(g.clue.word)} ${g.clue.num}, intentos: ${g.left}`:'El Jefe piensa la pista.'}`} ${mine?'Te toca.':''}</p>`;
    if(mine)html+=g.clue?'<button data-o="end">Terminar turno</button>':`<input id="ow" placeholder="Pista"><select id="on">${[1,2,3,4,5,6,7,8,9,0,'∞'].map(n=>`<option>${n}</option>`).join('')}</select><button data-o="clue">Transmitir</button>`;
    html+=`<p><small>${g.log.map(esc).join(' | ')}</small></p>`;
  }
  box.innerHTML=html;
}
// Partida de una persona: tú en un puesto y bots en los otros tres.
export async function solo(seat){
  if(!navigator.onLine)return alert('El modo con bots necesita internet.');
  code='';show('Preparando tu partida…');box.querySelectorAll('[data-o]:not([data-o=close])').forEach(e=>e.remove());box.querySelector('#rc').remove();
  if(!box.open)box.showModal();clearInterval(timer);
  await call('create');
  if(!code)return;
  await call('seat',{seat});await call('start',{bots:'true'});
  if(box.open)timer=setInterval(()=>code&&!document.hidden&&call('get'),4000);
}
function open(){
  if(!box.open)box.showModal();clearInterval(timer);
  if(code)call('join');else show();
  timer=setInterval(()=>code&&!document.hidden&&call('get'),4000);
}
box.addEventListener('close',()=>{clearInterval(timer);code=last='';});
box.addEventListener('click',e=>{
  const t=e.target.closest('[data-o]');if(!t)return;const a=t.dataset.o;
  if(a==='close')return box.close();
  if(a==='share'){const url=`${location.origin}/?sala=${code}`;return navigator.share?navigator.share({title:'DOSSIER 5',url}).catch(()=>{}):navigator.clipboard.writeText(url).then(()=>alert('Enlace copiado.'));}
  if(a==='join'){code=box.querySelector('#rc').value.trim().toUpperCase();if(!code)return;}
  if(a==='create')code='';
  const name=a==='name'?prompt('¿Cómo te llamas?'):'';
  call(a,{name,bots:t.dataset.bots,seat:t.dataset.seat,i:t.dataset.i,word:box.querySelector('#ow')?.value,num:box.querySelector('#on')?.value});
});
if(db){
  document.body.append(box);
  const b=document.createElement('button');b.textContent='Online';b.id='onbtn';b.onclick=()=>{code='';open();};
  document.querySelector('header').append(b);
  const sala=new URLSearchParams(location.search).get('sala');
  if(sala&&mustInstall())code=sala.toUpperCase();else
  if(sala){code=sala.toUpperCase();open();}
}
